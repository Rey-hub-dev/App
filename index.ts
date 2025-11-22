export interface User {
  id: string;
  name: string;
  bio?: string;
  pic?: string;
  instagram?: string;
  discord?: string;
  snapchat?: string;
  status: 'online' | 'offline';
  created: string;
  lastSeen: string;
  notifications?: boolean;
  theme?: string;
}

export interface Post {
  id: string;
  uid: string;
  author: string;
  pic?: string;
  bio?: string;
  status: 'online' | 'offline';
  social: {
    ig?: string;
    dc?: string;
    sc?: string;
  };
  text: string;
  image?: string;
  likes: number;
  likedBy: string[];
  comments: Comment[];
  shares: number;
  time: string;
  edited: boolean;
}

export interface Message {
  id: string;
  uid: string;
  name: string;
  pic?: string;
  text: string;
  time: string;
  reactions: string[];
  replyTo?: string;
}

export interface Comment {
  id: string;
  uid: string;
  name: string;
  text: string;
  time: string;
  likes: number;
}

export interface Notification {
  id: string;
  type: 'welcome' | 'like' | 'mention' | 'message' | 'follow';
  message: string;
  time: string;
  read: boolean;
  userId?: string;
  postId?: string;
}

export interface Stats {
  users: number;
  posts: number;
  messages: number;
  likes: number;
  online: number;
}

export interface AppState {
  user: User | null;
  posts: Post[];
  chat: Message[];
  users: User[];
  notifications: Notification[];
  loading: boolean;
  refreshing: boolean;
  status: 'online' | 'offline' | 'error';
}