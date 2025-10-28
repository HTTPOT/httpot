interface RetroComputerFrameProps {
  children: React.ReactNode;
}

export function RetroComputerFrame({ children }: RetroComputerFrameProps) {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-700 via-slate-600 to-slate-700 flex items-center justify-center p-4 sm:p-8">
      {/* Computer Monitor Frame */}
      <div className="relative w-full max-w-7xl h-full flex flex-col">
        {/* Top Frame */}
        <div className="retro-frame-top px-6 py-4 rounded-t-2xl border-8 border-b-4 border-[#e8dcc0] bg-gradient-to-b from-[#f5f0e0] via-[#e8dcc0] to-[#d4c5a0] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6),inset_0_-2px_8px_rgba(0,0,0,0.2)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse" />
              <span className="text-xs font-bold text-slate-700 tracking-wider">HTTPOT-9000</span>
            </div>
            <div className="flex gap-2">
              <div className="w-2 h-2 rounded-sm bg-slate-400 shadow-inner" />
              <div className="w-2 h-2 rounded-sm bg-slate-400 shadow-inner" />
            </div>
          </div>
        </div>

        {/* Screen Bezel and Content */}
        <div className="flex-1 px-6 pb-6 border-x-8 border-[#e8dcc0] bg-gradient-to-b from-[#f5f0e0] via-[#e8dcc0] to-[#d4c5a0] shadow-[inset_0_2px_8px_rgba(255,255,255,0.6),inset_0_-2px_8px_rgba(0,0,0,0.2)] overflow-hidden">
          {/* Inner screen bezel */}
          <div className="h-full bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 rounded-lg p-3 shadow-[inset_0_4px_12px_rgba(0,0,0,0.8),inset_0_-2px_8px_rgba(255,255,255,0.1)]">
            {/* CRT Screen Effect */}
            <div className="relative h-full bg-black rounded overflow-hidden shadow-[inset_0_0_20px_rgba(0,0,0,0.9)]">
              {/* Scanline overlay effect */}
              <div className="absolute inset-0 pointer-events-none z-50 opacity-5" 
                   style={{
                     backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.15) 0px, transparent 1px, transparent 2px, rgba(0,0,0,0.15) 3px)'
                   }} 
              />
              
              {/* Screen glow effect */}
              <div className="absolute inset-0 pointer-events-none z-40 bg-gradient-radial from-transparent via-transparent to-black opacity-30" />
              
              {/* Scrollable content area */}
              <div className="h-full overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-track-slate-900 scrollbar-thumb-slate-700">
                {children}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Frame with Logo */}
        <div className="px-6 py-4 rounded-b-2xl border-8 border-t-4 border-[#e8dcc0] bg-gradient-to-b from-[#d4c5a0] via-[#e8dcc0] to-[#f5f0e0] shadow-[inset_0_2px_8px_rgba(0,0,0,0.2),inset_0_-2px_8px_rgba(255,255,255,0.6)]">
          <div className="flex items-center justify-center">
            <div className="text-center">
              <div className="text-xs font-bold text-slate-600 tracking-[0.3em] mb-0.5">RETRO</div>
              <div className="text-[10px] text-slate-500 tracking-wider">COMPUTING SYSTEMS</div>
            </div>
          </div>
        </div>

        {/* Ventilation slots on bottom */}
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-1 opacity-40">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="w-1 h-2 bg-slate-400 rounded-sm" />
          ))}
        </div>
      </div>
    </div>
  );
}
