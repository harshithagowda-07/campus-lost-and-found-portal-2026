import React, { useState, useRef } from 'react';
import { Upload, X, AlertCircle, CheckCircle } from 'lucide-react';
import { uploadItemImage } from '../../services/storageService';

interface ImageUploaderProps {
  userId: string;
  onImageUploaded: (storagePath: string | null) => void;
  onUploadingChange?: (uploading: boolean) => void;
  validationError?: string;
  disabled?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  userId,
  onImageUploaded,
  onUploadingChange,
  validationError,
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedPath, setUploadedPath] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const setUploadingState = (state: boolean) => {
    setUploading(state);
    onUploadingChange?.(state);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Only JPG, PNG, and WebP images are allowed.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be less than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);

    try {
      setUploadingState(true);
      const storagePath = await uploadItemImage(file, userId);
      setUploadedPath(storagePath);
      onImageUploaded(storagePath);
    } catch (err: any) {
      setUploadError(err.message || 'Item photo upload failed.');
      setPreview(null);
      setUploadedPath(null);
      onImageUploaded(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } finally {
      setUploadingState(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    setUploadedPath(null);
    setUploadError(null);
    onImageUploaded(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const displayError = uploadError || validationError;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          Item Photo * <span className="text-rose-600 font-semibold">(Mandatory)</span>
        </label>
        {uploadedPath && !uploading && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
            <CheckCircle className="w-3.5 h-3.5" /> Photo attached
          </span>
        )}
      </div>

      {preview ? (
        <div className="relative inline-block rounded-xl overflow-hidden border border-slate-200 group shadow-xs">
          <img
            src={preview}
            alt="Item photo preview"
            className="w-56 h-40 object-cover rounded-xl"
          />
          {uploading && (
            <div className="absolute inset-0 bg-slate-900/70 flex items-center justify-center text-white text-xs font-semibold">
              Uploading photo...
            </div>
          )}
          {!uploading && (
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/80 text-white hover:bg-rose-600 transition-colors"
              title="Remove and choose another photo"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <div
          onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
            displayError
              ? 'border-rose-300 bg-rose-50/40 hover:border-rose-400'
              : 'border-slate-200 bg-slate-50/50 hover:border-campus-400 hover:bg-campus-50/30'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png, image/jpeg, image/webp"
            className="hidden"
            disabled={disabled || uploading}
          />
          <div className="flex flex-col items-center">
            <div className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-campus-600 mb-2 shadow-xs">
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-800">
              Click to upload a clear photo of the item (Required)
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              PNG, JPG, or WebP up to 5MB. Reports cannot be submitted without an item photo.
            </p>
          </div>
        </div>
      )}

      {displayError && (
        <p className="text-xs text-rose-600 flex items-center gap-1 mt-1 font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {displayError}
        </p>
      )}
    </div>
  );
};
