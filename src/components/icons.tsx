const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

/** Speech bubble with a lens — the "Talk to us" icon. */
export const ChatIcon = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.8" {...base}>
    <path d="M12 19.5c-1.3 0-2.6-.3-3.7-.8L4 20l1.2-3.6A7.5 7.5 0 1 1 19.4 11" />
    <circle cx="16.5" cy="16.5" r="3" />
    <path d="M18.7 18.7 21 21" />
  </svg>
);

export const MenuIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" strokeWidth="2" {...base}>
    <path d="M3 7h16M3 15h16" />
  </svg>
);

export const ArrowUp = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" strokeWidth="2" {...base}>
    <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" />
  </svg>
);

export const ArrowDown = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" strokeWidth="2" {...base}>
    <path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" />
  </svg>
);

export const CloseIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" strokeWidth="2" {...base}>
    <path d="M5 5l10 10M15 5L5 15" />
  </svg>
);
