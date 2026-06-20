import { Link } from "wouter";
import { useGetFeed, useDeletePost, getGetFeedQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import PostCard from "@/components/PostCard";
import { Rss } from "lucide-react";

export default function MyFeedPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id ?? 0;
  const { data: posts, isLoading } = useGetFeed(userId, {
    query: { enabled: !!user, queryKey: getGetFeedQueryKey(userId) },
  });
  const deletePost = useDeletePost();

  const handleDelete = (id: number) => {
    if (!user) return;
    deletePost.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetFeedQueryKey(user.id) });
      },
    });
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Rss size={20} className="text-primary" />
        <h2 className="text-xl font-bold">My Feed</h2>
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
          <p className="text-lg font-medium">Your feed is empty</p>
          <p className="text-sm mt-1">
            Follow some people to see their posts here.{" "}
            <Link href="/users" className="text-primary hover:underline">
              Discover people
            </Link>
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts?.map((post) => (
            <PostCard key={post.id} post={post} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
