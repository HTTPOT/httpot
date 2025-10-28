import { Link, useLocation } from "wouter";
import { CreditCard, Minus, Square, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function WindowsHeader() {
  const [location] = useLocation();

  return (
    <div className="sticky top-0 z-10 font-mono">
      {/* Windows 95 Title Bar */}
      <div 
        className="h-8 px-1 flex items-center justify-between text-white text-xs font-bold"
        style={{
          background: 'linear-gradient(to right, #000080, #1084d0)',
        }}
      >
        <div className="flex items-center gap-2 px-1">
          <span>HTTPOT@MAINNET:~$</span>
        </div>
        
        {/* Window Control Buttons */}
        <div className="flex gap-0.5">
          <button
            className="w-5 h-5 flex items-center justify-center"
            style={{
              background: '#c0c0c0',
              border: '1px solid',
              borderColor: '#ffffff #000000 #000000 #ffffff',
              boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
            }}
            data-testid="button-minimize"
          >
            <Minus className="w-2.5 h-2.5 text-black" strokeWidth={3} />
          </button>
          <button
            className="w-5 h-5 flex items-center justify-center"
            style={{
              background: '#c0c0c0',
              border: '1px solid',
              borderColor: '#ffffff #000000 #000000 #ffffff',
              boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
            }}
            data-testid="button-maximize"
          >
            <Square className="w-2 h-2 text-black" strokeWidth={2} />
          </button>
          <button
            className="w-5 h-5 flex items-center justify-center"
            style={{
              background: '#c0c0c0',
              border: '1px solid',
              borderColor: '#ffffff #000000 #000000 #ffffff',
              boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
            }}
            data-testid="button-close"
          >
            <X className="w-2.5 h-2.5 text-black" strokeWidth={3} />
          </button>
        </div>
      </div>

      {/* Windows 95 Menu Bar */}
      <div 
        className="px-2 py-1 flex items-center justify-between border-b"
        style={{
          background: '#c0c0c0',
          borderBottom: '2px solid',
          borderColor: '#808080',
        }}
      >
        <div className="flex items-center gap-1">
          <Link href="/">
            <a
              className="inline-flex items-center justify-center px-3 h-6 text-xs font-mono transition-none"
              style={{
                background: location === "/" ? '#ffffff' : '#c0c0c0',
                border: location === "/" ? '2px solid' : '1px solid',
                borderColor: location === "/" 
                  ? '#000000 #ffffff #ffffff #000000'
                  : '#ffffff #000000 #000000 #ffffff',
                boxShadow: location === "/" 
                  ? 'inset 1px 1px 0 #808080, inset -1px -1px 0 #dfdfdf'
                  : 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
                color: '#000000',
                textDecoration: 'none',
              }}
              data-testid="button-nav-home"
            >
              {location === "/" ? "► HOME" : "HOME"}
            </a>
          </Link>
          <Link href="/how-it-works">
            <a
              className="inline-flex items-center justify-center px-3 h-6 text-xs font-mono transition-none"
              style={{
                background: location === "/how-it-works" ? '#ffffff' : '#c0c0c0',
                border: location === "/how-it-works" ? '2px solid' : '1px solid',
                borderColor: location === "/how-it-works" 
                  ? '#000000 #ffffff #ffffff #000000'
                  : '#ffffff #000000 #000000 #ffffff',
                boxShadow: location === "/how-it-works" 
                  ? 'inset 1px 1px 0 #808080, inset -1px -1px 0 #dfdfdf'
                  : 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
                color: '#000000',
                textDecoration: 'none',
              }}
              data-testid="button-nav-how-it-works"
            >
              {location === "/how-it-works" ? "► HOW IT WORKS" : "HOW IT WORKS"}
            </a>
          </Link>
        </div>

        <Badge 
          variant="secondary" 
          className="h-6 gap-1 px-2 font-mono text-xs"
          style={{
            background: '#c0c0c0',
            border: '1px solid',
            borderColor: '#ffffff #000000 #000000 #ffffff',
            boxShadow: 'inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #808080',
            color: '#000000',
          }}
          data-testid="badge-x402-protocol"
        >
          <CreditCard className="w-3 h-3" />
          x402
        </Badge>
      </div>
    </div>
  );
}
