import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

const ROUTE_TITLES: [RegExp, string][] = [
  [/^\/$/, 'Home'],
  [/^\/find-support/, 'Find Support'],
  [/^\/recommendation\//, 'Your Recommendation'],
  [/^\/services/, 'Support Services'],
  [/^\/history/, 'My Requests'],
  [/^\/privacy-emergency/, 'Privacy & Emergency'],
  [/^\/login/, 'Sign In'],
  [/^\/register/, 'Create Account'],
  [/^\/admin\/services/, 'Service Management'],
  [/^\/admin/, 'Admin Dashboard'],
];

export function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    const match = ROUTE_TITLES.find(([pattern]) => pattern.test(pathname));
    document.title = match
      ? `${match[1]} · CampusCare AI`
      : 'CampusCare AI — Student Wellness & Support';
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-emerald-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <Navbar />
      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      >
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  );
}
