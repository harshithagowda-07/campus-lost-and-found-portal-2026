import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { NormalUserRole, Profile, UserRole } from '../types';

interface SignInResult {
  error: Error | null;
  profile?: Profile | null;
}

interface SignUpResult {
  error: Error | null;
  needsEmailVerification?: boolean;
}

interface ProfileFetchResult {
  profile: Profile | null;
  errorMessage?: string;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  role: UserRole | null;
  isAdmin: boolean;
  isStaff: boolean;
  isStudent: boolean;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string, expectedRole?: UserRole) => Promise<SignInResult>;
  signUp: (params: {
    email: string;
    password: string;
    fullName: string;
    role: NormalUserRole;
    department?: string;
    campusIdentifier?: string;
  }) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProfile = async (
    userId: string,
    allowAutoSync = true
  ): Promise<ProfileFetchResult> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Supabase profile query error:', error);
        return {
          profile: null,
          errorMessage: `Unable to load profile (${error.message}). Please ensure database migrations are applied.`,
        };
      }

      if (data) {
        const loaded = data as Profile;
        setProfile(loaded);
        return { profile: loaded };
      }

      // If no profile row exists yet (e.g. user existed in auth.users before trigger),
      // attempt safe server-side sync for student/staff accounts (never grants admin).
      if (allowAutoSync) {
        const { data: synced, error: syncError } = await supabase.rpc('sync_missing_user_profile');
        if (!syncError && synced) {
          const syncedProfile = synced as Profile;
          setProfile(syncedProfile);
          return { profile: syncedProfile };
        }
      }

      return { profile: null };
    } catch (err: any) {
      console.error('Failed to load profile:', err);
      return {
        profile: null,
        errorMessage: err?.message || 'Unexpected error loading user profile.',
      };
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session: activeSession } }) => {
      setSession(activeSession);
      setUser(activeSession?.user ?? null);
      if (activeSession?.user) {
        fetchProfile(activeSession.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        fetchProfile(nextSession.user.id).finally(() => setLoading(false));
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (
    email: string,
    password: string,
    expectedRole?: UserRole
  ): Promise<SignInResult> => {
    if (!isSupabaseConfigured) {
      return {
        error: new Error('Supabase is not configured. Please connect your Supabase project first.'),
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: new Error(error.message) };
    }

    const authUser = data.user;
    if (!authUser) {
      return { error: new Error('Authentication succeeded, but user details could not be loaded.') };
    }

    // Do not auto-sync an admin role; admin profiles must exist and have role='admin' in DB
    const { profile: loadedProfile, errorMessage } = await fetchProfile(
      authUser.id,
      expectedRole !== 'admin'
    );

    if (!loadedProfile) {
      await supabase.auth.signOut();
      setSession(null);
      setUser(null);
      setProfile(null);
      return {
        error: new Error(
          errorMessage ||
            (expectedRole === 'admin'
              ? 'Admin profile not found in public.profiles. Run the admin profile migration/setup SQL in Supabase.'
              : 'User profile not found. Please contact Campus Administration.')
        ),
      };
    }

    if (expectedRole === 'admin' && loadedProfile.role !== 'admin') {
      await supabase.auth.signOut();
      setSession(null);
      setUser(null);
      setProfile(null);
      return {
        error: new Error(
          'Access denied. This account does not have Administrator privileges.'
        ),
      };
    }

    if (expectedRole && expectedRole !== 'admin') {
      if (loadedProfile.role === 'admin') {
        await supabase.auth.signOut();
        setSession(null);
        setUser(null);
        setProfile(null);
        return {
          error: new Error('Administrator accounts must sign in through the separate Admin Portal login.'),
        };
      }

      if (loadedProfile.role !== expectedRole) {
        await supabase.auth.signOut();
        setSession(null);
        setUser(null);
        setProfile(null);
        const label = loadedProfile.role === 'staff' ? 'Staff' : 'Student';
        return {
          error: new Error(`This account is registered as ${label}. Please select "${label}" role to sign in.`),
        };
      }
    }

    return { error: null, profile: loadedProfile };
  };

  const signUp = async (params: {
    email: string;
    password: string;
    fullName: string;
    role: NormalUserRole;
    department?: string;
    campusIdentifier?: string;
  }): Promise<SignUpResult> => {
    if (!isSupabaseConfigured) {
      return {
        error: new Error('Supabase is not configured. Please connect your Supabase project first.'),
      };
    }

    if (params.role !== 'student' && params.role !== 'staff') {
      return { error: new Error('Invalid role selection. Only Student or Staff is allowed.') };
    }

    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        data: {
          full_name: params.fullName,
          role: params.role,
          department: params.department || '',
          campus_identifier: params.campusIdentifier || '',
        },
      },
    });

    if (error) {
      return { error: new Error(error.message) };
    }

    const needsEmailVerification = Boolean(data.user && !data.session);
    if (data.session?.user) {
      await fetchProfile(data.session.user.id);
    }

    return { error: null, needsEmailVerification };
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  const resetPassword = async (email: string) => {
    if (!isSupabaseConfigured) {
      return { error: new Error('Supabase is not configured.') };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/profile`,
    });
    return { error: error ? new Error(error.message) : null };
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    if (!user) throw new Error('Not authenticated');

    const { role: _ignoredRole, id: _ignoredId, ...safeUpdates } = updates;

    const { error } = await supabase
      .from('profiles')
      .update(safeUpdates)
      .eq('id', user.id);

    if (error) throw new Error(error.message);
    await fetchProfile(user.id);
  };

  const role: UserRole | null = profile?.role ?? null;
  const isAdmin = role === 'admin';
  const isStaff = role === 'staff';
  const isStudent = role === 'student';

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        role,
        isAdmin,
        isStaff,
        isStudent,
        loading,
        isConfigured: isSupabaseConfigured,
        signIn,
        signUp,
        signOut,
        resetPassword,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
