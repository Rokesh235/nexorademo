import { useState } from "react";
import { useParams } from "wouter";
import {
  useGetUser,
  useGetUserStats,
  useGetUserPosts,
  useGetFollowers,
  useGetFollowing,
  useToggleFollow,
  useDeletePost,
  getGetUserQueryKey,
  getGetUserPostsQueryKey,
  getGetUserStatsQueryKey,
  getGetFollowersQueryKey,
  getGetFollowingQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Avatar from "@/components/Avatar";
import PostCard from "@/components/PostCard";
import { Link } from "wouter";

type ProfileTab = "posts" | "followers" | "following";

export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const profileId = parseInt(params.id, 10);
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<ProfileTab>("posts");

  const { data: profileUser, isLoading: userLoading } = useGetUser(profileId, {
    query: { enabled: !!profileId, queryKey: getGetUserQueryKey(profileId) },
  });
  const { data: stats } = useGetUserStats(profileId, {
    query: { enabled: !!profileId, queryKey: getGetUserStatsQueryKey(profileId) },
  });
  const { data: posts } = useGetUserPosts(profileId, {
    query: { enabled: !!profileId && tab === "posts", queryKey: getGetUserPostsQueryKey(profileId) },
  });
  const { data: followers, refetch: refetchFollowers } = useGetFollowers(profileId, {
    query: { enabled: !!profileId && tab === "followers", queryKey: getGetFollowersQueryKey(profileId) },
  });
  const { data: following } = useGetFollowing(profileId, {
    query: { enabled: !!profileId && tab === "following", queryKey: getGetFollowingQueryKey(profileId) },
  });

  const toggleFollow = useToggleFollow();
  const deletePost = useDeletePost();

  const isOwnProfile = currentUser?.id === profileId;
  const isFollowing = followers?.some((f) => f.id === currentUser?.id) ?? false;

  const handleFollow = () => {
    if (!currentUser) return;
    toggleFollow.mutate(
      { id: profileId, data: { followerId: currentUser.id } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetFollowersQueryKey(profileId) });
          queryClient.invalidateQueries({ queryKey: getGetUserStatsQueryKey(profileId) });
          refetchFollowers();
        },
      }
    );
  };

  const handleDeletePost = (id: number) => {
    deletePost.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetUserPostsQueryKey(profileId) });
        queryClient.invalidateQueries({ queryKey: getGetUserStatsQueryKey(profileId) });
      },
    });
  };

  if (userLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="bg-card border border-card-border rounded-2xl p-6 h-40" />
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">User not found</p>
      </div>
    );
  }

  return (
    <div>
      {/* Profile header */}
      <div className="bg-card border border-card-border rounded-2xl p-5 mb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={profileUser.displayName} avatarUrl={profileUser.avatarUrl} size="xl" />
            <div>
              <h2 className="text-xl font-bold">{profileUser.displayName}</h2>
              <p className="text-sm text-muted-foreground">@{profileUser.username}</p>
              {profileUser.bio && (
                <p className="text-sm mt-1.5 text-foreground">{profileUser.bio}</p>
              )}
            </div>
          </div>
          {!isOwnProfile && currentUser && (
            <button
              onClick={handleFollow}
              disabled={toggleFollow.isPending}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-150 hover:brightness-110 active:scale-95 ${
                isFollowing
                  ? "border border-slate-200 text-slate-600 hover:border-rose-300 hover:text-rose-500 hover:bg-rose-50"
                  : "text-white"
              }`}
              style={!isFollowing ? { backgroundColor: "#E11D48" } : {}}
            >
              {toggleFollow.isPending ? "..." : isFollowing ? "Following" : "Follow"}
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="flex gap-6 mt-4 pt-4 border-t border-border">
          <button onClick={() => setTab("posts")} className="text-center hover:text-primary transition-colors">
            <p className="font-bold text-lg">{stats?.postCount ?? 0}</p>
            <p className="text-xs text-muted-foreground">Posts</p>
          </button>
          <button onClick={() => setTab("followers")} className="text-center hover:text-primary transition-colors">
            <p className="font-bold text-lg">{stats?.followerCount ?? 0}</p>
            <p className="text-xs text-muted-foreground">Followers</p>
          </button>
          <button onClick={() => setTab("following")} className="text-center hover:text-primary transition-colors">
            <p className="font-bold text-lg">{stats?.followingCount ?? 0}</p>
            <p className="text-xs text-muted-foreground">Following</p>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-card border border-card-border rounded-xl p-1 mb-4">
        {(["posts", "followers", "following"] as ProfileTab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 text-sm py-1.5 rounded-lg font-medium capitalize transition-all duration-150 ${
              tab === t ? "bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-sm" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "posts" && (
        <div className="space-y-3">
          {posts?.length === 0 ? (
            <p className="text-center text-muted-foreground py-8 text-sm">No posts yet</p>
          ) : (
            posts?.map((post) => (
              <PostCard key={post.id} post={post} onDelete={handleDeletePost} />
            ))
          )}
        </div>
      )}

      {tab === "followers" && (
        <div className="space-y-2">
          {followers?.length === 0 ? (
            <p className="text-center text-muted-foreground py-8 text-sm">No followers yet</p>
          ) : (
            followers?.map((u) => (
              <Link key={u.id} href={`/profile/${u.id}`}>
                <div className="bg-card border border-card-border rounded-xl p-3 flex items-center gap-3 hover:shadow-sm transition-all">
                  <Avatar name={u.displayName} avatarUrl={u.avatarUrl} size="sm" />
                  <div>
                    <p className="text-sm font-semibold">{u.displayName}</p>
                    <p className="text-xs text-muted-foreground">@{u.username}</p>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === "following" && (
        <div className="space-y-2">
          {following?.length === 0 ? (
            <p className="text-center text-muted-foreground py-8 text-sm">Not following anyone yet</p>
          ) : (
            following?.map((u) => (
              <Link key={u.id} href={`/profile/${u.id}`}>
                <div className="bg-card border border-card-border rounded-xl p-3 flex items-center gap-3 hover:shadow-sm transition-all">
                  <Avatar name={u.displayName} avatarUrl={u.avatarUrl} size="sm" />
                  <div>
                    <p className="text-sm font-semibold">{u.displayName}</p>
                    <p className="text-xs text-muted-foreground">@{u.username}</p>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
