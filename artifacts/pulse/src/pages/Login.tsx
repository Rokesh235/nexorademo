import { useState } from "react";
import { useLoginUser, useCreateUser, getGetSessionQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Zap } from "lucide-react";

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
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
            <Zap size={28} className="text-primary-foreground fill-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Pulse</h1>
          <p className="text-muted-foreground text-sm mt-1">Your social space</p>
        </div>

        <div className="bg-card border border-card-border rounded-2xl p-6 shadow-sm">
          {/* Mode toggle */}
          <div className="flex bg-secondary rounded-xl p-1 mb-5">
            <button
              onClick={() => { setMode("login"); setError(""); }}
              className={`flex-1 text-sm py-1.5 rounded-lg font-medium transition-all ${
                mode === "login" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              Sign in
            </button>
            <button
              onClick={() => { setMode("register"); setError(""); }}
              className={`flex-1 text-sm py-1.5 rounded-lg font-medium transition-all ${
                mode === "register" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              Create account
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-1.5">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="your_username"
                  className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-background outline-none focus:ring-2 focus:ring-ring transition-all"
                  autoFocus
                />
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
              <button
                type="submit"
                disabled={!username.trim() || loginUser.isPending}
                className="w-full bg-primary text-primary-foreground py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {loginUser.isPending ? "Signing in..." : "Sign in"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-1.5">Display name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-background outline-none focus:ring-2 focus:ring-ring transition-all"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-1.5">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="your_username"
                  className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-background outline-none focus:ring-2 focus:ring-ring transition-all"
                />
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
              <button
                type="submit"
                disabled={!username.trim() || !displayName.trim() || createUser.isPending}
                className="w-full bg-primary text-primary-foreground py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {createUser.isPending ? "Creating..." : "Create account"}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          No password needed. Just your username.
        </p>
      </div>
    </div>
  );
}
