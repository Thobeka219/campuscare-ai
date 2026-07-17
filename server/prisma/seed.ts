/**
 * CampusCare AI — seed script.
 *
 * ALL DATA BELOW IS FICTIONAL DEMONSTRATION DATA.
 * Names, email addresses, phone numbers and URLs are invented for a
 * university student project and do not belong to any real institution.
 * Email/URL domains use the reserved `.example` TLD and phone numbers
 * use non-dialable placeholder ranges.
 */
import { PrismaClient, Category } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/**
 * Demo credentials — FICTIONAL, for local development only.
 * Documented in the README; change or delete these accounts before any
 * real deployment.
 */
const DEMO_STUDENT_PASSWORD = 'DemoStudent1';
const DEMO_ADMIN_PASSWORD = 'DemoAdmin1';

const DEMO_LABEL =
  ' [Fictional demonstration service — not a real university contact.]';

interface SeedService {
  name: string;
  category: Category;
  description: string;
  contactEmail: string;
  phone: string;
  location: string;
  url?: string;
  hours: string;
}

const services: SeedService[] = [
  {
    name: 'Centre for Academic Excellence',
    category: 'ACADEMIC',
    description:
      'One-on-one tutoring, supplemental instruction and study-skills workshops for all undergraduate modules.',
    contactEmail: 'academic.support@campuscare-demo.example',
    phone: '010 000 0101',
    location: 'Library Building, Level 2, Main Campus',
    url: 'https://campuscare-demo.example/academic-excellence',
    hours: 'Mon–Fri 08:00–16:30',
  },
  {
    name: 'Writing & Language Centre',
    category: 'ACADEMIC',
    description:
      'Support with academic writing, referencing, assignment structure and English language development.',
    contactEmail: 'writing.centre@campuscare-demo.example',
    phone: '010 000 0102',
    location: 'Humanities Block C, Room 114, Main Campus',
    hours: 'Mon–Fri 09:00–16:00',
  },
  {
    name: 'Financial Aid & Bursaries Office',
    category: 'FINANCIAL',
    description:
      'Student funding administration, bursary applications, fee payment plans and emergency financial assistance.',
    contactEmail: 'financial.aid@campuscare-demo.example',
    phone: '010 000 0201',
    location: 'Administration Building, Ground Floor, Main Campus',
    url: 'https://campuscare-demo.example/financial-aid',
    hours: 'Mon–Fri 08:00–15:30',
  },
  {
    name: 'Student Hardship Fund',
    category: 'FINANCIAL',
    description:
      'Short-term emergency funding for registered students facing unexpected financial crises.',
    contactEmail: 'hardship.fund@campuscare-demo.example',
    phone: '010 000 0202',
    location: 'Student Affairs Office, City Campus',
    hours: 'Mon–Thu 09:00–15:00',
  },
  {
    name: 'Student Counselling & Wellness Centre',
    category: 'MENTAL_WELLNESS',
    description:
      'Free, confidential counselling with registered psychologists, group therapy and wellness programmes.',
    contactEmail: 'counselling@campuscare-demo.example',
    phone: '010 000 0301',
    location: 'Student Centre, Level 1, Main Campus',
    url: 'https://campuscare-demo.example/counselling',
    hours: 'Mon–Fri 08:00–16:30 (24/7 crisis line)',
  },
  {
    name: '24-Hour Student Crisis Line',
    category: 'MENTAL_WELLNESS',
    description:
      'Round-the-clock telephonic support for students in emotional distress.',
    contactEmail: 'crisis.line@campuscare-demo.example',
    phone: '010 000 0302',
    location: 'Telephonic — all campuses',
    hours: '24 hours, 7 days a week',
  },
  {
    name: 'Disability Rights Unit',
    category: 'DISABILITY',
    description:
      'Assessment concessions, assistive technology, accessible study material and campus accessibility support.',
    contactEmail: 'disability.unit@campuscare-demo.example',
    phone: '010 000 0401',
    location: 'Student Centre, Ground Floor, Main Campus',
    url: 'https://campuscare-demo.example/disability-unit',
    hours: 'Mon–Fri 08:00–16:00',
  },
  {
    name: 'Student Housing & Residence Life',
    category: 'ACCOMMODATION',
    description:
      'Residence applications, placements, room disputes and accredited private accommodation listings.',
    contactEmail: 'housing@campuscare-demo.example',
    phone: '010 000 0501',
    location: 'Residence Administration Building, Main Campus',
    url: 'https://campuscare-demo.example/housing',
    hours: 'Mon–Fri 08:00–16:00',
  },
  {
    name: 'Off-Campus Accommodation Office',
    category: 'ACCOMMODATION',
    description:
      'Verified off-campus housing lists, lease advice and landlord dispute mediation for students.',
    contactEmail: 'offcampus.housing@campuscare-demo.example',
    phone: '010 000 0502',
    location: 'Student Affairs Office, City Campus',
    hours: 'Mon–Fri 09:00–15:30',
  },
  {
    name: 'Student Nutrition Programme',
    category: 'FOOD_INSECURITY',
    description:
      'Daily meal vouchers, food parcels and dignified access to nutrition support for students in need.',
    contactEmail: 'nutrition@campuscare-demo.example',
    phone: '010 000 0601',
    location: 'Student Centre, Level 2, Main Campus',
    hours: 'Mon–Fri 08:30–15:00',
  },
  {
    name: 'Careers & Employability Centre',
    category: 'CAREER_WIL',
    description:
      'CV reviews, interview coaching, graduate recruitment programmes and career fairs.',
    contactEmail: 'careers@campuscare-demo.example',
    phone: '010 000 0701',
    location: 'Commerce Building, Level 3, Main Campus',
    url: 'https://campuscare-demo.example/careers',
    hours: 'Mon–Fri 08:00–16:30',
  },
  {
    name: 'Work-Integrated Learning Office',
    category: 'CAREER_WIL',
    description:
      'Placements for compulsory workplace learning, internship agreements and employer liaison.',
    contactEmail: 'wil.office@campuscare-demo.example',
    phone: '010 000 0702',
    location: 'Engineering Building, Room 210, Main Campus',
    hours: 'Mon–Fri 08:30–16:00',
  },
  {
    name: 'Registration & Enrolment Services',
    category: 'REGISTRATION',
    description:
      'Registration queries, module additions and cancellations, timetable clashes and registration blocks.',
    contactEmail: 'registration@campuscare-demo.example',
    phone: '010 000 0801',
    location: 'Administration Building, Level 1, Main Campus',
    url: 'https://campuscare-demo.example/registration',
    hours: 'Mon–Fri 08:00–16:00',
  },
  {
    name: 'ICT Student Service Desk',
    category: 'TECH_LMS',
    description:
      'Password resets, student email, Wi-Fi access, device support and computer lab assistance.',
    contactEmail: 'ict.helpdesk@campuscare-demo.example',
    phone: '010 000 0901',
    location: 'ICT Building, Ground Floor, Main Campus',
    url: 'https://campuscare-demo.example/ict-help',
    hours: 'Mon–Fri 07:30–18:00',
  },
  {
    name: 'Learning Management System Helpdesk',
    category: 'TECH_LMS',
    description:
      'Support with the online learning platform: access, submissions, online assessments and course content.',
    contactEmail: 'lms.helpdesk@campuscare-demo.example',
    phone: '010 000 0902',
    location: 'Online and Library Building, Level 3',
    hours: 'Mon–Fri 08:00–20:00, Sat 09:00–13:00',
  },
  {
    name: 'Campus Protection Services',
    category: 'SAFETY_HARASSMENT',
    description:
      '24-hour campus security, incident reporting, safe-walk escorts and emergency response.',
    contactEmail: 'protection@campuscare-demo.example',
    phone: '010 000 1001',
    location: 'Security Hub, Main Gate, all campuses',
    hours: '24 hours, 7 days a week',
  },
  {
    name: 'Gender Equity & Anti-Harassment Office',
    category: 'SAFETY_HARASSMENT',
    description:
      'Confidential reporting and support for harassment, discrimination and gender-based violence.',
    contactEmail: 'gender.equity@campuscare-demo.example',
    phone: '010 000 1002',
    location: 'Student Centre, Level 3, Main Campus',
    url: 'https://campuscare-demo.example/gender-equity',
    hours: 'Mon–Fri 08:00–16:30 (after-hours via crisis line)',
  },
  {
    name: 'Student Affairs General Helpdesk',
    category: 'OTHER',
    description:
      'First point of contact for any student query — connects students with the right office.',
    contactEmail: 'student.affairs@campuscare-demo.example',
    phone: '010 000 1101',
    location: 'Student Centre, Ground Floor, Main Campus',
    hours: 'Mon–Fri 08:00–16:30',
  },
];

async function main() {
  console.log('Seeding CampusCare AI database (demonstration data)…');

  // GUARD: this seed DELETES ALL DATA and is only meant for a fresh
  // development database. A populated database must never be wiped by
  // accident — use the non-destructive scripts instead.
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0 && process.env.ALLOW_DESTRUCTIVE_SEED !== 'true') {
    console.error(
      [
        `Refusing to seed: the database already contains ${existingUsers} user(s),`,
        'and this script DELETES ALL existing data first.',
        '',
        'Non-destructive alternative:',
        '  npm run db:seed-demo-accounts   (upserts the demo student + admin only)',
        '',
        'To force a full wipe-and-reseed of a development database, run with:',
        '  ALLOW_DESTRUCTIVE_SEED=true',
      ].join('\n'),
    );
    process.exit(1);
  }

  // Clear existing data in FK-safe order.
  await prisma.feedback.deleteMany();
  await prisma.recommendationService.deleteMany();
  await prisma.recommendation.deleteMany();
  await prisma.supportRequest.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.supportService.deleteMany();
  await prisma.user.deleteMany();

  await prisma.supportService.createMany({
    data: services.map((s) => ({
      ...s,
      description: s.description + DEMO_LABEL,
    })),
  });

  await prisma.user.create({
    data: {
      studentNumber: '0000000',
      name: 'Demo Administrator',
      email: 'admin@campuscare-demo.example',
      passwordHash: await bcrypt.hash(DEMO_ADMIN_PASSWORD, 10),
      campus: 'Main Campus',
      programme: 'Staff',
      role: 'ADMIN',
    },
  });

  await prisma.user.create({
    data: {
      studentNumber: '2200000',
      name: 'Demo Student',
      email: 'student@campuscare-demo.example',
      passwordHash: await bcrypt.hash(DEMO_STUDENT_PASSWORD, 10),
      campus: 'Main Campus',
      programme: 'BSc Computer Science',
      role: 'STUDENT',
    },
  });

  await prisma.auditLog.create({
    data: {
      action: 'DATABASE_SEEDED',
      entity: 'SupportService',
      detail: { count: services.length, note: 'Fictional demonstration data' },
    },
  });

  console.log(`Seeded ${services.length} demonstration support services.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
