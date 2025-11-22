import { useState, useCallback } from 'react';
import { validateImage } from '../utils/helpers';

export const useImageUpload = (maxSize: number = 5 * 1024 * 1024) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);

    // Validate image
    const validation = validateImage(file);
    if (!validation.valid) {
      setError(validation.error || 'Invalid image file');
      return;
    }

    setUploading(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
      setUploading(false);
    };
    
    reader.onerror = () => {
      setError('Failed to read image file');
      setUploading(false);
    };

    reader.readAsDataURL(file);
  }, []);

  const removeImage = useCallback(() => {
    setSelectedImage(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    selectedImage,
    uploading,
    error,
    handleImageSelect,
    removeImage,
    clearError,
  };
};