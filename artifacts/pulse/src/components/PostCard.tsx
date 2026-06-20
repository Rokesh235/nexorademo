import { useState } from "react";
import { useLocation } from "wouter";
import { Heart, MessageCircle, Trash2, Share2, Check } from "lucide-react";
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
  const [copied, setCopied] = useState(false);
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

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}${import.meta.env.BASE_URL}post/${post.id}`.replace(/\/\//g, "/").replace(":/", "://");
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <article
      onClick={() => navigate(`/post/${post.id}`)}
      className="bg-white dark:bg-slate-800 rounded-2xl p-5 mb-3 cursor-pointer group transition-shadow duration-200 hover:shadow-md"
      style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.05)", border: "1px solid" }}
      ref={(el) => {
        if (el) {
          const isDark = document.documentElement.classList.contains("dark");
          el.style.borderColor = isDark ? "#334155" : "#f1f5f9";
        }
      }}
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
                className="font-bold text-sm text-slate-900 dark:text-slate-100 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-150 truncate"
              >
                {post.authorDisplayName}
              </button>
              <span className="text-slate-400 dark:text-slate-500 text-xs flex-shrink-0">@{post.authorUsername}</span>
              <span className="text-slate-300 dark:text-slate-600 text-xs flex-shrink-0">·</span>
              <span className="text-slate-400 dark:text-slate-500 text-xs flex-shrink-0">{timeAgo(post.createdAt)}</span>
            </div>
            {isOwn && onDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(post.id); }}
                className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-slate-300 dark:text-slate-600 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-all duration-150"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>

          {/* Content */}
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words">{post.content}</p>

          {/* Image */}
          {post.imageUrl && (
            <div className="mt-3 rounded-xl overflow-hidden aspect-video bg-slate-100 dark:bg-slate-700">
              <img
                src={post.imageUrl}
                alt="Post image"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-5 mt-4">
            {/* Like */}
            <button
              onClick={handleLike}
              className={`group/like flex items-center gap-1.5 text-xs font-medium transition-all duration-150 ${
                liked ? "text-rose-500" : "text-slate-400 dark:text-slate-500 hover:text-rose-500"
              }`}
            >
              <Heart
                size={16}
                className={`transition-all duration-150 ${
                  liked ? "fill-rose-500 text-rose-500 scale-110" : "group-hover/like:scale-110"
                }`}
              />
              <span>{likeCount}</span>
            </button>

            {/* Comment */}
            <button
              onClick={(e) => { e.stopPropagation(); navigate(`/post/${post.id}`); }}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-400 dark:text-slate-500 hover:text-sky-500 dark:hover:text-sky-400 transition-colors duration-150"
            >
              <MessageCircle size={16} />
              <span>{post.commentCount}</span>
            </button>

            {/* Share */}
            <button
              onClick={handleShare}
              className={`flex items-center gap-1.5 text-xs font-medium transition-all duration-150 ${
                copied
                  ? "text-emerald-500"
                  : "text-slate-400 dark:text-slate-500 hover:text-violet-500 dark:hover:text-violet-400"
              }`}
            >
              {copied ? <Check size={16} /> : <Share2 size={16} />}
              <span>{copied ? "Copied!" : "Share"}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
