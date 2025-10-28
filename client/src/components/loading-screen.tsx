import { useEffect, useState } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [lines, setLines] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const bootSequence = [
    "╔═══════════════════════════════════════════════════════════════════════╗",
    "║                         HTTPOT BOOT SEQUENCE                          ║",
    "╚═══════════════════════════════════════════════════════════════════════╝",
    "",
    "[00:00:01] > INITIALIZING SYSTEM...",
    "[00:00:02] > LOADING CORE MODULES............................ [OK]",
    "[00:00:03] > CONNECTING TO SOLANA MAINNET..................... [OK]",
    "[00:00:04]   └─ RPC: https://api.mainnet-beta.solana.com",
    "[00:00:05]   └─ NETWORK STATUS: ONLINE",
    "[00:00:06] > INITIALIZING PAYAI SDK........................... [OK]",
    "[00:00:07]   └─ x402 HTTP PAYMENT PROTOCOL v1.0",
    "[00:00:08]   └─ INSTANT MICROPAYMENT INFRASTRUCTURE",
    "[00:00:09] > LOADING BLOCKCHAIN VERIFICATION ENGINE........... [OK]",
    "[00:00:10]   └─ SIGNATURE VALIDATION: ENABLED",
    "[00:00:11]   └─ REPLAY ATTACK PROTECTION: ENABLED",
    "[00:00:12] > VERIFYING SPL TOKEN REQUIREMENTS................. [OK]",
    "[00:00:13]   └─ MINT: 3g5HGDWjKhX622BDS8PPXtHHHZTxQqPGmq2TJ9fppump",
    "[00:00:14]   └─ MINIMUM BALANCE: 500,000 TOKENS",
    "[00:00:15] > CONNECTING TO JACKPOT POOL....................... [OK]",
    "[00:00:16]   └─ POOL ADDRESS: 6PH4LUjtDF21JBM5YH9eqrHWHeiPQYhnahVRphoukPEC",
    "[00:00:17]   └─ ENTRY COST: 0.05 SOL",
    "[00:00:18] > INITIALIZING PROVABLY FAIR RANDOMNESS............ [OK]",
    "[00:00:19]   └─ ALGORITHM: SOLANA BLOCKHASH",
    "[00:00:20] > STARTING AUTO-DRAW TIMER......................... [OK]",
    "[00:00:21]   └─ INTERVAL: 15 MINUTES",
    "",
    "[00:00:22] ✓ ALL SYSTEMS OPERATIONAL",
    "",
    "  ██╗  ██╗████████╗████████╗██████╗  ██████╗ ████████╗",
    "  ██║  ██║╚══██╔══╝╚══██╔══╝██╔══██╗██╔═══██╗╚══██╔══╝",
    "  ███████║   ██║      ██║   ██████╔╝██║   ██║   ██║   ",
    "  ██╔══██║   ██║      ██║   ██╔═══╝ ██║   ██║   ██║   ",
    "  ██║  ██║   ██║      ██║   ██║     ╚██████╔╝   ██║   ",
    "  ╚═╝  ╚═╝   ╚═╝      ╚═╝   ╚═╝      ╚═════╝    ╚═╝   ",
    "",
    "            FIRST x402 LOTTERY ON SOLANA VIA PAYAI",
    "",
    "> PRESS ANY KEY OR CLICK TO ENTER..."
  ];

  useEffect(() => {
    if (currentIndex < bootSequence.length) {
      const timer = setTimeout(() => {
        setLines((prev) => [...prev, bootSequence[currentIndex]]);
        setCurrentIndex(currentIndex + 1);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setIsComplete(true);
    }
  }, [currentIndex]);

  useEffect(() => {
    if (isComplete) {
      const handleKeyPress = () => {
        onComplete();
      };
      const handleClick = () => {
        onComplete();
      };

      window.addEventListener("keydown", handleKeyPress);
      window.addEventListener("click", handleClick);

      return () => {
        window.removeEventListener("keydown", handleKeyPress);
        window.removeEventListener("click", handleClick);
      };
    }
  }, [isComplete, onComplete]);

  return (
    <div 
      className="fixed inset-0 bg-black z-50 flex items-center justify-center p-8 cursor-pointer"
      onClick={isComplete ? onComplete : undefined}
    >
      <div className="w-full max-w-5xl">
        <pre className="font-mono text-white text-xs leading-relaxed">
          {lines.map((line, i) => (
            <div key={i} className="mb-0.5">
              {line}
              {i === lines.length - 1 && !isComplete && (
                <span className="animate-pulse ml-1">█</span>
              )}
            </div>
          ))}
          {isComplete && (
            <span className="animate-pulse">█</span>
          )}
        </pre>
      </div>
    </div>
  );
}
