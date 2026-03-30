import { Toaster } from "@/components/ui/sonner";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useCallerProfile } from "@/hooks/useQueries";
import LandingPage from "@/pages/LandingPage";
import MainApp from "@/pages/MainApp";
import OnboardingPage from "@/pages/OnboardingPage";
import { Sparkles } from "lucide-react";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const profileQuery = useCallerProfile();

  if (isInitializing) {
    return <LoadingScreen />;
  }

  if (!identity) {
    return (
      <>
        <LandingPage />
        <Toaster />
      </>
    );
  }

  if (profileQuery.isLoading) {
    return <LoadingScreen />;
  }

  if (!profileQuery.data) {
    return (
      <>
        <OnboardingPage />
        <Toaster />
      </>
    );
  }

  return (
    <>
      <MainApp />
      <Toaster />
    </>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <Sparkles className="w-10 h-10 text-coral animate-pulse" />
          <div
            className="absolute inset-0 rounded-full animate-ping"
            style={{ background: "oklch(0.62 0.22 18 / 0.2)" }}
          />
        </div>
        <div className="flex items-center gap-1">
          <span className="font-display font-bold text-2xl text-foreground">
            Blind
          </span>
          <span className="font-display font-bold text-2xl text-coral">
            Spark
          </span>
        </div>
        <p className="text-sm text-muted-foreground animate-pulse">
          Loading your spark...
        </p>
      </div>
    </div>
  );
}
