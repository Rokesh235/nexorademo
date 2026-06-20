import { useMemo } from "react";
import { useSearch } from "wouter";
import { useListPosts, useListUsers, getListPostsQueryKey, getListUsersQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import PostCard from "@/components/PostCard";
import Avatar from "@/components/Avatar";
import { Link } from "wouter";
import { SearchIcon } from "lucide-react";

export default function SearchPage() {
  const rawSearch = useSearch();
  const params = new URLSearchParams(rawSearch);
  const q = (params.get("q") ?? "").trim().toLowerCase();

  const { user } = useAuth();
  const { data: posts } = useListPosts({ query: { enabled: q.length > 0, queryKey: getListPostsQueryKey() } });
  const { data: users } = useListUsers({ query: { enabled: q.length > 0, queryKey: getListUsersQueryKey() } });

  const matchedPosts = useMemo(() => {
    if (!q || !posts) return [];
    return posts.filter((p) => p.content.toLowerCase().includes(q));
  }, [q, posts]);

  const matchedUsers = useMemo(() => {
    if (!q || !users) return [];
    return users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        (u.bio ?? "").toLowerCase().includes(q)
    );
  }, [q, users]);

  if (!q) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950 flex items-center justify-center mb-4">
          <SearchIcon size={28} className="text-rose-400" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">Search Nexora</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Type in the search bar to find posts or people.
        </p>
      </div>
    );
  }

  const hasResults = matchedPosts.length > 0 || matchedUsers.length > 0;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Results for <span style={{ color: "#E11D48" }}>"{q}"</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {matchedPosts.length} post{matchedPosts.length !== 1 ? "s" : ""} · {matchedUsers.length} user{matchedUsers.length !== 1 ? "s" : ""}
        </p>
      </div>

      {!hasResults && (
        <div className="text-center py-16">
          <p className="text-slate-400 dark:text-slate-500 text-sm">No results found for "{q}".</p>
          <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">Try a different keyword.</p>
        </div>
      )}

      {/* People */}
      {matchedUsers.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">People</h2>
          <div className="space-y-2">
            {matchedUsers.map((u) => (
              <Link key={u.id} href={`/profile/${u.id}`}>
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 flex items-center gap-3 hover:shadow-md transition-all duration-150"
                  style={{ border: "1px solid", borderColor: "var(--color-card-border)" }}>
                  <Avatar name={u.displayName} avatarUrl={u.avatarUrl} size="md" />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                      <Highlight text={u.displayName} query={q} />
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                      @<Highlight text={u.username} query={q} />
                    </p>
                    {u.bio && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        <Highlight text={u.bio} query={q} />
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Posts */}
      {matchedPosts.length > 0 && (
        <section>
          <h2 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Posts</h2>
          {matchedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onDelete={user?.id === post.authorId ? () => {} : undefined}
            />
          ))}
        </section>
      )}
    </div>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300 rounded px-0.5 not-italic font-inherit">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}
