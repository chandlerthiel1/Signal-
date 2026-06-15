import { NavLink, Outlet } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/", label: "home", icon: HomeIcon },
  { to: "/coaching", label: "coaching", icon: CoachingIcon },
  { to: "/body", label: "your body", icon: BodyIcon },
];

function HomeIcon({ active }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? "#C9B99A" : "rgba(240,236,228,0.4)"} strokeWidth="1.5">
      <path d="M3 11.5 12 4l9 7.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 10v9a1 1 0 001 1h12a1 1 0 001-1v-9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CoachingIcon({ active }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? "#C9B99A" : "rgba(240,236,228,0.4)"} strokeWidth="1.5">
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function BodyIcon({ active }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? "#C9B99A" : "rgba(240,236,228,0.4)"} strokeWidth="1.5">
      <circle cx="12" cy="5" r="2.5" />
      <path d="M12 8v6m0 0-4 7m4-7 4 7m-4-10-3-2m3 2 3-2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Layout() {
  return (
    <div className="min-h-screen bg-bg text-text flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 border-r border-border px-6 py-8 shrink-0">
        <div className="font-serif text-2xl lowercase mb-12">signal</div>
        <nav className="flex flex-col gap-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-light lowercase transition-colors ${
                  isActive
                    ? "bg-sand-glow text-sand"
                    : "text-text-secondary hover:text-text"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon active={isActive} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 min-h-screen pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-bg/95 backdrop-blur-sm flex justify-around py-3 z-50">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className="flex flex-col items-center gap-1 px-4"
          >
            {({ isActive }) => (
              <>
                <Icon active={isActive} />
                <span
                  className={`text-[10px] font-light lowercase ${
                    isActive ? "text-sand" : "text-text-muted"
                  }`}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
