import React from 'react';
import { User } from '../types';
import { getInitials } from '../utils/helpers';

interface AvatarProps {
  user?: User;
  src?: string;
  name?: string;
  size?: number;
  online?: boolean;
  story?: boolean;
  onClick?: () => void;
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({
  user,
  src,
  name,
  size = 40,
  online,
  story = false,
  onClick,
  className = ''
}) => {
  const displaySrc = src || user?.pic;
  const displayName = name || user?.name || '?';
  const displayOnline = online !== undefined ? online : user?.status === 'online';
  const initials = getInitials(displayName);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.style.display = 'none';
  };

  const avatarContent = story ? (
    <div className="p-0.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500">
      {displaySrc ? (
        <img 
          src={displaySrc} 
          alt="" 
          className="rounded-full object-cover border-2 border-slate-900"
          style={{ width: size, height: size }}
          onError={handleImageError}
        />
      ) : (
        <div 
          className="rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold border-2 border-slate-900"
          style={{ width: size, height: size, fontSize: size * 0.4 }}
        >
          {initials}
        </div>
      )}
    </div>
  ) : (
    <>
      {displaySrc ? (
        <img 
          src={displaySrc} 
          alt="" 
          className="rounded-full object-cover border-2 border-white/20"
          style={{ width: size, height: size }}
          onError={handleImageError}
        />
      ) : (
        <div 
          className="rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold border-2 border-white/20"
          style={{ width: size, height: size, fontSize: size * 0.4 }}
        >
          {initials}
        </div>
      )}
    </>
  );

  return (
    <div 
      className={`relative flex-shrink-0 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
      style={{ width: size, height: size }}
    >
      {avatarContent}
      
      {displayOnline !== undefined && (
        <div 
          className={`absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-slate-900 ${
            displayOnline ? 'bg-emerald-500' : 'bg-gray-500'
          }`}
          style={{ width: size * 0.28, height: size * 0.28 }}
        />
      )}
    </div>
  );
};

export default Avatar;