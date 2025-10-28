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
      {/* Vintage computer monitor bezel/frame */}
      <div 
        className="absolute inset-4 sm:inset-8 rounded-xl overflow-hidden"
        style={{
          boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.2), 0 8px 32px rgba(0,0,0,0.4)',
          background: '#2a2a2a',
        }}
      >
        {/* Inner dark bezel - no gap, fills completely */}
        <div className="absolute inset-0 overflow-hidden bg-black">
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
    </div>
  );
}
