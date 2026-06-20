import { useGetTrendingPosts, useDeletePost, getGetTrendingPostsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import PostCard from "@/components/PostCard";
import { TrendingUp } from "lucide-react";

export default function TrendingPage() {
  const { data: posts, isLoading } = useGetTrendingPosts();
  const queryClient = useQueryClient();
  const deletePost = useDeletePost();

  const handleDelete = (id: number) => {
    deletePost.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTrendingPostsQueryKey() });
      },
    });
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={20} className="text-primary" />
        <h2 className="text-xl font-bold">Trending</h2>
      </div>
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-card border border-card-border rounded-2xl p-4 animate-pulse">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-muted rounded w-1/3" />
                  <div className="h-3 bg-muted rounded w-2/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : posts?.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg font-medium">Nothing trending yet</p>
          <p className="text-sm mt-1">Like some posts to get things moving</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts?.map((post, i) => (
            <div key={post.id} className="relative">
              {i < 3 && (
                <div className="absolute -left-8 top-4 text-xs font-bold text-muted-foreground w-6 text-right">
                  #{i + 1}
                </div>
              )}
              <PostCard post={post} onDelete={handleDelete} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
