import { useState, useEffect } from "react";
import { useUpdateUser, getGetSessionQueryKey, getGetUserQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useDarkMode } from "@/hooks/use-dark-mode";
import Avatar from "@/components/Avatar";
import { Moon, Sun, User, FileText, Image, Check } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuth();
  const { isDark, toggle } = useDarkMode();
  const queryClient = useQueryClient();
  const updateUser = useUpdateUser();
  const [saved, setSaved] = useState(false);

  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setBio(user.bio ?? "");
      setAvatarUrl(user.avatarUrl ?? "");
    }
  }, [user]);

  if (!user) return null;

  const isDirty =
    displayName !== user.displayName ||
    bio !== (user.bio ?? "") ||
    avatarUrl !== (user.avatarUrl ?? "");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    updateUser.mutate(
      {
        id: user.id,
        data: {
          displayName: displayName.trim(),
          bio: bio.trim() || undefined,
          avatarUrl: avatarUrl.trim() || undefined,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSessionQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetUserQueryKey(user.id) });
          setSaved(true);
          setTimeout(() => setSaved(false), 2500);
        },
      }
    );
  };

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your profile and preferences.</p>
      </div>

      {/* Profile section */}
      <section
        className="bg-white dark:bg-slate-800 rounded-2xl p-6 space-y-5"
        style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}
      >
        <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Profile</h2>

        {/* Avatar preview */}
        <div className="flex items-center gap-4">
          <Avatar name={displayName || user.displayName} avatarUrl={avatarUrl || null} size="xl" />
          <div className="min-w-0">
            <p className="font-bold text-slate-900 dark:text-slate-100 truncate">{displayName || user.displayName}</p>
            <p className="text-sm text-slate-400 truncate">@{user.username}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Display name */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <User size={14} />
              Display name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your Name"
              className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-900 transition-all placeholder:text-slate-400"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <FileText size={14} />
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell the world about yourself..."
              rows={3}
              className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-900 transition-all resize-none placeholder:text-slate-400"
            />
          </div>

          {/* Avatar URL */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              <Image size={14} />
              Avatar URL
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/your-photo.jpg"
              className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-900 transition-all placeholder:text-slate-400"
            />
            <p className="text-xs text-slate-400 mt-1">Paste any public image URL to use as your profile photo.</p>
          </div>

          <button
            type="submit"
            disabled={!isDirty || !displayName.trim() || updateUser.isPending}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-110 active:scale-95 disabled:opacity-40"
            style={{ backgroundColor: "#E11D48" }}
          >
            {saved ? (
              <>
                <Check size={15} />
                Saved!
              </>
            ) : updateUser.isPending ? (
              "Saving..."
            ) : (
              "Save changes"
            )}
          </button>
        </form>
      </section>

      {/* Appearance section */}
      <section
        className="bg-white dark:bg-slate-800 rounded-2xl p-6"
        style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}
      >
        <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Appearance</h2>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isDark ? (
              <Moon size={20} className="text-slate-400" />
            ) : (
              <Sun size={20} className="text-amber-500" />
            )}
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isDark ? "Dark mode" : "Light mode"}
              </p>
              <p className="text-xs text-slate-400">Switch the interface theme</p>
            </div>
          </div>
          <button
            onClick={toggle}
            className={`relative w-12 h-6 rounded-full transition-all duration-300 focus:outline-none ${
              isDark ? "bg-rose-500" : "bg-slate-200"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                isDark ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </section>

      {/* Account section */}
      <section
        className="bg-white dark:bg-slate-800 rounded-2xl p-6"
        style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}
      >
        <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Account</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Username</p>
            <p className="text-xs text-slate-400">@{user.username} — cannot be changed</p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
            Permanent
          </span>
        </div>
      </section>
    </div>
  );
}
