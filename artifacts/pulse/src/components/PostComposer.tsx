import { useState, useRef } from "react";
import { useCreatePost, getListPostsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Avatar from "@/components/Avatar";
import { ImagePlus, Send } from "lucide-react";

interface PostComposerProps {
  onSuccess?: () => void;
}

export default function PostComposer({ onSuccess }: PostComposerProps) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [focused, setFocused] = useState(false);
  const queryClient = useQueryClient();
  const createPost = useCreatePost();
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    createPost.mutate(
      { data: { content: content.trim(), authorId: user.id } },
      {
        onSuccess: () => {
          setContent("");
          setFocused(false);
          queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
          onSuccess?.();
        },
      }
    );
  };

  const over280 = content.length > 280;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-5 mb-5 transition-shadow duration-200"
      style={{
        boxShadow: focused
          ? "0 8px 32px rgba(225,29,72,0.08), 0 2px 8px rgba(0,0,0,0.04)"
          : "0 4px 20px rgba(0,0,0,0.04)",
        border: focused ? "1px solid #fecdd3" : "1px solid #f1f5f9",
      }}
    >
      <div className="flex gap-3">
        <Avatar name={user.displayName} avatarUrl={user.avatarUrl} size="md" />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Share a new global innovation..."
            rows={focused || content ? 3 : 1}
            className="w-full bg-transparent text-sm resize-none outline-none placeholder:text-slate-400 text-slate-800 leading-relaxed transition-all duration-200"
          />
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all duration-150"
                title="Attach image"
              >
                <ImagePlus size={17} />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" />
              <span className={`text-xs font-medium ${over280 ? "text-rose-500" : "text-slate-400"}`}>
                {content.length}/280
              </span>
            </div>
            <button
              type="submit"
              disabled={!content.trim() || over280 || createPost.isPending}
              className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold text-white disabled:opacity-40 transition-all duration-150 hover:brightness-110 active:scale-95"
              style={{ backgroundColor: "#E11D48" }}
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
