import { motion } from 'framer-motion';
import {
  Database,
  EyeOff,
  FileWarning,
  HeartHandshake,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { EmergencyBanner } from '../components/EmergencyBanner';

const PRIVACY_POINTS = [
  {
    icon: Database,
    title: 'What we store',
    text: 'Your name, student number, campus, programme, concern description, the AI classification, the recommendation you received and any feedback you give. Nothing else is collected.',
  },
  {
    icon: EyeOff,
    title: 'Who can see it',
    text: 'Only you and authorised student-support staff. Staff review flagged and high-urgency requests so a person can follow up. Your data is never sold or used for advertising.',
  },
  {
    icon: ShieldCheck,
    title: 'How AI is used',
    text: 'AI is used for two narrow tasks: classifying your concern and drafting the referral text. Recommendations are always limited to registered university services — the AI cannot invent services or advice.',
  },
  {
    icon: FileWarning,
    title: 'Deterministic emergency check',
    text: 'Before any AI processing, a fixed keyword check scans for signs of danger or self-harm. If triggered, your request is flagged for human review and emergency contacts are shown immediately.',
  },
  {
    icon: Scale,
    title: 'Your rights (POPIA)',
    text: 'In line with the Protection of Personal Information Act, you may request access to, correction of, or deletion of your personal information by contacting the Student Affairs office.',
  },
  {
    icon: HeartHandshake,
    title: 'What this tool is not',
    text: 'CampusCare AI is not a medical diagnosis system, not a replacement for counselling, and not an emergency-response service. It exists only to route you to the right human support faster.',
  },
];

export function PrivacyEmergency() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        title="Privacy & emergency information"
        description="How CampusCare AI handles your information, what it can and cannot do, and who to contact in an emergency."
      />

      <section aria-label="Emergency contacts">
        <EmergencyBanner />
      </section>

      <section aria-labelledby="privacy-heading">
        <h2
          id="privacy-heading"
          className="mb-4 text-xl font-bold text-navy-900"
        >
          Your privacy, in plain language
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {PRIVACY_POINTS.map((point, index) => (
            <motion.article
              key={point.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: Math.min(index * 0.06, 0.36),
                ease: 'easeOut',
              }}
              className="card p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                <point.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-navy-900">
                {point.title}
              </h3>
              <p className="mt-1.5 text-sm leading-6 text-navy-600">
                {point.text}
              </p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="card p-6" aria-labelledby="when-to-heading">
        <h2 id="when-to-heading" className="text-xl font-bold text-navy-900">
          When to use CampusCare AI — and when not to
        </h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-emerald-800">
              Use CampusCare AI when…
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-navy-700">
              <li>You are not sure which university office can help you.</li>
              <li>You want contact details and next steps for a concern.</li>
              <li>Your situation is important but not life-threatening.</li>
              <li>You want to track your past requests in one place.</li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-red-800">
              Contact a person directly when…
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-navy-700">
              <li>You or someone else is in immediate danger.</li>
              <li>You are having thoughts of self-harm or suicide.</li>
              <li>You have experienced violence or assault.</li>
              <li>You need medical attention.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
