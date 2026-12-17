// @vitest-environment jsdom
import './setup';
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../pages/LoginPage';
import { AdminLayout } from '../layouts/AdminLayout';
import { StudentDashboardPage } from '../pages/StudentDashboardPage';
import { StaffDashboardPage } from '../pages/StaffDashboardPage';
import { ItemDetailPage } from '../pages/ItemDetailPage';
import { AdminReportsPage } from '../pages/admin/AdminReportsPage';
import { itemService } from '../services/itemService';
import { uploadItemImage } from '../services/storageService';
import * as authModule from '../contexts/AuthContext';

const mockUseAuth = vi.spyOn(authModule, 'useAuth');

beforeEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.spyOn(authModule, 'useAuth').mockImplementation(mockUseAuth as any);
});

describe('Login Options & Registration Role Restrictions', () => {
  it('shows Student Login, Staff Login, and Admin Login options on LoginPage', () => {
    vi.spyOn(authModule, 'useAuth').mockReturnValue({
      session: null,
      user: null,
      profile: null,
      role: null,
      isAdmin: false,
      isStaff: false,
      isStudent: false,
      loading: false,
      isConfigured: true,
      signIn: vi.fn().mockResolvedValue({ error: null }),
      signUp: vi.fn().mockResolvedValue({ error: null }),
      signOut: vi.fn(),
      resetPassword: vi.fn(),
      updateProfile: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Student Login')).toBeInTheDocument();
    expect(screen.getByText('Staff Login')).toBeInTheDocument();
    expect(screen.getByText('Admin Login')).toBeInTheDocument();
    expect(screen.getByText('Admin Login').closest('a')).toHaveAttribute('href', '/admin/login');
  });

  it('hides Admin role during account creation so only Student and Staff are selectable', () => {
    vi.spyOn(authModule, 'useAuth').mockReturnValue({
      session: null,
      user: null,
      profile: null,
      role: null,
      isAdmin: false,
      isStaff: false,
      isStudent: false,
      loading: false,
      isConfigured: true,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      resetPassword: vi.fn(),
      updateProfile: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('Create Account'));

    expect(screen.getByText('Student')).toBeInTheDocument();
    expect(screen.getByText('Staff')).toBeInTheDocument();
    expect(screen.queryByText('Admin Login')).not.toBeInTheDocument();
  });
});

describe('Role-Separated Dashboards & URL Access Control', () => {
  it('blocks Student from accessing AdminLayout via direct URL', () => {
    vi.spyOn(authModule, 'useAuth').mockReturnValue({
      session: null,
      user: null,
      profile: {
        id: 'stu-1',
        full_name: 'Maya Patel',
        email: 'maya@campus.edu',
        role: 'student',
        created_at: '',
        updated_at: '',
      },
      role: 'student',
      isAdmin: false,
      isStaff: false,
      isStudent: true,
      loading: false,
      isConfigured: true,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      resetPassword: vi.fn(),
      updateProfile: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/admin" element={<AdminLayout />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/Access Denied — Admin Only/i)).toBeInTheDocument();
    expect(screen.getByText(/Return to My Dashboard/i).closest('a')).toHaveAttribute(
      'href',
      '/student/dashboard'
    );
  });

  it('blocks Staff from accessing AdminLayout via direct URL', () => {
    vi.spyOn(authModule, 'useAuth').mockReturnValue({
      session: null,
      user: null,
      profile: {
        id: 'stf-1',
        full_name: 'Alex Rivera',
        email: 'alex@campus.edu',
        role: 'staff',
        created_at: '',
        updated_at: '',
      },
      role: 'staff',
      isAdmin: false,
      isStaff: true,
      isStudent: false,
      loading: false,
      isConfigured: true,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      resetPassword: vi.fn(),
      updateProfile: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/admin/reports']}>
        <Routes>
          <Route path="/admin/reports" element={<AdminLayout />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/Access Denied — Admin Only/i)).toBeInTheDocument();
    expect(screen.getByText(/Return to My Dashboard/i).closest('a')).toHaveAttribute(
      'href',
      '/staff/dashboard'
    );
  });

  it('shows only Lost Item and Found Item options on StudentDashboardPage', async () => {
    vi.spyOn(itemService, 'getUserItems').mockResolvedValue([]);
    vi.spyOn(authModule, 'useAuth').mockReturnValue({
      session: null,
      user: null,
      profile: {
        id: 'stu-1',
        full_name: 'Maya Patel',
        email: 'maya@campus.edu',
        role: 'student',
        created_at: '',
        updated_at: '',
      },
      role: 'student',
      isAdmin: false,
      isStaff: false,
      isStudent: true,
      loading: false,
      isConfigured: true,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      resetPassword: vi.fn(),
      updateProfile: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/student/dashboard']}>
        <StudentDashboardPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Lost Item')).toBeInTheDocument();
    expect(screen.getByText('Found Item')).toBeInTheDocument();
    expect(screen.getByText('Lost Item').closest('a')).toHaveAttribute('href', '/report/lost');
    expect(screen.getByText('Found Item').closest('a')).toHaveAttribute('href', '/report/found');
  });

  it('redirects Staff away from StudentDashboardPage and Student away from StaffDashboardPage', () => {
    vi.spyOn(authModule, 'useAuth').mockReturnValue({
      session: null,
      user: null,
      profile: {
        id: 'stf-1',
        full_name: 'Alex Rivera',
        email: 'alex@campus.edu',
        role: 'staff',
        created_at: '',
        updated_at: '',
      },
      role: 'staff',
      isAdmin: false,
      isStaff: true,
      isStudent: false,
      loading: false,
      isConfigured: true,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      resetPassword: vi.fn(),
      updateProfile: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/student/dashboard']}>
        <Routes>
          <Route path="/student/dashboard" element={<StudentDashboardPage />} />
          <Route path="/staff/dashboard" element={<div>Staff Home</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Staff Home')).toBeInTheDocument();
    cleanup();

    vi.spyOn(authModule, 'useAuth').mockReturnValue({
      session: null,
      user: null,
      profile: {
        id: 'stu-1',
        full_name: 'Maya Patel',
        email: 'maya@campus.edu',
        role: 'student',
        created_at: '',
        updated_at: '',
      },
      role: 'student',
      isAdmin: false,
      isStaff: false,
      isStudent: true,
      loading: false,
      isConfigured: true,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      resetPassword: vi.fn(),
      updateProfile: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/staff/dashboard']}>
        <Routes>
          <Route path="/staff/dashboard" element={<StaffDashboardPage />} />
          <Route path="/student/dashboard" element={<div>Student Home</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Student Home')).toBeInTheDocument();
  });

  it('blocks non-admin user from viewing another user report via /items/:id URL', async () => {
    vi.spyOn(itemService, 'getItemById').mockResolvedValue({
      id: 'item-other',
      reporter_id: 'other-user-id',
      report_type: 'lost',
      title: 'Private Laptop',
      category: 'Laptops & Tablets',
      description: 'Silver laptop',
      location: 'Central Library',
      incident_date: '2026-12-16',
      image_path: 'other-user-id/laptop.jpg',
      status: 'pending',
      visibility: 'restricted',
      created_at: '2026-12-16T10:00:00Z',
      updated_at: '2026-12-16T10:00:00Z',
    });

    vi.spyOn(authModule, 'useAuth').mockReturnValue({
      session: null,
      user: null,
      profile: {
        id: 'stu-1',
        full_name: 'Maya Patel',
        email: 'maya@campus.edu',
        role: 'student',
        created_at: '',
        updated_at: '',
      },
      role: 'student',
      isAdmin: false,
      isStaff: false,
      isStudent: true,
      loading: false,
      isConfigured: true,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      resetPassword: vi.fn(),
      updateProfile: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/items/item-other']}>
        <Routes>
          <Route path="/items/:id" element={<ItemDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByText(/Access denied. You may only view your own submitted reports./i)
    ).toBeInTheDocument();
  });

  it('renders submitter name, email, role, and item details on AdminReportsPage', async () => {
    vi.spyOn(itemService, 'getAllReportsForAdmin').mockResolvedValue({
      data: [
        {
          id: 'item-1',
          reporter_id: 'stu-1',
          report_type: 'lost',
          title: 'Blue Water Bottle',
          category: 'Water Bottles',
          description: 'Insulated blue bottle left in library',
          location: 'Central Library',
          incident_date: '2026-12-16',
          image_path: 'stu-1/bottle.jpg',
          status: 'pending',
          visibility: 'restricted',
          created_at: '2026-12-16T10:00:00Z',
          updated_at: '2026-12-16T10:00:00Z',
          reporter: {
            id: 'stu-1',
            full_name: 'Maya Patel',
            email: 'maya@campus.edu',
            role: 'student',
            created_at: '',
            updated_at: '',
          },
        },
      ],
      total: 1,
      page: 1,
      pageSize: 100,
      totalPages: 1,
    });

    vi.spyOn(authModule, 'useAuth').mockReturnValue({
      session: null,
      user: null,
      profile: {
        id: 'adm-1',
        full_name: 'Security Admin',
        email: 'admin@campus.edu',
        role: 'admin',
        created_at: '',
        updated_at: '',
      },
      role: 'admin',
      isAdmin: true,
      isStaff: false,
      isStudent: false,
      loading: false,
      isConfigured: true,
      signIn: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      resetPassword: vi.fn(),
      updateProfile: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/admin/reports']}>
        <AdminReportsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Blue Water Bottle')).toBeInTheDocument();
    expect(screen.getByText('Maya Patel')).toBeInTheDocument();
    expect(screen.getByText('maya@campus.edu')).toBeInTheDocument();
    expect(screen.getByText(/Submitter \(student\)/i)).toBeInTheDocument();
  });
});

describe('Photo Upload & Database Saving Guards', () => {
  it('rejects unsupported file types in uploadItemImage', async () => {
    const pdfFile = new File(['dummy'], 'doc.pdf', { type: 'application/pdf' });
    await expect(uploadItemImage(pdfFile, 'user-1')).rejects.toThrow(/Only JPEG, PNG, and WebP/i);
  });

  it('rejects oversized files (>5MB) in uploadItemImage', async () => {
    const bigFile = new File([new Uint8Array(5 * 1024 * 1024 + 10)], 'huge.png', {
      type: 'image/png',
    });
    await expect(uploadItemImage(bigFile, 'user-1')).rejects.toThrow(/exceeds the 5MB limit/i);
  });

  it('enforces mandatory photo when saving report to database', async () => {
    await expect(
      itemService.createItem({
        reporter_id: 'stu-1',
        report_type: 'lost',
        title: 'Lost Keys',
        category: 'Keys & Keychains',
        description: 'Silver key ring',
        location: 'Main Entrance',
        incident_date: '2026-12-16',
        approximate_time: undefined,
        image_path: '',
        private_handover_notes: null,
      })
    ).rejects.toThrow();
  });
});
