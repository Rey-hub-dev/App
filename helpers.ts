import { User, Post, Message, Stats } from '../types';

export const generateId = (prefix: string): string => {
  return `${prefix}${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
};

export const validateImage = (file: File): { valid: boolean; error?: string } => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!validTypes.includes(file.type)) {
    return { valid: false, error: 'Please select a valid image (JPEG, PNG, GIF, WebP)' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'Image size must be less than 5MB' };
  }

  return { valid: true };
};

export const filterUsers = (users: User[], query: string): User[] => {
  if (!query.trim()) return users;

  const lowerQuery = query.toLowerCase();
  return users.filter(user =>
    user.name?.toLowerCase().includes(lowerQuery) ||
    user.bio?.toLowerCase().includes(lowerQuery) ||
    user.instagram?.toLowerCase().includes(lowerQuery) ||
    user.discord?.toLowerCase().includes(lowerQuery) ||
    user.snapchat?.toLowerCase().includes(lowerQuery)
  );
};

export const calculateStats = (users: User[], posts: Post[], chat: Message[], onlineUsers: number): Stats => {
  const totalLikes = posts.reduce((acc, post) => acc + (post.likes || 0), 0);
  const avgLikes = posts.length > 0 ? Math.round(totalLikes / posts.length) : 0;
  const avgMessages = users.length > 0 ? Math.round(chat.length / users.length) : 0;
  const avgPosts = users.length > 0 ? Math.round(posts.length / users.length) : 0;

  return {
    users: users.length,
    posts: posts.length,
    messages: chat.length,
    likes: totalLikes,
    online: onlineUsers,
    avgLikes,
    avgMessages,
    avgPosts
  } as Stats;
};

export const extractMentions = (text: string): string[] => {
  const mentionRegex = /@(\w+)/g;
  const matches = text.match(mentionRegex);
  return matches ? matches.map(match => match.slice(1)) : [];
};

export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(part => part.charAt(0).toUpperCase())
    .join('')
    .slice(0, 2);
};