import { useState } from "react";
import { useLoginUser, useCreateUser, getGetSessionQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const queryClient = useQueryClient();
  const loginUser = useLoginUser();
  const createUser = useCreateUser();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim()) return;
    loginUser.mutate(
      { data: { username: username.trim().toLowerCase() } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSessionQueryKey() });
        },
        onError: () => {
          setError("User not found. Try creating an account.");
          setMode("register");
        },
      }
    );
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !displayName.trim()) return;
    createUser.mutate(
      { data: { username: username.trim().toLowerCase(), displayName: displayName.trim() } },
      {
        onSuccess: () => {
          loginUser.mutate(
            { data: { username: username.trim().toLowerCase() } },
            {
              onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: getGetSessionQueryKey() });
              },
            }
          );
        },
        onError: () => {
          setError("Username already taken. Try logging in instead.");
          setMode("login");
        },
      }
    );
  };

  return (
    <div className="min-h-screen flex" style={{ background: "#F8FAFC" }}>
      {/* Left panel — branding */}
      <div
        className="hidden lg:flex flex-col justify-between w-5/12 p-12"
        style={{ background: "linear-gradient(145deg, #E11D48 0%, #9f1239 100%)" }}
      >
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">NEXORA</h1>
        </div>
        <div>
          <p className="text-white/90 text-3xl font-bold leading-tight mb-4">
            Where global<br />innovation lives.
          </p>
          <p className="text-white/60 text-sm leading-relaxed">
            Discover breakthroughs in AI, space exploration, green energy, and more — shared by the people who care most.
          </p>
        </div>
        <p className="text-white/30 text-xs">© 2026 Nexora</p>
      </div>

      {/* Right panel — auth form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-1">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="text-sm text-slate-500">
              {mode === "login"
                ? "Sign in to continue to Nexora."
                : "Join the global innovation community."}
            </p>
          </div>

          {/* Mode toggle */}
          <div className="flex bg-slate-100 rounded-xl p-1 mb-6">
            <button
              onClick={() => { setMode("login"); setError(""); }}
              className={`flex-1 text-sm py-2 rounded-lg font-semibold transition-all duration-150 ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Sign in
            </button>
            <button
              onClick={() => { setMode("register"); setError(""); }}
              className={`flex-1 text-sm py-2 rounded-lg font-semibold transition-all duration-150 ${
                mode === "register"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Create account
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="your_username"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm bg-white outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition-all duration-150 text-slate-900 placeholder:text-slate-400"
                  autoFocus
                />
              </div>
              {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
              <button
                type="submit"
                disabled={!username.trim() || loginUser.isPending}
                className="w-full py-3 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-110 active:scale-95 disabled:opacity-40"
                style={{ backgroundColor: "#E11D48" }}
              >
                {loginUser.isPending ? "Signing in..." : "Sign in"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Display name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm bg-white outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition-all duration-150 text-slate-900 placeholder:text-slate-400"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="your_username"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm bg-white outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 transition-all duration-150 text-slate-900 placeholder:text-slate-400"
                />
              </div>
              {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
              <button
                type="submit"
                disabled={!username.trim() || !displayName.trim() || createUser.isPending}
                className="w-full py-3 rounded-full text-sm font-bold text-white transition-all duration-150 hover:brightness-110 active:scale-95 disabled:opacity-40"
                style={{ backgroundColor: "#E11D48" }}
              >
                {createUser.isPending ? "Creating..." : "Create account"}
              </button>
            </form>
          )}

          <p className="text-center text-xs text-slate-400 mt-6">
            No password needed — just your username.
          </p>
        </div>
      </div>
    </div>
  );
}
