import { useEffect, useState } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [lines, setLines] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const bootSequence = [
    "> INITIALIZING HTTPOT SYSTEM...",
    "> CONNECTING TO SOLANA MAINNET...",
    "> LOADING x402 PAYMENT PROTOCOL...",
    "> VERIFYING TOKEN REQUIREMENTS...",
    "> CHECKING JACKPOT POOL STATUS...",
    "> SYSTEM READY",
    "",
    "  ██╗  ██╗████████╗████████╗██████╗  ██████╗ ████████╗",
    "  ██║  ██║╚══██╔══╝╚══██╔══╝██╔══██╗██╔═══██╗╚══██╔══╝",
    "  ███████║   ██║      ██║   ██████╔╝██║   ██║   ██║   ",
    "  ██╔══██║   ██║      ██║   ██╔═══╝ ██║   ██║   ██║   ",
    "  ██║  ██║   ██║      ██║   ██║     ╚██████╔╝   ██║   ",
    "  ╚═╝  ╚═╝   ╚═╝      ╚═╝   ╚═╝      ╚═════╝    ╚═╝   ",
    "",
    "> PRESS ANY KEY TO CONTINUE..."
  ];

  useEffect(() => {
    if (currentIndex < bootSequence.length) {
      const timer = setTimeout(() => {
        setLines((prev) => [...prev, bootSequence[currentIndex]]);
        setCurrentIndex(currentIndex + 1);
      }, 150);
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
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center p-8">
      <div className="w-full max-w-4xl">
        <pre className="font-mono text-white text-sm leading-relaxed">
          {lines.map((line, i) => (
            <div key={i} className="mb-1">
              {line}
              {i === lines.length - 1 && !isComplete && (
                <span className="animate-pulse">_</span>
              )}
            </div>
          ))}
          {isComplete && (
            <span className="animate-pulse">_</span>
          )}
        </pre>
      </div>
    </div>
  );
}
