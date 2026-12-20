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

export const MailIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.8" {...base}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m4 7.5 8 5.5 8-5.5" />
  </svg>
);

export const PhoneIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.8" {...base}>
    <path d="M6.6 3.5h2.6l1.5 4.2-2 1.4a11.5 11.5 0 0 0 6.2 6.2l1.4-2 4.2 1.5v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />
  </svg>
);

/** Paper plane: "send an enquiry". */
export const SendIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.9" {...base}>
    <path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3Z" />
  </svg>
);

export const CopyIcon = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...base}>
    <rect x="8.5" y="8.5" width="12" height="12" rx="2.5" />
    <path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" />
  </svg>
);

export const TickIcon = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2.4" {...base}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

/** Magnifier drawn around the box centre, so it can roll like a wheel (site search). */
export const SearchIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="2" {...base}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m15.8 15.8 4.2 4.2" />
  </svg>
);
