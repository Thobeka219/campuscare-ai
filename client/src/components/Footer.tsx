import { Link } from 'react-router-dom';
import { HeartHandshake } from 'lucide-react';
import { EMERGENCY_CONTACTS } from '../lib/constants';

export function Footer() {
  return (
    <footer className="mt-16 bg-navy-900 text-navy-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600">
                <HeartHandshake
                  className="h-4 w-4 text-white"
                  aria-hidden="true"
                />
              </span>
              <span className="text-sm font-bold text-white">
                CampusCare AI
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-6">
              A student wellness and support agent that connects you with the
              right university service. It does not provide medical diagnosis,
              counselling or emergency response.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="text-sm font-semibold text-white">Quick links</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to="/find-support"
                  className="hover:text-white hover:underline"
                >
                  Find support
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white hover:underline">
                  Support services directory
                </Link>
              </li>
              <li>
                <Link to="/history" className="hover:text-white hover:underline">
                  My requests
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-emergency"
                  className="hover:text-white hover:underline"
                >
                  Privacy &amp; emergency information
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-semibold text-white">
              Emergency contacts
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {EMERGENCY_CONTACTS.map((contact) => (
                <li key={contact.name}>
                  <span className="font-medium text-white">{contact.name}:</span>{' '}
                  {contact.detail}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-navy-800 pt-6 text-xs leading-5 text-navy-400">
          <p>
            CampusCare AI is a university student project. Recommendations are
            AI-assisted routing guidance only and are always limited to
            registered university support services. If you are in danger or
            distress, contact the emergency numbers above immediately.
          </p>
          <p className="mt-2">
            © {new Date().getFullYear()} CampusCare AI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
