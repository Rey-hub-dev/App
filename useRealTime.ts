import { useState, useEffect, useCallback } from 'react';
import { User, Post, Message } from '../types';

export const useRealTime = (refreshInterval: number = 5000) => {
  const [onlineUsers, setOnlineUsers] = useState(1);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Simulate real-time updates from other users
  useEffect(() => {
    const handleStorageUpdate = (event: Event) => {
      setLastUpdate(new Date());
    };

    // Listen for updates from other tabs/windows
    window.addEventListener('socialWallUpdate', handleStorageUpdate);
    
    // Simulate other users' activity
    const activityInterval = setInterval(() => {
      // Randomly change online user count
      if (Math.random() > 0.7) {
        const change = Math.random() > 0.5 ? 1 : -1;
        setOnlineUsers(prev => Math.max(1, prev + change));
      }
      
      // Simulate new posts/messages from other users occasionally
      if (Math.random() > 0.9) {
        setLastUpdate(new Date());
      }
    }, refreshInterval);

    return () => {
      window.removeEventListener('socialWallUpdate', handleStorageUpdate);
      clearInterval(activityInterval);
    };
  }, [refreshInterval]);

  const simulateNewPost = useCallback((posts: Post[]): Post[] => {
    if (posts.length === 0 || Math.random() > 0.1) return posts;
    
    const samplePosts = [
      {
        id: `p${Date.now()}`,
        uid: 'bot1',
        author: 'Community Bot',
        pic: '',
        status: 'online' as const,
        social: {},
        text: 'Welcome to our community! Feel free to introduce yourself 🎉',
        likes: Math.floor(Math.random() * 10),
        likedBy: [],
        comments: [],
        shares: 0,
        time: new Date().toISOString(),
        edited: false
      },
      {
        id: `p${Date.now()}`,
        uid: 'bot2',
        author: 'Tech Enthusiast',
        pic: '',
        status: 'online' as const,
        social: { ig: 'techlover' },
        text: 'Just built an awesome new feature! What do you think? 💻',
        likes: Math.floor(Math.random() * 15),
        likedBy: [],
        comments: [],
        shares: 0,
        time: new Date().toISOString(),
        edited: false
      }
    ];
    
    const newPost = samplePosts[Math.floor(Math.random() * samplePosts.length)];
    return [newPost, ...posts].slice(0, 1000);
  }, []);

  const simulateNewMessage = useCallback((chat: Message[]): Message[] => {
    if (chat.length === 0 || Math.random() > 0.15) return chat;
    
    const sampleMessages = [
      {
        id: `m${Date.now()}`,
        uid: 'bot1',
        name: 'Community Bot',
        pic: '',
        text: 'Hello everyone! 👋 How is your day going?',
        time: new Date().toISOString(),
        reactions: []
      },
      {
        id: `m${Date.now()}`,
        uid: 'bot2',
        name: 'Tech Support',
        pic: '',
        text: 'Need help with anything? Feel free to ask! 💬',
        time: new Date().toISOString(),
        reactions: []
      },
      {
        id: `m${Date.now()}`,
        uid: 'bot3',
        name: 'Welcome Bot',
        pic: '',
        text: 'New here? Introduce yourself in the feed! 🎊',
        time: new Date().toISOString(),
        reactions: []
      }
    ];
    
    const newMessage = sampleMessages[Math.floor(Math.random() * sampleMessages.length)];
    return [...chat, newMessage].slice(-500);
  }, []);

  return {
    onlineUsers,
    lastUpdate,
    simulateNewPost,
    simulateNewMessage,
  };
};