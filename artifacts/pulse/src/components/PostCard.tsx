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
      className="bg-card border border-card-border rounded-2xl p-4 hover:shadow-md transition-all cursor-pointer group"
    >
      <div className="flex gap-3">
        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/profile/${post.authorId}`); }}
          className="flex-shrink-0"
        >
          <Avatar name={post.authorDisplayName} avatarUrl={post.authorAvatarUrl} size="md" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                onClick={(e) => { e.stopPropagation(); navigate(`/profile/${post.authorId}`); }}
                className="font-semibold text-sm hover:text-primary transition-colors truncate"
              >
                {post.authorDisplayName}
              </button>
              <span className="text-muted-foreground text-xs flex-shrink-0">@{post.authorUsername}</span>
              <span className="text-muted-foreground text-xs flex-shrink-0">·</span>
              <span className="text-muted-foreground text-xs flex-shrink-0">{timeAgo(post.createdAt)}</span>
            </div>
            {isOwn && onDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(post.id); }}
                className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
          <p className="text-sm mt-1 leading-relaxed text-foreground break-words">{post.content}</p>
          {post.imageUrl && (
            <img
              src={post.imageUrl}
              alt="Post image"
              className="mt-3 rounded-xl w-full object-cover max-h-80"
            />
          )}
          <div className="flex items-center gap-4 mt-3">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 text-xs transition-all ${
                liked ? "text-rose-500" : "text-muted-foreground hover:text-rose-500"
              }`}
            >
              <Heart
                size={15}
                className={`transition-transform ${liked ? "fill-rose-500 scale-110" : ""}`}
              />
              <span>{likeCount}</span>
            </button>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MessageCircle size={15} />
              <span>{post.commentCount}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
