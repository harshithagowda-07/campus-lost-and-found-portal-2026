import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { getSignedItemImageUrl } from '../../services/storageService';

interface ItemPhotoProps {
  path: string | null | undefined;
  alt: string;
  className?: string;
}

export const ItemPhoto: React.FC<ItemPhotoProps> = ({
  path,
  alt,
  className = 'w-full h-48 object-cover',
}) => {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(path));

  useEffect(() => {
    let active = true;
    if (!path) {
      setUrl(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    getSignedItemImageUrl(path)
      .then((signed) => {
        if (active) setUrl(signed);
      })
      .catch(() => {
        if (active) setUrl(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [path]);

  if (loading) {
    return <div className={`animate-pulse bg-slate-200 ${className}`} />;
  }

  if (!url) {
    return (
      <div
        className={`bg-slate-100 text-slate-400 flex flex-col items-center justify-center gap-1 ${className}`}
      >
        <ImageOff className="w-6 h-6" />
        <span className="text-[11px] font-medium">Photo unavailable</span>
      </div>
    );
  }

  return <img src={url} alt={alt} className={className} loading="lazy" />;
};
