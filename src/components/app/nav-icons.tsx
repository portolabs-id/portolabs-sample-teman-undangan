/**
 * The menu's own icon set: one line weight, rounded joins, and a soft coral
 * tint behind the main shape, drawn on a 24-unit grid.
 */
export type NavIcon = (props: { size: number }) => React.JSX.Element;

function Icon({ size, children }: { size: number; children: React.ReactNode }) {
  return (
    <svg
      className="nav-ico"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** A home with a heart inside. */
export const HomeIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <path className="nav-ico__tint" d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" />
    <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" />
    <path d="M12 16.8c-1.9-1.3-3-2.3-3-3.6a1.7 1.7 0 0 1 3-1 1.7 1.7 0 0 1 3 1c0 1.3-1.1 2.3-3 3.6z" />
  </Icon>
);

/** An envelope sealed with a heart. */
export const InviteIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <rect className="nav-ico__tint" x="3" y="5.5" width="18" height="13" rx="2" />
    <rect x="3" y="5.5" width="18" height="13" rx="2" />
    <path d="m3.6 7 8.4 5.6L20.4 7" />
    <path
      className="nav-ico__solid"
      d="M12 17c-1.1-.8-1.8-1.4-1.8-2.1a1 1 0 0 1 1.8-.6 1 1 0 0 1 1.8.6c0 .7-.7 1.3-1.8 2.1z"
    />
  </Icon>
);

/** A couple of guests. */
export const GuestsIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <circle className="nav-ico__tint" cx="9" cy="8.5" r="3.2" />
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3 19.5c0-3 2.6-5 6-5s6 2 6 5" />
    <path d="M15.8 5.6a3.2 3.2 0 0 1 0 5.8" />
    <path d="M17.5 14.9c2.1.6 3.5 2.3 3.5 4.6" />
  </Icon>
);

/** A clipboard with a ticked task. */
export const PlanIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <rect className="nav-ico__tint" x="5" y="5.5" width="14" height="15" rx="2" />
    <path d="M8.5 5.5H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-11a2 2 0 0 0-2-2h-1.5" />
    <rect x="8.5" y="3.5" width="7" height="4" rx="1.3" />
    <path d="m8.8 14 2.2 2.2 4.4-4.7" />
  </Icon>
);

/** A wallet with a note peeking out. */
export const MoneyIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <rect className="nav-ico__tint" x="3" y="7.5" width="18" height="12.5" rx="2.2" />
    <path d="M6.5 7.5 15.2 4l1.3 3.5" />
    <rect x="3" y="7.5" width="18" height="12.5" rx="2.2" />
    <path d="M21 11.8h-4.2a2 2 0 0 0 0 4H21" />
    <circle className="nav-ico__solid" cx="17" cy="13.8" r=".7" />
  </Icon>
);

/** A shopfront under a scalloped awning. */
export const VendorIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <path className="nav-ico__tint" d="M4.5 4.5h15l1.5 5H3z" />
    <path d="M3 9.5l1.5-5h15l1.5 5" />
    <path d="M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
    <path d="M5 13v6.5h14V13" />
    <path d="M10 19.5v-3.7h4v3.7" />
  </Icon>
);

/** A pair of music notes. */
export const ExtrasIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <circle className="nav-ico__tint" cx="6.8" cy="17.3" r="2.4" />
    <circle className="nav-ico__tint" cx="16.3" cy="15.3" r="2.4" />
    <path d="M9.2 17.3V6.3l9.5-2.1v11.1" />
    <path d="m9.2 10.2 9.5-2.1" />
    <circle cx="6.8" cy="17.3" r="2.4" />
    <circle cx="16.3" cy="15.3" r="2.4" />
  </Icon>
);

/** A wrapped gift. */
export const PackageIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <rect className="nav-ico__tint" x="4.5" y="11" width="15" height="9.5" rx="1.5" />
    <rect x="4.5" y="11" width="15" height="9.5" rx="1.5" />
    <rect x="3.5" y="7.5" width="17" height="3.5" rx="1" />
    <path d="M12 7.5v13" />
    <path d="M12 7.5c-1.2-2.7-2.7-3.9-4-3.4-1.4.5-1.2 2.6.4 3.1 1 .3 2.3.3 3.6.3z" />
    <path d="M12 7.5c1.2-2.7 2.7-3.9 4-3.4 1.4.5 1.2 2.6-.4 3.1-1 .3-2.3.3-3.6.3z" />
  </Icon>
);

/** Three dots in a pill, for "Lainnya". */
export const MoreIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <rect className="nav-ico__tint" x="3" y="8" width="18" height="8" rx="4" />
    <rect x="3" y="8" width="18" height="8" rx="4" />
    <circle className="nav-ico__solid" cx="8" cy="12" r=".9" />
    <circle className="nav-ico__solid" cx="12" cy="12" r=".9" />
    <circle className="nav-ico__solid" cx="16" cy="12" r=".9" />
  </Icon>
);

/** A calendar with the day marked by a heart. */
export const CalendarIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <rect className="nav-ico__tint" x="3.5" y="5" width="17" height="15.5" rx="2" />
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" />
    <path
      className="nav-ico__solid"
      d="M12 17.3c-1.6-1.1-2.5-1.9-2.5-2.9a1.4 1.4 0 0 1 2.5-.8 1.4 1.4 0 0 1 2.5.8c0 1-.9 1.8-2.5 2.9z"
    />
  </Icon>
);

/** A timeline: three moments down a line. */
export const RundownIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <rect className="nav-ico__tint" x="9.5" y="4.7" width="11" height="4.6" rx="1.4" />
    <path d="M5.5 4v16" />
    <circle className="nav-ico__solid" cx="5.5" cy="7" r="1.5" />
    <circle className="nav-ico__solid" cx="5.5" cy="12.5" r="1.5" />
    <circle className="nav-ico__solid" cx="5.5" cy="18" r="1.5" />
    <rect x="9.5" y="4.7" width="11" height="4.6" rx="1.4" />
    <path d="M9.5 12.5h8.5M9.5 18h6" />
  </Icon>
);

/** A stack of coins. */
export const SavingsIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <ellipse className="nav-ico__tint" cx="12" cy="7" rx="7" ry="3" />
    <ellipse cx="12" cy="7" rx="7" ry="3" />
    <path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7" />
    <path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" />
  </Icon>
);

/** A magnifying glass with a tick. */
export const SurveyIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <circle className="nav-ico__tint" cx="10.5" cy="10.5" r="6.5" />
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.3 15.3 5.2 5.2" />
    <path d="m7.8 10.7 1.9 1.9 3.4-3.6" />
  </Icon>
);

/** A sheet of paper with a folded corner. */
export const DocumentIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <path className="nav-ico__tint" d="M7 3.5h7l4.5 4.5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z" />
    <path d="M7 3.5h7l4.5 4.5V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z" />
    <path d="M14 3.5V8h4.5M8.5 12.5h7M8.5 16.5h4.5" />
  </Icon>
);

/** A board of pinned pictures. */
export const MoodboardIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <rect className="nav-ico__tint" x="3.5" y="4" width="8" height="9.5" rx="1.5" />
    <rect className="nav-ico__tint" x="13.5" y="11.5" width="7" height="8.5" rx="1.5" />
    <rect x="3.5" y="4" width="8" height="9.5" rx="1.5" />
    <rect x="13.5" y="4" width="7" height="5.5" rx="1.5" />
    <rect x="13.5" y="11.5" width="7" height="8.5" rx="1.5" />
    <rect x="3.5" y="15.5" width="8" height="4.5" rx="1.5" />
  </Icon>
);

/** Three sliders, for the settings. */
export const SettingsIcon: NavIcon = ({ size }) => (
  <Icon size={size}>
    <circle className="nav-ico__tint" cx="15" cy="6.5" r="2.2" />
    <circle className="nav-ico__tint" cx="9" cy="12" r="2.2" />
    <circle className="nav-ico__tint" cx="15.5" cy="17.5" r="2.2" />
    <path d="M4 6.5h8.8M17.2 6.5H20M4 12h2.8M11.2 12H20M4 17.5h9.3M17.7 17.5H20" />
    <circle cx="15" cy="6.5" r="2.2" />
    <circle cx="9" cy="12" r="2.2" />
    <circle cx="15.5" cy="17.5" r="2.2" />
  </Icon>
);
