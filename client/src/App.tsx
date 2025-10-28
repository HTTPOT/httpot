import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import HowItWorks from "@/pages/how-it-works";
import NotFound from "@/pages/not-found";
import { LoadingScreen } from "@/components/loading-screen";
import { RetroMonitor } from "@/components/retro-monitor";
import { useEffect, useState } from "react";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      {/* Temporarily disabled while fixing structure */}
      {/* <Route path="/how-it-works" component={HowItWorks} /> */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {isLoading ? (
          <LoadingScreen onComplete={handleLoadingComplete} />
        ) : (
          <RetroMonitor>
            <Toaster />
            <Router />
          </RetroMonitor>
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
