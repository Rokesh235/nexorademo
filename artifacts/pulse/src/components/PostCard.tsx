import { useState } from "react";
import { useLocation } from "wouter";
import { Heart, MessageCircle, Trash2 } from "lucide-react";
import { useToggleLike, getListPostsQueryKey, getGetTrendingPostsQueryKey, getGetFeedQueryKey, getGetUserPostsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Avatar from "@/components/Avatar";
import type { Post } from "@workspace/api-client-react";

interface PostCardProps {
  post: Post;
  onDelete?: (id: number) => void;
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

export default function PostCard({ post, onDelete }: PostCardProps) {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const toggleLike = useToggleLike();
  const [liked, setLiked] = useState(post.likedByCurrentUser ?? false);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const isOwn = user?.id === post.authorId;

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount((c) => c + (newLiked ? 1 : -1));
    toggleLike.mutate(
      { id: post.id, data: { userId: user.id } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetTrendingPostsQueryKey() });
          if (user) queryClient.invalidateQueries({ queryKey: getGetFeedQueryKey(user.id) });
          if (user) queryClient.invalidateQueries({ queryKey: getGetUserPostsQueryKey(user.id) });
        },
        onError: () => {
          setLiked(!newLiked);
          setLikeCount((c) => c + (newLiked ? -1 : 1));
        },
      }
    );
  };

  return (
    <article
      onClick={() => navigate(`/post/${post.id}`)}
      className="bg-white rounded-2xl p-5 mb-3 cursor-pointer group transition-shadow duration-200 hover:shadow-md"
      style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.04)", border: "1px solid #f1f5f9" }}
    >
      <div className="flex gap-3">
        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/profile/${post.authorId}`); }}
          className="flex-shrink-0"
        >
          <Avatar name={post.authorDisplayName} avatarUrl={post.authorAvatarUrl} size="md" />
        </button>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                onClick={(e) => { e.stopPropagation(); navigate(`/profile/${post.authorId}`); }}
                className="font-bold text-sm text-slate-900 hover:text-rose-600 transition-colors duration-150 truncate"
              >
                {post.authorDisplayName}
              </button>
              <span className="text-slate-400 text-xs flex-shrink-0">@{post.authorUsername}</span>
              <span className="text-slate-300 text-xs flex-shrink-0">·</span>
              <span className="text-slate-400 text-xs flex-shrink-0">{timeAgo(post.createdAt)}</span>
            </div>
            {isOwn && onDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(post.id); }}
                className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all duration-150"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>

          {/* Content */}
          <p className="text-sm text-slate-700 leading-relaxed break-words">{post.content}</p>

          {/* Image */}
          {post.imageUrl && (
            <div className="mt-3 rounded-xl overflow-hidden aspect-video bg-slate-100">
              <img
                src={post.imageUrl}
                alt="Post image"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-5 mt-4">
            <button
              onClick={handleLike}
              className={`group/like flex items-center gap-1.5 text-xs font-medium transition-all duration-150 ${
                liked ? "text-rose-500" : "text-slate-400 hover:text-rose-500"
              }`}
            >
              <Heart
                size={16}
                className={`transition-all duration-150 ${
                  liked
                    ? "fill-rose-500 text-rose-500 scale-110"
                    : "group-hover/like:scale-110"
                }`}
              />
              <span>{likeCount}</span>
            </button>

            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-sky-500 transition-colors duration-150 cursor-pointer"
              onClick={(e) => { e.stopPropagation(); navigate(`/post/${post.id}`); }}
            >
              <MessageCircle size={16} className="transition-colors duration-150" />
              <span>{post.commentCount}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
