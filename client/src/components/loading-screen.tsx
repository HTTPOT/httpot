import { useEffect, useState } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => onComplete(), 500);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [onComplete]);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []); // Empty dependency array ensures this runs only once

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center p-8">
      <div className="text-center mb-16">
        <pre className="font-mono text-white leading-tight text-base inline-block">{`
██╗  ██║████████╗████████╗██████╗  ██████╗ ████████╗
██║  ██║╚══██╔══╝╚══██╔══╝██╔══██╗██╔═══██╗╚══██╔══╝
███████║   ██║      ██║   ██████╔╝██║   ██║   ██║   
██╔══██║   ██║      ██║   ██╔═══╝ ██║   ██║   ██║   
██║  ██║   ██║      ██║   ██║     ╚██████╔╝   ██║   
╚═╝  ╚═╝   ╚═╝      ╚═╝   ╚═╝      ╚═════╝    ╚═╝   
`}</pre>
        <p className="text-xs text-white/70 font-mono mt-4 tracking-wide">THE FIRST x402 JACKPOT VIA PAYAI FACILITATOR</p>
      </div>

      <div className="w-full max-w-md">
        <div className="h-2 bg-white/20 overflow-hidden">
          <div
            className="h-full bg-white transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}