import { Link, useLocation } from "wouter";
import { CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import logoImage from "@assets/httpot-logo.png";

export function Navigation() {
  const [location] = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background border-b border-border font-mono">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/">
            <div className="hover-elevate rounded-md px-3 py-2 -ml-3 cursor-pointer" data-testid="link-home">
              <img src={logoImage} alt="HTTPOT" className="h-32" />
            </div>
          </Link>

          <nav className="flex items-center gap-2">
            <Button 
              asChild
              variant={location === "/" ? "secondary" : "ghost"} 
              className="gap-2 font-mono"
              data-testid="button-nav-home"
            >
              <Link href="/">{location === "/" ? "► HOME" : "HOME"}</Link>
            </Button>
            <Button 
              asChild
              variant={location === "/how-it-works" ? "secondary" : "ghost"}
              className="gap-2 font-mono"
              data-testid="button-nav-how-it-works"
            >
              <Link href="/how-it-works">{location === "/how-it-works" ? "► HOW IT WORKS" : "HOW IT WORKS"}</Link>
            </Button>
            <Badge variant="secondary" className="gap-2 px-4 py-2 ml-2 font-mono" data-testid="badge-x402-protocol">
              <CreditCard className="w-4 h-4" />
              x402
            </Badge>
          </nav>
        </div>
      </div>
    </header>
  );
}
