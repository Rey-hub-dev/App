export const validateName = (name: string): { valid: boolean; error?: string } => {
  if (!name.trim()) {
    return { valid: false, error: 'Name is required' };
  }
  
  if (name.length < 2) {
    return { valid: false, error: 'Name must be at least 2 characters long' };
  }
  
  if (name.length > 50) {
    return { valid: false, error: 'Name must be less than 50 characters' };
  }
  
  if (!/^[a-zA-Z0-9\s\-_.]+$/.test(name)) {
    return { valid: false, error: 'Name contains invalid characters' };
  }
  
  return { valid: true };
};

export const validateBio = (bio: string): { valid: boolean; error?: string } => {
  if (bio.length > 500) {
    return { valid: false, error: 'Bio must be less than 500 characters' };
  }
  
  return { valid: true };
};

export const validatePost = (text: string, image?: string): { valid: boolean; error?: string } => {
  if (!text.trim() && !image) {
    return { valid: false, error: 'Post must contain text or an image' };
  }
  
  if (text.length > 2000) {
    return { valid: false, error: 'Post must be less than 2000 characters' };
  }
  
  return { valid: true };
};

export const validateMessage = (text: string): { valid: boolean; error?: string } => {
  if (!text.trim()) {
    return { valid: false, error: 'Message cannot be empty' };
  }
  
  if (text.length > 1000) {
    return { valid: false, error: 'Message must be less than 1000 characters' };
  }
  
  return { valid: true };
};

export const validateUrl = (url: string): { valid: boolean; error?: string } => {
  if (!url.trim()) return { valid: true };
  
  try {
    new URL(url);
    return { valid: true };
  } catch {
    return { valid: false, error: 'Please enter a valid URL' };
  }
};