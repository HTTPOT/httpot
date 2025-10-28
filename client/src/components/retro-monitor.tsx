interface RetroMonitorProps {
  children: React.ReactNode;
}

export function RetroMonitor({ children }: RetroMonitorProps) {
  return (
    <div className="fixed inset-0 flex items-center justify-center p-3 sm:p-6 bg-gradient-to-br from-slate-300 via-slate-200 to-slate-300">
      {/* Simple monitor frame */}
      <div 
        className="relative w-full h-full rounded-lg shadow-2xl p-6 sm:p-8"
        style={{
          background: 'linear-gradient(145deg, #f5f5dc 0%, #e8e8d0 50%, #d5d5c0 100%)',
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.15), 0 8px 32px rgba(0,0,0,0.3)',
        }}
      >
        {/* Screen content - scrollable */}
        <div 
          className="w-full h-full overflow-y-auto overflow-x-hidden bg-background rounded-sm"
          style={{
            boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.3)',
          }}
          data-testid="monitor-screen"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
