import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MessageSquareText, Route, ShieldCheck } from 'lucide-react';
import { CATEGORIES } from '../lib/constants';
import { SupportCategoryCard } from '../components/SupportCategoryCard';

const HOW_IT_WORKS = [
  {
    icon: MessageSquareText,
    title: 'Describe your concern',
    text: 'Tell us what you are dealing with in your own words — academic, financial, wellness or anything else.',
  },
  {
    icon: Route,
    title: 'We find the right service',
    text: 'CampusCare AI classifies your concern and matches it against real university support services.',
  },
  {
    icon: ShieldCheck,
    title: 'Get clear next steps',
    text: 'You receive a referral with contact details and practical steps. Urgent cases are flagged for human follow-up.',
  },
];

export function Landing() {
  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          <p className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
            Student Wellness &amp; Support Agent
          </p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl lg:text-5xl">
            The right support service,
            <span className="text-emerald-700"> without the run-around.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-navy-600">
            Universities have dozens of support offices — but finding the right
            one is hard when you are stressed. Describe your concern once and
            CampusCare AI routes you to the correct service with clear next
            steps.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/find-support" className="btn-primary">
              Find support now
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/services" className="btn-secondary">
              Browse all services
            </Link>
          </div>
          <p className="mt-6 text-xs leading-5 text-navy-500">
            CampusCare AI is a routing tool. It does not provide medical
            diagnosis, counselling or emergency response. In an emergency, call
            Campus Protection on 0800 111 222 or dial 10111.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' }}
          className="card bg-navy-900 p-8 text-white"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
            How it works
          </h2>
          <ol className="mt-6 space-y-6">
            {HOW_IT_WORKS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-800">
                  <step.icon
                    className="h-5 w-5 text-emerald-400"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-navy-200">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </motion.div>
      </section>

      <section aria-labelledby="categories-heading">
        <div className="mb-6 max-w-2xl">
          <h2
            id="categories-heading"
            className="text-2xl font-bold tracking-tight text-navy-900"
          >
            What can we help with?
          </h2>
          <p className="mt-2 text-sm leading-6 text-navy-600 sm:text-base">
            CampusCare AI covers every major area of student support. Choose a
            category to see its services, or just describe your concern and let
            the system route it.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {CATEGORIES.map((category) => (
            <SupportCategoryCard key={category} category={category} />
          ))}
        </div>
      </section>

      <section className="card flex flex-col items-start gap-4 bg-emerald-700 p-8 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold">Not sure where to start?</h2>
          <p className="mt-1 text-sm leading-6 text-emerald-50">
            Describe your concern in plain language — we will handle the rest.
          </p>
        </div>
        <Link
          to="/find-support"
          className="btn bg-white text-emerald-800 hover:bg-emerald-50 focus-visible:ring-white"
        >
          Get started
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
