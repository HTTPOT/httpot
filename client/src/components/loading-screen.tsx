import { useEffect, useState, useRef } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [showStatic, setShowStatic] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setShowStatic(true);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (showStatic) {
      playStaticSound();
      
      const staticDuration = 1000;
      const timeout = setTimeout(() => {
        stopStaticSound();
        onComplete();
      }, staticDuration);

      return () => {
        clearTimeout(timeout);
        stopStaticSound();
      };
    }
  }, [showStatic, onComplete]);

  useEffect(() => {
    if (showStatic && canvasRef.current && containerRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const container = containerRef.current;
      canvas.width = container.offsetWidth;
      canvas.height = container.offsetHeight;

      const drawStatic = () => {
        const imageData = ctx.createImageData(canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          const gray = Math.random() * 255;
          data[i] = gray;
          data[i + 1] = gray;
          data[i + 2] = gray;
          data[i + 3] = 255;
        }

        ctx.putImageData(imageData, 0, 0);
      };

      const animationInterval = setInterval(drawStatic, 50);

      return () => clearInterval(animationInterval);
    }
  }, [showStatic]);

  const playStaticSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const bufferSize = audioContext.sampleRate * 1.5;
      const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const gainNode = audioContext.createGain();
      gainNode.gain.value = 0.15;

      source.connect(gainNode);
      gainNode.connect(audioContext.destination);
      source.start();

      (source as any)._gainNode = gainNode;
      (audioContext as any)._source = source;
    } catch (error) {
      console.log('Audio playback not supported');
    }
  };

  const stopStaticSound = () => {
    if (audioContextRef.current) {
      const source = (audioContextRef.current as any)._source;
      if (source) {
        try {
          source.stop();
        } catch (e) {
          // Already stopped
        }
      }
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <div 
      ref={containerRef}
      className="w-full h-full bg-black flex flex-col items-center justify-center p-8 relative"
      data-testid="loading-screen"
    >
      {showStatic && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full z-50"
          data-testid="static-canvas"
        />
      )}
      
      {!showStatic && (
        <>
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
                data-testid="loading-bar"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
