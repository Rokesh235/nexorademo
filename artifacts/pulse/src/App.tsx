import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { DarkModeProvider } from "@/hooks/use-dark-mode";
import Layout from "@/components/Layout";
import LoginPage from "@/pages/Login";
import FeedPage from "@/pages/Feed";
import TrendingPage from "@/pages/Trending";
import MyFeedPage from "@/pages/MyFeed";
import PostDetailPage from "@/pages/PostDetail";
import ProfilePage from "@/pages/Profile";
import DiscoverPage from "@/pages/Discover";
import SettingsPage from "@/pages/Settings";
import SearchPage from "@/pages/Search";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function AppRoutes() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" style={{ borderColor: "#E11D48", borderTopColor: "transparent" }} />
          <p className="text-sm text-muted-foreground">Loading Nexora...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <Layout>
      <Switch>
        <Route path="/" component={FeedPage} />
        <Route path="/trending" component={TrendingPage} />
        <Route path="/feed" component={MyFeedPage} />
        <Route path="/post/:id" component={PostDetailPage} />
        <Route path="/profile/:id" component={ProfilePage} />
        <Route path="/users" component={DiscoverPage} />
        <Route path="/settings" component={SettingsPage} />
        <Route path="/search" component={SearchPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <DarkModeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </DarkModeProvider>
  );
}

export default App;
