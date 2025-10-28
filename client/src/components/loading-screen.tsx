import { useEffect, useState } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [lines, setLines] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const bootSequence = [
    "> INITIALIZING SYSTEM...",
    "> CONNECTING TO SOLANA MAINNET...",
    "> INITIALIZING PAYAI SDK...",
    "> LOADING x402 PAYMENT PROTOCOL...",
    "> VERIFYING TOKEN REQUIREMENTS...",
    "> CONNECTING TO JACKPOT POOL...",
    "> SYSTEM READY",
    "",
    "PRESS ANY KEY OR CLICK TO ENTER"
  ];

  useEffect(() => {
    if (currentIndex < bootSequence.length) {
      const timer = setTimeout(() => {
        setLines((prev) => [...prev, bootSequence[currentIndex]]);
        setCurrentIndex(currentIndex + 1);
      }, 200);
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
      className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center p-8 cursor-pointer"
      onClick={isComplete ? onComplete : undefined}
    >
      <div className="text-center mb-12">
        <pre className="font-mono text-white leading-tight text-base inline-block">{`
██╗  ██╗████████╗████████╗██████╗  ██████╗ ████████╗
██║  ██║╚══██╔══╝╚══██╔══╝██╔══██╗██╔═══██╗╚══██╔══╝
███████║   ██║      ██║   ██████╔╝██║   ██║   ██║   
██╔══██║   ██║      ██║   ██╔═══╝ ██║   ██║   ██║   
██║  ██║   ██║      ██║   ██║     ╚██████╔╝   ██║   
╚═╝  ╚═╝   ╚═╝      ╚═╝   ╚═╝      ╚═════╝    ╚═╝   
`}</pre>
      </div>

      <div className="text-center">
        <pre className="font-mono text-white text-sm leading-relaxed">
          {lines.map((line, i) => (
            <div key={i} className="mb-1">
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
