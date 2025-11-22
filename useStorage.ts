import { useState, useCallback } from 'react';
import { User, Post, Message, Notification } from '../types';

// Mock database for simulation
const mockDatabase = {
  posts: [] as Post[],
  chat: [] as Message[],
  users: [] as User[],
  notifications: [] as Notification[],
};

export const useStorage = () => {
  const [isLoading, setIsLoading] = useState(false);

  const load = useCallback(async <T>(type: string): Promise<T[]> => {
    setIsLoading(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const data = localStorage.getItem(`social-wall-${type}`);
      if (data) {
        return JSON.parse(data);
      }
      
      // Return mock data if nothing in storage
      return mockDatabase[type as keyof typeof mockDatabase] as T[] || [];
    } catch (error) {
      console.error(`Error loading ${type}:`, error);
      return mockDatabase[type as keyof typeof mockDatabase] as T[] || [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const save = useCallback(async <T>(type: string, data: T[]): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      localStorage.setItem(`social-wall-${type}`, JSON.stringify(data));
      
      // Update mock database
      if (type in mockDatabase) {
        (mockDatabase as any)[type] = data;
      }
      
      // Simulate real-time update to other clients
      window.dispatchEvent(new CustomEvent('socialWallUpdate', { 
        detail: { type, data } 
      }));
      
      return true;
    } catch (error) {
      console.error(`Error saving ${type}:`, error);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clear = useCallback(async (type: string): Promise<boolean> => {
    try {
      localStorage.removeItem(`social-wall-${type}`);
      return true;
    } catch (error) {
      console.error(`Error clearing ${type}:`, error);
      return false;
    }
  }, []);

  return {
    load,
    save,
    clear,
    isLoading,
  };
};