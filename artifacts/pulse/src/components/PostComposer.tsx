import { useState } from "react";
import { useCreatePost, getListPostsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Avatar from "@/components/Avatar";
import { Send } from "lucide-react";

interface PostComposerProps {
  onSuccess?: () => void;
}

export default function PostComposer({ onSuccess }: PostComposerProps) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();
  const createPost = useCreatePost();

  if (!user) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    createPost.mutate(
      { data: { content: content.trim(), authorId: user.id } },
      {
        onSuccess: () => {
          setContent("");
          queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
          onSuccess?.();
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-card-border rounded-2xl p-4 mb-4">
      <div className="flex gap-3">
        <Avatar name={user.displayName} avatarUrl={user.avatarUrl} size="md" />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            rows={3}
            className="w-full bg-transparent text-sm resize-none outline-none placeholder:text-muted-foreground leading-relaxed"
          />
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
            <span className={`text-xs ${content.length > 280 ? "text-destructive" : "text-muted-foreground"}`}>
              {content.length}/280
            </span>
            <button
              type="submit"
              disabled={!content.trim() || content.length > 280 || createPost.isPending}
              className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-1.5 rounded-xl text-sm font-medium disabled:opacity-50 hover:opacity-90 transition-opacity"
            >
              <Send size={14} />
              {createPost.isPending ? "Posting..." : "Post"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
