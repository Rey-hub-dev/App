import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  MessageCircle, Heart, User, Send, Trash2, X, Users, Globe, Clock, 
  CheckCircle, RefreshCw, Wifi, Search, BarChart3, Eye, UserPlus, 
  MessageSquare, Image, Edit3, Settings, Bell, BellOff
} from 'lucide-react';

// Import hooks and components
import { useStorage } from '../hooks/useStorage';
import { useRealTime } from '../hooks/useRealTime';
import { useNotifications } from '../hooks/useNotifications';
import { useImageUpload } from '../hooks/useImageUpload';
import { User, Post, Message, Notification } from '../types';
import { filterUsers, calculateStats, generateId, extractMentions } from '../utils/helpers';
import { timeAgo, formatTime } from '../utils/timeUtils';
import { validatePost, validateMessage } from '../utils/validation';

import PostCard from './PostCard';
import ChatMessage from './ChatMessage';
import UserProfile from './UserProfile';
import Statistics from './Statistics';
import Avatar from './Avatar';
import ProfileModal from './Modals/ProfileModal';
// Import other modal components as needed...

const SocialWallApp: React.FC = () => {
  // State management
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [chat, setChat] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [tab, setTab] = useState<'feed' | 'chat' | 'users' | 'stats'>('feed');
  const [modal, setModal] = useState<'profile' | 'post' | 'userView' | null>(null);
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [status, setStatus] = useState<'online' | 'offline' | 'error'>('online');
  
  // Form states
  const [postInput, setPostInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [form, setForm] = useState<Partial<User>>({
    name: '',
    bio: '',
    pic: '',
    instagram: '',
    discord: '',
    snapchat: '',
    status: 'online',
    notifications: true
  });

  // Refs
  const chatRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Hooks
  const { load, save, isLoading: storageLoading } = useStorage();
  const { onlineUsers, simulateNewPost, simulateNewMessage } = useRealTime();
  const { 
    notifications: appNotifications, 
    addNotification, 
    requestPermission,
    notificationsEnabled,
    setNotificationsEnabled 
  } = useNotifications();
  const { 
    selectedImage: postImage, 
    handleImageSelect, 
    removeImage, 
    error: imageError 
  } = useImageUpload();

  // Initialize app
  useEffect(() => {
    const initializeApp = async () => {
      try {
        setLoading(true);
        
        // Load user data
        const userData = await load<User>('user');
        if (userData && userData.length > 0) {
          const currentUser = userData[0];
          setUser(currentUser);
          setForm(currentUser);
          setNotificationsEnabled(currentUser.notifications ?? true);
        }
        
        // Load other data
        const [postsData, chatData, usersData, notificationsData] = await Promise.all([
          load<Post>('posts'),
          load<Message>('chat'),
          load<User>('users'),
          load<Notification>('notifications')
        ]);
        
        setPosts(postsData);
        setChat(chatData);
        setUsers(usersData);
        setNotifications(notificationsData);
        setStatus('online');
        
        // Request notification permission
        if (userData) {
          await requestPermission();
        }
      } catch (error) {
        console.error('Error initializing app:', error);
        setStatus('error');
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, [load, requestPermission, setNotificationsEnabled]);

  // Auto-scroll chat
  useEffect(() => {
    if (tab === 'chat' && chatRef.current) {
      setTimeout(() => {
        chatRef.current!.scrollTop = chatRef.current!.scrollHeight;
      }, 100);
    }
  }, [chat, tab]);

  // Refresh data
  const refresh = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    
    try {
      const [postsData, chatData, usersData] = await Promise.all([
        load<Post>('posts'),
        load<Message>('chat'),
        load<User>('users')
      ]);
      
      // Simulate real-time updates
      const updatedPosts = simulateNewPost(postsData);
      const updatedChat = simulateNewMessage(chatData);
      
      setPosts(updatedPosts);
      setChat(updatedChat);
      setUsers(usersData);
      setStatus('online');
    } catch (error) {
      console.error('Error refreshing data:', error);
      setStatus('error');
    } finally {
      if (!silent) {
        setTimeout(() => setRefreshing(false), 600);
      }
    }
  }, [load, simulateNewPost, simulateNewMessage]);

  // Save profile
  const saveProfile = async () => {
    if (!form.name?.trim()) {
      addNotification('error', 'Please enter your name');
      return;
    }

    const userData: User = {
      id: user?.id || generateId('u'),
      name: form.name!,
      bio: form.bio,
      pic: form.pic,
      instagram: form.instagram,
      discord: form.discord,
      snapchat: form.snapchat,
      status: form.status!,
      created: user?.created || new Date().toISOString(),
      lastSeen: new Date().toISOString(),
      notifications: notificationsEnabled
    };

    try {
      // Save user profile
      await save('user', [userData]);
      
      // Update users list
      const allUsers = await load<User>('users');
      const existingIndex = allUsers.findIndex(u => u.id === userData.id);
      
      if (existingIndex >= 0) {
        allUsers[existingIndex] = userData;
      } else {
        allUsers.push(userData);
        // Welcome notification for new users
        addNotification('welcome', `Welcome to Social Wall, ${userData.name}!`);
      }
      
      await save('users', allUsers);
      
      setUser(userData);
      setUsers(allUsers);
      setModal(null);
      addNotification('success', 'Profile saved successfully!');
    } catch (error) {
      console.error('Error saving profile:', error);
      addNotification('error', 'Failed to save profile');
    }
  };

  // Create post
  const createPost = async () => {
    if (!user) {
      addNotification('error', 'Please create a profile first');
      return;
    }

    const validation = validatePost(postInput, postImage || undefined);
    if (!validation.valid) {
      addNotification('error', validation.error!);
      return;
    }

    const newPost: Post = {
      id: generateId('p'),
      uid: user.id,
      author: user.name,
      pic: user.pic,
      bio: user.bio,
      status: user.status,
      social: {
        ig: user.instagram,
        dc: user.discord,
        sc: user.snapchat
      },
      text: postInput.trim(),
      image: postImage || undefined,
      likes: 0,
      likedBy: [],
      comments: [],
      shares: 0,
      time: new Date().toISOString(),
      edited: false
    };

    try {
      const allPosts = await load<Post>('posts');
      const updatedPosts = [newPost, ...allPosts].slice(0, 1000);
      
      await save('posts', updatedPosts);
      setPosts(updatedPosts);
      setPostInput('');
      removeImage();
      setModal(null);
      addNotification('success', 'Posted successfully!');
      
      // Handle mentions
      const mentions = extractMentions(postInput);
      mentions.forEach(username => {
        const mentionedUser = users.find(u => 
          u.name.toLowerCase() === username.toLowerCase()
        );
        if (mentionedUser) {
          addNotification('mention', `${user.name} mentioned you in a post`, mentionedUser.id, newPost.id);
        }
      });
    } catch (error) {
      console.error('Error creating post:', error);
      addNotification('error', 'Failed to create post');
    }
  };

  // Send chat message
  const sendChat = async () => {
    if (!user) {
      addNotification('error', 'Please create a profile first');
      return;
    }

    const validation = validateMessage(chatInput);
    if (!validation.valid) {
      addNotification('error', validation.error!);
      return;
    }

    const message: Message = {
      id: generateId('m'),
      uid: user.id,
      name: user.name,
      pic: user.pic,
      text: chatInput.trim(),
      time: new Date().toISOString(),
      reactions: []
    };

    try {
      const allChat = await load<Message>('chat');
      const updatedChat = [...allChat, message].slice(-500);
      
      await save('chat', updatedChat);
      setChat(updatedChat);
      setChatInput('');
      addNotification('success', 'Message sent');
    } catch (error) {
      console.error('Error sending message:', error);
      addNotification('error', 'Failed to send message');
    }
  };

  // Like post
  const likePost = async (postId: string) => {
    if (!user) {
      addNotification('error', 'Please create a profile first');
      return;
    }

    try {
      const allPosts = await load<Post>('posts');
      const updatedPosts = allPosts.map(post => {
        if (post.id !== postId) return post;
        
        const hasLiked = post.likedBy.includes(user.id);
        const newLikes = hasLiked ? post.likes - 1 : post.likes + 1;
        const newLikedBy = hasLiked 
          ? post.likedBy.filter(id => id !== user.id)
          : [...post.likedBy, user.id];
        
        return {
          ...post,
          likes: newLikes,
          likedBy: newLikedBy
        };
      });
      
      await save('posts', updatedPosts);
      setPosts(updatedPosts);
      
      // Notify post owner if liked
      const likedPost = allPosts.find(p => p.id === postId);
      if (likedPost && !likedPost.likedBy.includes(user.id) && likedPost.uid !== user.id) {
        addNotification('like', `${user.name} liked your post`, likedPost.uid, postId);
      }
    } catch (error) {
      console.error('Error liking post:', error);
      addNotification('error', 'Failed to like post');
    }
  };

  // Delete post
  const deletePost = async (postId: string) => {
    if (!window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      return;
    }

    try {
      const allPosts = await load<Post>('posts');
      const updatedPosts = allPosts.filter(post => post.id !== postId);
      
      await save('posts', updatedPosts);
      setPosts(updatedPosts);
      addNotification('success', 'Post deleted successfully');
    } catch (error) {
      console.error('Error deleting post:', error);
      addNotification('error', 'Failed to delete post');
    }
  };

  // Calculate statistics
  const stats = calculateStats(users, posts, chat, onlineUsers);
  const filteredUsers = filterUsers(users, searchQuery);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading Social Wall...</p>
          <p className="text-white/60 text-sm mt-2">Connecting to the community</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-xl border-b border-white/10 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-6 h-6 text-violet-400" />
            <span className="font-bold text-lg bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              Social Wall
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full text-xs bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
              <Wifi className="w-3 h-3" />
              <span>{onlineUsers} Online</span>
            </div>
            
            <button 
              onClick={() => refresh(false)}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            
            <button 
              onClick={() => setModal('profile')}
              className="relative p-2 bg-violet-600 hover:bg-violet-700 rounded-full transition-colors"
              title="Profile"
            >
              <User className="w-4 h-4" />
              {user && (
                <div 
                  className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-violet-600 ${
                    user.status === 'online' ? 'bg-emerald-500' : 'bg-gray-500'
                  }`} 
                />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="sticky top-16 z-40 bg-slate-900/80 backdrop-blur-lg border-b border-white/10 shadow-sm">
        <div className="max-w-4xl mx-auto flex">
          {[
            { id: 'feed' as const, icon: Globe, label: 'Feed' },
            { id: 'chat' as const, icon: MessageSquare, label: 'Chat' },
            { id: 'users' as const, icon: Users, label: 'Users' },
            { id: 'stats' as const, icon: BarChart3, label: 'Stats' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium border-b-2 transition-all ${
                tab === item.id 
                  ? 'border-violet-500 text-violet-400 bg-violet-500/10' 
                  : 'border-transparent text-white/60 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 pb-24">
        {/* Welcome Banner */}
        {!user && (
          <div className="mb-6 p-6 bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 rounded-2xl border border-violet-500/20 text-center">
            <UserPlus className="w-12 h-12 mx-auto mb-3 text-violet-400" />
            <h2 className="font-bold text-xl mb-2">Welcome to Social Wall!</h2>
            <p className="text-white/70 text-sm mb-4 max-w-md mx-auto">
              Join our community to share thoughts, chat with others, and connect with people around the world.
            </p>
            <button 
              onClick={() => setModal('profile')}
              className="px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-lg font-semibold text-white hover:from-violet-700 hover:to-fuchsia-700 transition-all transform hover:scale-105"
            >
              Create Your Profile
            </button>
          </div>
        )}

        {/* Feed Tab */}
        {tab === 'feed' && (
          <>
            {user && (
              <button 
                onClick={() => setModal('post')}
                className="w-full mb-6 p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 flex items-center gap-4 transition-all hover:border-white/20"
              >
                <Avatar user={user} size={44} />
                <span className="text-white/40 text-sm flex-1 text-left">Share your thoughts with the community...</span>
                <div className="flex gap-2">
                  <Image className="w-4 h-4 text-white/30" />
                </div>
              </button>
            )}

            <div className="space-y-4">
              {posts.length === 0 ? (
                <div className="text-center py-16 text-white/30">
                  <Globe className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg mb-2">No posts yet</p>
                  <p className="text-sm">Be the first to share something with the community!</p>
                </div>
              ) : (
                posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={user}
                    onLike={likePost}
                    onDelete={deletePost}
                    onEdit={(post) => {/* Implement edit */}}
                    onViewUser={setViewUser}
                    onImageClick={(image) => {/* Implement image preview */}}
                  />
                ))
              )}
            </div>
          </>
        )}

        {/* Chat Tab */}
        {tab === 'chat' && (
          <div className="flex flex-col" style={{ height: 'calc(100vh - 200px)' }}>
            <div className="flex items-center justify-between mb-4 p-4 bg-white/5 rounded-2xl border border-white/10">
              <div>
                <h2 className="font-semibold">Global Chat</h2>
                <p className="text-xs text-white/40">
                  {chat.length} messages • {onlineUsers} users online
                </p>
              </div>
              <button className="p-2 text-white/40 hover:text-white rounded-lg transition-colors">
                <Settings className="w-4 h-4" />
              </button>
            </div>

            <div 
              ref={chatRef}
              className="flex-1 overflow-y-auto space-y-3 mb-4 p-2"
            >
              {chat.length === 0 ? (
                <div className="text-center py-16 text-white/30">
                  <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg mb-2">No messages yet</p>
                  <p className="text-sm">Start the conversation!</p>
                </div>
              ) : (
                chat.map((message) => (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    currentUser={user}
                    onViewUser={setViewUser}
                  />
                ))
              )}
            </div>

            {user ? (
              <div className="flex gap-3 p-4 bg-white/5 rounded-2xl border border-white/10">
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendChat()}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm placeholder-white/30 focus:outline-none focus:border-violet-500 transition-colors"
                />
                <button 
                  onClick={sendChat}
                  disabled={!chatInput.trim()}
                  className="px-4 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="text-center p-6 bg-white/5 rounded-2xl border border-white/10">
                <User className="w-8 h-8 mx-auto mb-2 text-white/30" />
                <p className="text-white/40 text-sm">Create a profile to join the chat</p>
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div>
            <div className="mb-6 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users by name or bio..."
                className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm placeholder-white/30 focus:outline-none focus:border-violet-500 transition-colors"
              />
            </div>

            <div className="grid gap-3">
              {filteredUsers.length === 0 ? (
                <div className="text-center py-16 text-white/30">
                  <Users className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg mb-2">No users found</p>
                  <p className="text-sm">
                    {searchQuery ? 'Try a different search term' : 'No users have joined yet'}
                  </p>
                </div>
              ) : (
                filteredUsers.map((userItem) => (
                  <UserProfile
                    key={userItem.id}
                    user={userItem}
                    isCurrentUser={userItem.id === user?.id}
                    onMessage={setViewUser}
                    onFollow={setViewUser}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* Statistics Tab */}
        {tab === 'stats' && (
          <Statistics stats={stats} />
        )}
      </main>

      {/* Modals */}
      {modal === 'profile' && (
        <ProfileModal
          user={user}
          form={form}
          onChange={setForm}
          onSave={saveProfile}
          onClose={() => setModal(null)}
          notificationsEnabled={notificationsEnabled}
          onNotificationsToggle={setNotificationsEnabled}
        />
      )}

      {/* Add other modals as needed */}

      {/* Floating Action Button */}
      {user && (
        <button
          onClick={() => setModal('post')}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-full flex items-center justify-center shadow-lg hover:from-violet-700 hover:to-fuchsia-700 transition-all transform hover:scale-110"
        >
          <Edit3 className="w-6 h-6 text-white" />
        </button>
      )}
    </div>
  );
};

export default SocialWallApp;