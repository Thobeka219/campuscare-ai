import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { HeartHandshake, Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';

const STUDENT_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/find-support', label: 'Find Support', end: false },
  { to: '/services', label: 'Services', end: false },
  { to: '/history', label: 'My Requests', end: false },
  { to: '/privacy-emergency', label: 'Privacy & Emergency', end: false },
];

const ADMIN_LINK = { to: '/admin', label: 'Admin', end: false };

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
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
          {STUDENT_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={linkClasses}
            >
              {link.label}
            </NavLink>
          ))}
          <span
            className="mx-2 h-5 w-px bg-navy-700"
            aria-hidden="true"
          />
          <NavLink to={ADMIN_LINK.to} end={ADMIN_LINK.end} className={linkClasses}>
            {ADMIN_LINK.label}
          </NavLink>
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
              {[...STUDENT_LINKS, ADMIN_LINK].map((link, index) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-lg px-3 py-2.5 text-sm font-medium',
                      index === STUDENT_LINKS.length &&
                        'mt-2 border-t border-navy-800 pt-3.5',
                      isActive
                        ? 'bg-navy-800 text-white'
                        : 'text-navy-100 hover:bg-navy-800/60 hover:text-white',
                    )
                  }
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
