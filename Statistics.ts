import React from 'react';
import { Users, Globe, MessageSquare, Heart, Wifi, BarChart3, Clock, User } from 'lucide-react';
import { Stats } from '../types';
import { formatNumber } from '../utils/helpers';

interface StatisticsProps {
  stats: Stats;
  className?: string;
}

const Statistics: React.FC<StatisticsProps> = ({ stats, className = '' }) => {
  const statCards = [
    {
      icon: Users,
      value: stats.users,
      label: 'Total Users',
      color: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    },
    {
      icon: Globe,
      value: stats.posts,
      label: 'Posts',
      color: 'bg-green-500/20 text-green-400 border-green-500/30'
    },
    {
      icon: MessageSquare,
      value: stats.messages,
      label: 'Messages',
      color: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
    },
    {
      icon: Heart,
      value: stats.likes,
      label: 'Likes',
      color: 'bg-pink-500/20 text-pink-400 border-pink-500/30'
    },
    {
      icon: Wifi,
      value: stats.online,
      label: 'Online Now',
      color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    },
    {
      icon: BarChart3,
      value: (stats as any).avgLikes || 0,
      label: 'Avg Likes',
      color: 'bg-orange-500/20 text-orange-400 border-orange-500/30'
    },
    {
      icon: Clock,
      value: (stats as any).avgMessages || 0,
      label: 'Msgs/User',
      color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
    },
    {
      icon: User,
      value: (stats as any).avgPosts || 0,
      label: 'Posts/User',
      color: 'bg-violet-500/20 text-violet-400 border-violet-500/30'
    }
  ];

  return (
    <div className={className}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((stat, index) => (
          <div key={index} className={`p-4 rounded-2xl border ${stat.color}`}>
            <stat.icon className="w-6 h-6 mb-2" />
            <p className="text-2xl font-bold">{formatNumber(stat.value)}</p>
            <p className="text-xs opacity-80">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Activity Overview */}
      <div className="bg-white/5 rounded-2xl border border-white/10 p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4" />
          Community Insights
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/60">Active Users</span>
            <span className="text-sm font-medium">
              {Math.round((stats.online / Math.max(stats.users, 1)) * 100)}% online
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/60">Engagement Rate</span>
            <span className="text-sm font-medium">
              {stats.users > 0 ? Math.round((stats.likes / stats.users) * 100) / 100 : 0} likes/user
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/60">Content Creation</span>
            <span className="text-sm font-medium">
              {stats.users > 0 ? Math.round((stats.posts / stats.users) * 100) / 100 : 0} posts/user
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;