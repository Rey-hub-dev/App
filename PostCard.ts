import React from 'react';
import { Heart, MessageSquare, Share, Trash2, Edit3, MoreVertical, Clock } from 'lucide-react';
import { Post, User } from '../types';
import Avatar from './Avatar';
import { timeAgo } from '../utils/timeUtils';

interface PostCardProps {
  post: Post;
  currentUser: User | null;
  onLike: (postId: string) => void;
  onDelete: (postId: string) => void;
  onEdit: (post: Post) => void;
  onViewUser: (user: User) => void;
  onImageClick: (image: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({
  post,
  currentUser,
  onLike,
  onDelete,
  onEdit,
  onViewUser,
  onImageClick
}) => {
  const isLiked = currentUser ? post.likedBy.includes(currentUser.id) : false;
  const isOwner = currentUser?.id === post.uid;

  const handleUserClick = () => {
    const userData: User = {
      id: post.uid,
      name: post.author,
      bio: post.bio,
      pic: post.pic,
      instagram: post.social?.ig,
      discord: post.social?.dc,
      snapchat: post.social?.sc,
      status: post.status,
      created: post.time,
      lastSeen: new Date().toISOString()
    };
    onViewUser(userData);
  };

  return (
    <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden hover:border-white/20 transition-all">
      {/* Post Header */}
      <div className="p-4 pb-3">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <Avatar
              src={post.pic}
              name={post.author}
              size={44}
              online={post.status === 'online'}
              onClick={handleUserClick}
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 
                  className="font-semibold text-white hover:text-violet-300 cursor-pointer"
                  onClick={handleUserClick}
                >
                  {post.author}
                </h3>
                {post.edited && (
                  <span className="text-xs text-white/30">(edited)</span>
                )}
              </div>
              <p className="text-xs text-white/40 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {timeAgo(post.time)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            {isOwner && (
              <>
                <button 
                  onClick={() => onEdit(post)}
                  className="p-2 text-white/40 hover:text-white rounded-lg transition-colors"
                  title="Edit post"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => onDelete(post.id)}
                  className="p-2 text-red-400/50 hover:text-red-400 rounded-lg transition-colors"
                  title="Delete post"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
            <button className="p-2 text-white/40 hover:text-white rounded-lg transition-colors">
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Post Content */}
        <p className="text-sm whitespace-pre-wrap mb-3 leading-relaxed">
          {post.text}
        </p>

        {/* Post Image */}
        {post.image && (
          <div className="mb-3 rounded-xl overflow-hidden border border-white/10">
            <img 
              src={post.image} 
              alt="Post attachment" 
              className="w-full h-auto max-h-96 object-cover cursor-pointer"
              onClick={() => onImageClick(post.image!)}
            />
          </div>
        )}

        {/* Social Links */}
        {(post.social?.ig || post.social?.dc || post.social?.sc) && (
          <div className="flex flex-wrap gap-2 mb-3">
            {post.social?.ig && (
              <span className="px-3 py-1 bg-pink-500/20 text-pink-400 rounded-full text-xs border border-pink-500/30">
                @{post.social.ig}
              </span>
            )}
            {post.social?.dc && (
              <span className="px-3 py-1 bg-indigo-500/20 text-indigo-400 rounded-full text-xs border border-indigo-500/30">
                {post.social.dc}
              </span>
            )}
            {post.social?.sc && (
              <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs border border-yellow-500/30">
                @{post.social.sc}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Post Actions */}
      <div className="px-4 py-3 border-t border-white/10 bg-white/5 flex items-center justify-between">
        <button 
          onClick={() => onLike(post.id)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all ${
            isLiked
              ? 'text-pink-400 bg-pink-500/20' 
              : 'text-white/40 hover:text-white hover:bg-white/10'
          }`}
        >
          <Heart 
            className="w-4 h-4" 
            fill={isLiked ? 'currentColor' : 'none'} 
          />
          <span className="text-sm font-medium">{post.likes || 0}</span>
        </button>

        <button className="flex items-center gap-2 px-3 py-1.5 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-all">
          <MessageSquare className="w-4 h-4" />
          <span className="text-sm font-medium">{post.comments?.length || 0}</span>
        </button>

        <button className="flex items-center gap-2 px-3 py-1.5 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-all">
          <Share className="w-4 h-4" />
          <span className="text-sm font-medium">{post.shares || 0}</span>
        </button>
      </div>
    </div>
  );
};

export default PostCard;