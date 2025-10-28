interface AsciiBoxProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  variant?: 'single' | 'double';
}

export function AsciiBox({ children, title, className = "", variant = 'single' }: AsciiBoxProps) {
  const chars = variant === 'double' 
    ? { tl: '╔', tr: '╗', bl: '╚', br: '╝', h: '═', v: '║', lt: '╠', rt: '╣' }
    : { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '─', v: '│', lt: '├', rt: '┤' };

  return (
    <div className={`relative ${className}`}>
      {/* Top border */}
      <div className="flex items-center font-mono text-border">
        <span>{chars.tl}</span>
        <span className="flex-1 border-t border-border"></span>
        {title && (
          <>
            <span className="px-2 text-foreground font-bold">{title}</span>
            <span className="flex-1 border-t border-border"></span>
          </>
        )}
        <span>{chars.tr}</span>
      </div>

      {/* Content with side borders */}
      <div className="flex">
        <span className="text-border font-mono">{chars.v}</span>
        <div className="flex-1 px-4 py-3">
          {children}
        </div>
        <span className="text-border font-mono">{chars.v}</span>
      </div>

      {/* Bottom border */}
      <div className="flex items-center font-mono text-border">
        <span>{chars.bl}</span>
        <span className="flex-1 border-t border-border"></span>
        <span>{chars.br}</span>
      </div>
    </div>
  );
}

interface AsciiSeparatorProps {
  variant?: 'single' | 'double' | 'dotted';
  className?: string;
}

export function AsciiSeparator({ variant = 'single', className = "" }: AsciiSeparatorProps) {
  const char = variant === 'double' ? '═' : variant === 'dotted' ? '·' : '─';
  return (
    <div className={`flex items-center text-border font-mono ${className}`}>
      <span className="flex-1 border-t border-border"></span>
    </div>
  );
}
