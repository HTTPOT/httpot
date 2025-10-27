import { Link, useLocation } from "wouter";
import { Sparkles, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function Navigation() {
  const [location] = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg bg-background/80 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/">
            <div className="flex items-center gap-3 hover-elevate rounded-md px-3 py-2 -ml-3 cursor-pointer" data-testid="link-home">
              <div className="w-10 h-10 bg-gradient-to-br from-primary via-chart-2 to-chart-3 rounded-md flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold">x402 Jackpot</h1>
            </div>
          </Link>

          <nav className="flex items-center gap-2">
            <Link href="/">
              <div>
                <Button 
                  variant={location === "/" ? "secondary" : "ghost"} 
                  className="gap-2"
                  data-testid="button-nav-home"
                >
                  Home
                </Button>
              </div>
            </Link>
            <Link href="/how-it-works">
              <div>
                <Button 
                  variant={location === "/how-it-works" ? "secondary" : "ghost"}
                  className="gap-2"
                  data-testid="button-nav-how-it-works"
                >
                  How It Works
                </Button>
              </div>
            </Link>
            <Badge variant="secondary" className="gap-2 px-4 py-2 ml-2">
              <CreditCard className="w-4 h-4" />
              x402 Payment
            </Badge>
          </nav>
        </div>
      </div>
    </header>
  );
}
