import React from 'react';
import { Message, User } from '../types';
import Avatar from './Avatar';
import { formatTime } from '../utils/timeUtils';

interface ChatMessageProps {
  message: Message;
  currentUser: User | null;
  onViewUser: (user: User) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  currentUser,
  onViewUser
}) => {
  const isOwnMessage = currentUser?.id === message.uid;

  const handleUserClick = () => {
    const userData: User = {
      id: message.uid,
      name: message.name,
      pic: message.pic,
      status: 'online',
      created: new Date().toISOString(),
      lastSeen: new Date().toISOString()
    };
    onViewUser(userData);
  };

  return (
    <div className={`flex gap-3 ${isOwnMessage ? 'flex-row-reverse' : ''}`}>
      <Avatar
        src={message.pic}
        name={message.name}
        size={36}
        onClick={handleUserClick}
      />
      
      <div 
        className={`max-w-[70%] p-3 rounded-2xl ${
          isOwnMessage 
            ? 'bg-violet-600/40 rounded-br-sm' 
            : 'bg-white/10 rounded-bl-sm'
        }`}
      >
        <div className="flex items-center gap-2 mb-1">
          <p 
            className="text-xs font-medium text-white/70 cursor-pointer hover:text-white"
            onClick={handleUserClick}
          >
            {message.name}
          </p>
          {isOwnMessage && (
            <span className="text-xs text-violet-300">You</span>
          )}
        </div>
        
        <p className="text-sm leading-relaxed">{message.text}</p>
        
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-white/30">
            {formatTime(message.time)}
          </p>
          
          <div className="flex items-center gap-1">
            {message.reactions?.map((reaction, idx) => (
              <span key={idx} className="text-xs">
                {reaction}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;