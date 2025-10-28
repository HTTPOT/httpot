import { Power, Volume2, VolumeX } from "lucide-react";

interface RetroMonitorProps {
  children: React.ReactNode;
}

export function RetroMonitor({ children }: RetroMonitorProps) {
  return (
    <div 
      className="fixed inset-0 overflow-hidden"
      style={{
        background: 'linear-gradient(145deg, #f5f5dc 0%, #e8e8d0 50%, #d5d5c0 100%)',
      }}
    >
      {/* Vintage computer monitor bezel/frame - with larger bottom */}
      <div 
        className="absolute inset-x-4 sm:inset-x-8 top-4 sm:top-8 bottom-16 sm:bottom-20 rounded-xl overflow-hidden"
        style={{
          boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.2), 0 8px 32px rgba(0,0,0,0.4)',
          background: '#2a2a2a',
        }}
      >
        {/* Inner dark bezel */}
        <div className="absolute inset-2 rounded-lg overflow-hidden bg-black">
          {/* Screen with subtle CRT glow */}
          <div 
            className="w-full h-full overflow-y-auto overflow-x-hidden"
            data-testid="monitor-screen"
            style={{
              boxShadow: 'inset 0 0 60px rgba(100,255,100,0.05)',
            }}
          >
            {children}
          </div>
        </div>
      </div>

      {/* Bottom Control Panel */}
      <div 
        className="absolute bottom-4 sm:bottom-8 left-4 sm:left-8 right-4 sm:right-8 h-12 sm:h-16 flex items-center justify-center gap-6 rounded-lg"
        style={{
          background: 'linear-gradient(180deg, #d5d5c0 0%, #c0c0b0 100%)',
          boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.5), inset 0 -2px 4px rgba(0,0,0,0.3)',
        }}
      >
        {/* Power Button */}
        <button
          className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full transition-all"
          style={{
            background: 'radial-gradient(circle at 30% 30%, #4a4a4a, #2a2a2a)',
            boxShadow: '0 2px 4px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2)',
          }}
          data-testid="button-power"
        >
          <Power className="w-5 h-5 sm:w-6 sm:h-6 text-green-400" strokeWidth={2.5} />
        </button>

        {/* Volume Down Button */}
        <button
          className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded"
          style={{
            background: 'linear-gradient(145deg, #e0e0d0, #c0c0b0)',
            border: '1px solid',
            borderColor: '#ffffff #808080 #808080 #ffffff',
            boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.5), inset -1px -1px 2px rgba(0,0,0,0.3)',
          }}
          data-testid="button-volume-down"
        >
          <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" strokeWidth={2} />
        </button>

        {/* Volume Up Button */}
        <button
          className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded"
          style={{
            background: 'linear-gradient(145deg, #e0e0d0, #c0c0b0)',
            border: '1px solid',
            borderColor: '#ffffff #808080 #808080 #ffffff',
            boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.5), inset -1px -1px 2px rgba(0,0,0,0.3)',
          }}
          data-testid="button-volume-up"
        >
          <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" strokeWidth={2} />
        </button>

        {/* Brand Label */}
        <div className="absolute right-4 sm:right-8 font-mono text-xs sm:text-sm font-bold text-gray-600" style={{ fontFamily: 'monospace' }}>
          HTTPOT™
        </div>
      </div>
    </div>
  );
}
