import { useState } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetPost,
  useGetPostComments,
  useCreateComment,
  useDeleteComment,
  useDeletePost,
  getGetPostCommentsQueryKey,
  getGetPostQueryKey,
  getListPostsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import PostCard from "@/components/PostCard";
import Avatar from "@/components/Avatar";
import { ArrowLeft, Send, Trash2 } from "lucide-react";
import { Link } from "wouter";

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

export default function PostDetailPage() {
  const params = useParams<{ id: string }>();
  const postId = parseInt(params.id, 10);
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState("");

  const { data: post, isLoading: postLoading } = useGetPost(postId, {
    query: { enabled: !!postId, queryKey: getGetPostQueryKey(postId) },
  });
  const { data: comments, isLoading: commentsLoading } = useGetPostComments(postId, {
    query: { enabled: !!postId, queryKey: getGetPostCommentsQueryKey(postId) },
  });
  const createComment = useCreateComment();
  const deleteComment = useDeleteComment();
  const deletePost = useDeletePost();

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || !user) return;
    createComment.mutate(
      { id: postId, data: { content: comment.trim(), authorId: user.id } },
      {
        onSuccess: () => {
          setComment("");
          queryClient.invalidateQueries({ queryKey: getGetPostCommentsQueryKey(postId) });
          queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(postId) });
          queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
        },
      }
    );
  };

  const handleDeletePost = (id: number) => {
    deletePost.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
        navigate("/");
      },
    });
  };

  const handleDeleteComment = (id: number) => {
    deleteComment.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetPostCommentsQueryKey(postId) });
        queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(postId) });
        queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
      },
    });
  };

  if (postLoading) {
    return (
      <div className="space-y-3">
        <div className="bg-card border border-card-border rounded-2xl p-4 animate-pulse h-32" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Post not found</p>
        <Link href="/" className="text-primary text-sm mt-2 inline-block hover:underline">
          Go home
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <ArrowLeft size={16} />
        Back
      </Link>

      <PostCard post={post} onDelete={handleDeletePost} />

      <div className="mt-4">
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">
          {(comments?.length ?? 0)} {(comments?.length ?? 0) === 1 ? "Reply" : "Replies"}
        </h3>

        {/* Comment composer */}
        {user && (
          <form onSubmit={handleComment} className="flex gap-3 mb-4 bg-card border border-card-border rounded-2xl p-3">
            <Avatar name={user.displayName} avatarUrl={user.avatarUrl} size="sm" />
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a reply..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                disabled={!comment.trim() || createComment.isPending}
                className="p-2 bg-primary text-primary-foreground rounded-xl disabled:opacity-50 hover:opacity-90 transition-opacity"
              >
                <Send size={14} />
              </button>
            </div>
          </form>
        )}

        {/* Comments */}
        {commentsLoading ? (
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-2xl p-3 animate-pulse h-16" />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {comments?.map((c) => (
              <div key={c.id} className="bg-card border border-card-border rounded-2xl p-3 group flex gap-3">
                <Link href={`/profile/${c.authorId}`}>
                  <Avatar name={c.authorDisplayName} avatarUrl={c.authorAvatarUrl} size="sm" />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Link href={`/profile/${c.authorId}`} className="text-sm font-semibold hover:text-primary transition-colors">
                        {c.authorDisplayName}
                      </Link>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground">{timeAgo(c.createdAt)}</span>
                    </div>
                    {user?.id === c.authorId && (
                      <button
                        onClick={() => handleDeleteComment(c.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded text-muted-foreground hover:text-destructive transition-all"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <p className="text-sm mt-0.5 text-foreground">{c.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
