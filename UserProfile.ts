import React from 'react';
import { User } from '../types';
import Avatar from './Avatar';
import { timeAgo } from '../utils/timeUtils';

interface UserProfileProps {
  user: User;
  isCurrentUser?: boolean;
  onMessage?: (user: User) => void;
  onFollow?: (user: User) => void;
  className?: string;
}

const UserProfile: React.FC<UserProfileProps> = ({
  user,
  isCurrentUser = false,
  onMessage,
  onFollow,
  className = ''
}) => {
  return (
    <div className={`p-4 bg-white/5 rounded-2xl border text-left flex items-center gap-4 transition-all hover:border-white/20 ${
      isCurrentUser ? 'border-violet-500/30 bg-violet-500/10' : 'border-white/10'
    } ${className}`}>
      <Avatar
        src={user.pic}
        name={user.name}
        size={48}
        online={user.status === 'online'}
        story={true}
      />
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-semibold text-sm truncate">
            {user.name}
          </p>
          {isCurrentUser && (
            <span className="px-2 py-0.5 bg-violet-500/20 text-violet-400 rounded-full text-xs">
              You
            </span>
          )}
        </div>
        
        {user.bio && (
          <p className="text-xs text-white/50 truncate">
            {user.bio}
          </p>
        )}
        
        <div className="flex items-center gap-3 mt-2">
          <p className={`text-xs ${user.status === 'online' ? 'text-emerald-400' : 'text-gray-400'}`}>
            {user.status === 'online' ? 'Online' : `Last seen ${timeAgo(user.lastSeen)}`}
          </p>
          
          {(user.instagram || user.discord || user.snapchat) && (
            <div className="flex items-center gap-1">
              {user.instagram && (
                <div className="w-1 h-1 bg-pink-500 rounded-full" />
              )}
              {user.discord && (
                <div className="w-1 h-1 bg-indigo-500 rounded-full" />
              )}
              {user.snapchat && (
                <div className="w-1 h-1 bg-yellow-500 rounded-full" />
              )}
            </div>
          )}
        </div>
      </div>
      
      {!isCurrentUser && (
        <div className="flex gap-2">
          {onMessage && (
            <button
              onClick={() => onMessage(user)}
              className="p-2 bg-violet-600 hover:bg-violet-700 rounded-lg transition-colors"
              title="Send message"
            >
              <span className="text-xs">Message</span>
            </button>
          )}
          {onFollow && (
            <button
              onClick={() => onFollow(user)}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              title="Follow user"
            >
              <span className="text-xs">Follow</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default UserProfile;