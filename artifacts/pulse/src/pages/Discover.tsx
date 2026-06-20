import {
  useListUsers,
  useToggleFollow,
  useGetFollowing,
  getGetFollowingQueryKey,
  getListUsersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Avatar from "@/components/Avatar";
import { Link } from "wouter";
import { Users } from "lucide-react";

export default function DiscoverPage() {
  const { user: currentUser } = useAuth();
  const { data: users, isLoading } = useListUsers({ query: { queryKey: getListUsersQueryKey() } });
  const { data: following } = useGetFollowing(currentUser?.id ?? 0, {
    query: { enabled: !!currentUser, queryKey: getGetFollowingQueryKey(currentUser?.id ?? 0) },
  });
  const queryClient = useQueryClient();
  const toggleFollow = useToggleFollow();

  const followingIds = new Set(following?.map((u) => u.id) ?? []);

  const handleFollow = (targetId: number) => {
    if (!currentUser) return;
    toggleFollow.mutate(
      { id: targetId, data: { followerId: currentUser.id } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetFollowingQueryKey(currentUser.id) });
        },
      }
    );
  };

  const otherUsers = users?.filter((u) => u.id !== currentUser?.id) ?? [];

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Users size={20} className="text-primary" />
        <h2 className="text-xl font-bold">Discover People</h2>
      </div>
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-card border border-card-border rounded-xl p-4 animate-pulse h-16" />
          ))}
        </div>
      ) : otherUsers.length === 0 ? (
        <p className="text-center text-muted-foreground py-8 text-sm">No other users yet</p>
      ) : (
        <div className="space-y-2">
          {otherUsers.map((u) => {
            const isFollowing = followingIds.has(u.id);
            return (
              <div key={u.id} className="bg-card border border-card-border rounded-xl p-3 flex items-center gap-3">
                <Link href={`/profile/${u.id}`} className="flex items-center gap-3 flex-1 min-w-0">
                  <Avatar name={u.displayName} avatarUrl={u.avatarUrl} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{u.displayName}</p>
                    <p className="text-xs text-muted-foreground truncate">@{u.username}</p>
                    {u.bio && <p className="text-xs text-muted-foreground truncate mt-0.5">{u.bio}</p>}
                  </div>
                </Link>
                {currentUser && (
                  <button
                    onClick={() => handleFollow(u.id)}
                    disabled={toggleFollow.isPending}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      isFollowing
                        ? "border border-border text-foreground hover:bg-destructive/10 hover:text-destructive"
                        : "bg-primary text-primary-foreground hover:opacity-90"
                    }`}
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
