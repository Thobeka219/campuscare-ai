import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Accessibility,
  BookOpen,
  Briefcase,
  CircleHelp,
  ClipboardList,
  HeartPulse,
  Home,
  MonitorSmartphone,
  ShieldCheck,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { Category } from '../types';
import { CATEGORY_META } from '../lib/constants';

const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  ACADEMIC: BookOpen,
  FINANCIAL: Wallet,
  MENTAL_WELLNESS: HeartPulse,
  DISABILITY: Accessibility,
  ACCOMMODATION: Home,
  FOOD_INSECURITY: UtensilsCrossed,
  CAREER_WIL: Briefcase,
  REGISTRATION: ClipboardList,
  TECH_LMS: MonitorSmartphone,
  SAFETY_HARASSMENT: ShieldCheck,
  OTHER: CircleHelp,
};

interface SupportCategoryCardProps {
  category: Category;
  to?: string;
}

export function SupportCategoryCard({
  category,
  to = `/services?category=${category}`,
}: SupportCategoryCardProps) {
  const meta = CATEGORY_META[category];
  const Icon = CATEGORY_ICONS[category];

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <Link
        to={to}
        className="card group flex h-full flex-col gap-3 p-5 transition-shadow hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-700 group-hover:text-white">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-navy-900">{meta.label}</h3>
          <p className="mt-1 text-sm leading-5 text-navy-600">
            {meta.description}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
