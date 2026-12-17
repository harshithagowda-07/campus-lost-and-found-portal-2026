import { supabase, isSupabaseConfigured } from '../lib/supabase';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

function ensureConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Please connect your Supabase project to upload or view photos.');
  }
}

export async function uploadItemImage(file: File, userId: string): Promise<string> {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('File size exceeds the 5MB limit.');
  }

  ensureConfigured();

  const fileExt = file.name.split('.').pop() || 'jpg';
  const cleanExt = fileExt.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 9);
  // Store inside user's own UID folder so Storage RLS restricts access to uploader and Admin only
  const filePath = `${userId}/${timestamp}_${randomStr}.${cleanExt}`;

  const { error } = await supabase.storage
    .from('item-images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload photo: ${error.message}`);
  }

  return filePath;
}

export async function getSignedItemImageUrl(imagePath: string | null | undefined): Promise<string | null> {
  if (!imagePath || !imagePath.trim()) {
    return null;
  }

  if (/^(https?:|blob:|data:)/i.test(imagePath)) {
    return imagePath;
  }

  if (!isSupabaseConfigured) {
    return null;
  }

  const { data, error } = await supabase.storage
    .from('item-images')
    .createSignedUrl(imagePath, 3600);

  if (error || !data?.signedUrl) {
    return null;
  }

  return data.signedUrl;
}
