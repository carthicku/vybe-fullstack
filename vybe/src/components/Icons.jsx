// Clean, minimal line-icon set (24x24, currentColor stroke) used across VYBE.
// Kept as one file so icon style stays perfectly consistent.

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export const SearchIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...base} {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
);

export const UserIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...base} {...props}>
    <circle cx="12" cy="8" r="3.6" />
    <path d="M4.5 20c1.6-3.6 4.6-5.4 7.5-5.4s5.9 1.8 7.5 5.4" />
  </svg>
);

export const BagIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...base} {...props}>
    <path d="M6.5 8h11l1 12.2a1.5 1.5 0 0 1-1.5 1.6H7a1.5 1.5 0 0 1-1.5-1.6L6.5 8Z" />
    <path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" />
  </svg>
);

export const HeartIcon = ({ filled, ...props }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...base} fill={filled ? "currentColor" : "none"} {...props}>
    <path d="M12 20.2s-7.6-4.6-9.9-9.3C.6 7.6 2.3 4.4 5.6 4c2.1-.3 4 .8 6.4 3.1C14.4 4.8 16.3 3.7 18.4 4c3.3.4 5 3.6 3.5 6.9-2.3 4.7-9.9 9.3-9.9 9.3Z" />
  </svg>
);

export const MenuIcon = (props) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const CloseIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...base} {...props}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const ChevronRight = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...props}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export const ChevronDown = (props) => (
  <svg viewBox="0 0 24 24" width="16" height="16" {...base} {...props}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export const StarIcon = ({ filled, ...props }) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2" {...props}>
    <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8L12 3.5Z" />
  </svg>
);

export const TruckIcon = (props) => (
  <svg viewBox="0 0 24 24" width="26" height="26" {...base} {...props}>
    <path d="M2 7h11v9H2z" />
    <path d="M13 10h4l3 3v3h-7z" />
    <circle cx="7" cy="18.5" r="1.6" />
    <circle cx="17.5" cy="18.5" r="1.6" />
  </svg>
);

export const ShieldIcon = (props) => (
  <svg viewBox="0 0 24 24" width="26" height="26" {...base} {...props}>
    <path d="M12 3l7 3v5.5c0 4.6-3 8.2-7 9.5-4-1.3-7-4.9-7-9.5V6l7-3Z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

export const BadgeIcon = (props) => (
  <svg viewBox="0 0 24 24" width="26" height="26" {...base} {...props}>
    <circle cx="12" cy="9" r="5.2" />
    <path d="M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5" />
  </svg>
);

export const RefreshIcon = (props) => (
  <svg viewBox="0 0 24 24" width="26" height="26" {...base} {...props}>
    <path d="M4 10a8 8 0 0 1 14-4.9M20 14a8 8 0 0 1-14 4.9" />
    <path d="M18 3v4h-4M6 21v-4h4" />
  </svg>
);

export const PlusIcon = (props) => (
  <svg viewBox="0 0 24 24" width="16" height="16" {...base} {...props}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const PencilIcon = (props) => (
  <svg viewBox="0 0 24 24" width="16" height="16" {...base} {...props}>
    <path d="M4 20l4.5-1 9.1-9.1a2.1 2.1 0 0 0-3-3L5.5 16l-1.5 4Z" />
    <path d="M13.5 6.5l4 4" />
  </svg>
);

export const MinusIcon = (props) => (
  <svg viewBox="0 0 24 24" width="16" height="16" {...base} {...props}>
    <path d="M5 12h14" />
  </svg>
);

export const TrashIcon = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...props}>
    <path d="M4 7h16" />
    <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    <path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
  </svg>
);

export const CheckIcon = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...props}>
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

export const FilterIcon = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...props}>
    <path d="M4 6h16M7 12h10M10 18h4" />
  </svg>
);

export const ArrowLeft = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...props}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const InstagramIcon = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...props}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="0.5" fill="currentColor" stroke="none" />
  </svg>
);

export const TwitterIcon = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...props}>
    <path d="M20 5.5c-.7.4-1.5.6-2.2.8a3.6 3.6 0 0 0-6.2 3.3A10.2 10.2 0 0 1 4 5.9a3.6 3.6 0 0 0 1.1 4.8c-.6 0-1.2-.2-1.7-.4v.1c0 1.8 1.3 3.2 3 3.6-.5.1-1 .2-1.6.1.5 1.4 1.8 2.5 3.4 2.5A7.2 7.2 0 0 1 3 18.1a10.2 10.2 0 0 0 5.5 1.6c6.6 0 10.2-5.5 10.2-10.2v-.5c.7-.5 1.3-1.1 1.8-1.8-.6.3-1.3.5-2 .6.7-.4 1.2-1.1 1.5-2Z" />
  </svg>
);

export const FacebookIcon = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M14 8.5h-1.5c-.8 0-1.5.7-1.5 1.5v2h3v2h-3v6.7" />
  </svg>
);

export const MailIcon = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 6.5l9 6.5 9-6.5" />
  </svg>
);

export const PhoneIcon = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...props}>
    <path d="M5 4h3.5l1.3 4.4-2 1.6a12 12 0 0 0 5.7 5.7l1.6-2 4.4 1.3V18a2 2 0 0 1-2 2A15.5 15.5 0 0 1 3 5.5 2 2 0 0 1 5 4Z" />
  </svg>
);

export const LockIcon = (props) => (
  <svg viewBox="0 0 24 24" width="16" height="16" {...base} {...props}>
    <rect x="5" y="10" width="14" height="10" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
);
