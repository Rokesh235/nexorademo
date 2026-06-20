import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLogoutUser } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import Avatar from "@/components/Avatar";
import { Home, TrendingUp, Rss, Users, LogOut } from "lucide-react";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/trending", label: "Trending", icon: TrendingUp },
  { href: "/feed", label: "My Feed", icon: Rss },
  { href: "/users", label: "Discover", icon: Users },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [location] = useLocation();
  const queryClient = useQueryClient();
  const logout = useLogoutUser();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear();
      },
    });
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 fixed top-0 left-0 h-full border-r border-border bg-card flex flex-col z-10">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-border">
          <h1
            className="font-extrabold tracking-tight text-2xl"
            style={{ color: "#E11D48" }}
          >
            NEXORA
          </h1>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = location === href;
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
                  active
                    ? "bg-rose-50 text-rose-600"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-rose-600" />
                )}
                <Icon
                  size={18}
                  className={`transition-colors duration-150 ${
                    active ? "text-rose-600" : "text-slate-400 group-hover:text-slate-700"
                  }`}
                />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        {user && (
          <div className="px-3 pb-4 border-t border-border pt-3 space-y-1">
            <Link
              href={`/profile/${user.id}`}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-100 transition-all duration-150"
            >
              <Avatar name={user.displayName} avatarUrl={user.avatarUrl} size="sm" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{user.displayName}</p>
                <p className="text-xs text-slate-400 truncate">@{user.username}</p>
              </div>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all duration-150"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 min-h-screen">
        <div className="max-w-2xl mx-auto px-4 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
