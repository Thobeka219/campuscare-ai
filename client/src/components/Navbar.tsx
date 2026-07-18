import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { HeartHandshake, LogOut, Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../hooks/useAuth';

interface NavItem {
  to: string;
  label: string;
  end: boolean;
}

const PUBLIC_LINKS: NavItem[] = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'Services', end: false },
  { to: '/privacy-emergency', label: 'Privacy & Emergency', end: false },
];

const STUDENT_LINKS: NavItem[] = [
  { to: '/find-support', label: 'Find Support', end: false },
  { to: '/history', label: 'My Requests', end: false },
];

const ADMIN_LINK: NavItem = { to: '/admin', label: 'Admin', end: false };

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Find Support / My Requests are student workflows — hidden from
  // administrators (and enforced by backend role checks regardless).
  const links: NavItem[] = [
    PUBLIC_LINKS[0],
    ...(user?.role === 'STUDENT' ? STUDENT_LINKS : []),
    ...PUBLIC_LINKS.slice(1),
  ];

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
      isActive
        ? 'bg-navy-800 text-white'
        : 'text-navy-100 hover:bg-navy-800/60 hover:text-white',
    );

  const mobileLinkClasses = ({ isActive }: { isActive: boolean }) =>
    cn(
      'block rounded-lg px-3 py-2.5 text-sm font-medium',
      isActive
        ? 'bg-navy-800 text-white'
        : 'text-navy-100 hover:bg-navy-800/60 hover:text-white',
    );

  return (
    <header className="sticky top-0 z-40 bg-navy-900 shadow-md">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600">
            <HeartHandshake className="h-5 w-5 text-white" aria-hidden="true" />
          </span>
          <span className="text-base font-bold tracking-tight text-white">
            CampusCare <span className="text-emerald-400">AI</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={linkClasses}
            >
              {link.label}
            </NavLink>
          ))}

          {user?.role === 'ADMIN' && (
            <>
              <span className="mx-2 h-5 w-px bg-navy-700" aria-hidden="true" />
              <NavLink
                to={ADMIN_LINK.to}
                end={ADMIN_LINK.end}
                className={linkClasses}
              >
                {ADMIN_LINK.label}
              </NavLink>
            </>
          )}

          <span className="mx-2 h-5 w-px bg-navy-700" aria-hidden="true" />

          {user ? (
            <div className="flex items-center gap-2">
              <span
                className="max-w-40 truncate text-sm text-navy-200"
                title={user.name}
              >
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-navy-100 transition-colors hover:bg-navy-800/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <NavLink to="/login" end={false} className={linkClasses}>
                Login
              </NavLink>
              <NavLink
                to="/register"
                end={false}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
                    isActive
                      ? 'bg-emerald-700 text-white'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700',
                  )
                }
              >
                Register
              </NavLink>
            </div>
          )}
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-navy-100 hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 lg:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden border-t border-navy-800 bg-navy-900 lg:hidden"
          >
            <div className="space-y-1 px-4 py-3">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={mobileLinkClasses}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </NavLink>
              ))}

              {user?.role === 'ADMIN' && (
                <NavLink
                  to={ADMIN_LINK.to}
                  end={ADMIN_LINK.end}
                  className={({ isActive }) =>
                    cn(
                      mobileLinkClasses({ isActive }),
                      'mt-2 border-t border-navy-800 pt-3.5',
                    )
                  }
                  onClick={() => setMobileOpen(false)}
                >
                  {ADMIN_LINK.label}
                </NavLink>
              )}

              <div className="mt-2 border-t border-navy-800 pt-3.5">
                {user ? (
                  <div className="space-y-1">
                    <p className="px-3 text-xs text-navy-400">
                      Signed in as{' '}
                      <span className="font-semibold text-navy-200">
                        {user.name}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-1.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-navy-100 hover:bg-navy-800/60 hover:text-white"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <NavLink
                      to="/login"
                      end={false}
                      className={mobileLinkClasses}
                      onClick={() => setMobileOpen(false)}
                    >
                      Login
                    </NavLink>
                    <NavLink
                      to="/register"
                      end={false}
                      className={mobileLinkClasses}
                      onClick={() => setMobileOpen(false)}
                    >
                      Register
                    </NavLink>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
