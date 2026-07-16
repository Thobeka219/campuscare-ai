import type {
  ConcernRequest,
  Recommendation,
  SupportService,
} from '../types';

export const INITIAL_SERVICES: SupportService[] = [
  {
    id: 'svc-001',
    name: 'Centre for Academic Excellence',
    category: 'ACADEMIC',
    description:
      'One-on-one tutoring, supplemental instruction and study-skills workshops for all undergraduate modules.',
    contactEmail: 'academicsupport@university.ac.za',
    phone: '011 555 0101',
    location: 'Library Building, Level 2, Main Campus',
    url: 'https://university.ac.za/academic-excellence',
    hours: 'Mon–Fri 08:00–16:30',
    isActive: true,
  },
  {
    id: 'svc-002',
    name: 'Writing & Language Centre',
    category: 'ACADEMIC',
    description:
      'Support with academic writing, referencing, assignment structure and English language development.',
    contactEmail: 'writingcentre@university.ac.za',
    phone: '011 555 0102',
    location: 'Humanities Block C, Room 114, Main Campus',
    hours: 'Mon–Fri 09:00–16:00',
    isActive: true,
  },
  {
    id: 'svc-003',
    name: 'Financial Aid & Bursaries Office',
    category: 'FINANCIAL',
    description:
      'NSFAS administration, bursary applications, fee payment plans and emergency financial assistance.',
    contactEmail: 'finaid@university.ac.za',
    phone: '011 555 0201',
    location: 'Administration Building, Ground Floor, Main Campus',
    url: 'https://university.ac.za/financial-aid',
    hours: 'Mon–Fri 08:00–15:30',
    isActive: true,
  },
  {
    id: 'svc-004',
    name: 'Student Hardship Fund',
    category: 'FINANCIAL',
    description:
      'Short-term emergency funding for registered students facing unexpected financial crises.',
    contactEmail: 'hardshipfund@university.ac.za',
    phone: '011 555 0202',
    location: 'Student Affairs Office, City Campus',
    hours: 'Mon–Thu 09:00–15:00',
    isActive: true,
  },
  {
    id: 'svc-005',
    name: 'Student Counselling & Wellness Centre',
    category: 'MENTAL_WELLNESS',
    description:
      'Free, confidential counselling with registered psychologists, group therapy and wellness programmes.',
    contactEmail: 'counselling@university.ac.za',
    phone: '011 555 0301',
    location: 'Student Centre, Level 1, Main Campus',
    url: 'https://university.ac.za/counselling',
    hours: 'Mon–Fri 08:00–16:30 (24/7 crisis line)',
    isActive: true,
  },
  {
    id: 'svc-006',
    name: '24-Hour Student Crisis Line',
    category: 'MENTAL_WELLNESS',
    description:
      'Round-the-clock telephonic support for students in emotional distress, run with SADAG.',
    contactEmail: 'crisis@university.ac.za',
    phone: '0800 567 567',
    location: 'Telephonic — all campuses',
    hours: '24 hours, 7 days a week',
    isActive: true,
  },
  {
    id: 'svc-007',
    name: 'Disability Rights Unit',
    category: 'DISABILITY',
    description:
      'Assessment concessions, assistive technology, accessible study material and campus accessibility support.',
    contactEmail: 'disabilityunit@university.ac.za',
    phone: '011 555 0401',
    location: 'Student Centre, Ground Floor, Main Campus',
    url: 'https://university.ac.za/disability-unit',
    hours: 'Mon–Fri 08:00–16:00',
    isActive: true,
  },
  {
    id: 'svc-008',
    name: 'Accessible Learning Technology Lab',
    category: 'DISABILITY',
    description:
      'Screen readers, dictation software, format conversion and training for students with disabilities.',
    contactEmail: 'altlab@university.ac.za',
    phone: '011 555 0402',
    location: 'Library Building, Level 1, Main Campus',
    hours: 'Mon–Fri 09:00–17:00',
    isActive: true,
  },
  {
    id: 'svc-009',
    name: 'Student Housing & Residence Life',
    category: 'ACCOMMODATION',
    description:
      'Residence applications, placements, room disputes and accredited private accommodation listings.',
    contactEmail: 'housing@university.ac.za',
    phone: '011 555 0501',
    location: 'Residence Administration Building, Main Campus',
    url: 'https://university.ac.za/housing',
    hours: 'Mon–Fri 08:00–16:00',
    isActive: true,
  },
  {
    id: 'svc-010',
    name: 'Off-Campus Accommodation Office',
    category: 'ACCOMMODATION',
    description:
      'Verified off-campus housing lists, lease advice and landlord dispute mediation for students.',
    contactEmail: 'offcampus@university.ac.za',
    phone: '011 555 0502',
    location: 'Student Affairs Office, City Campus',
    hours: 'Mon–Fri 09:00–15:30',
    isActive: true,
  },
  {
    id: 'svc-011',
    name: 'Student Nutrition Programme',
    category: 'FOOD_INSECURITY',
    description:
      'Daily meal vouchers, food parcels and dignified access to nutrition support for students in need.',
    contactEmail: 'nutrition@university.ac.za',
    phone: '011 555 0601',
    location: 'Student Centre, Level 2, Main Campus',
    hours: 'Mon–Fri 08:30–15:00',
    isActive: true,
  },
  {
    id: 'svc-012',
    name: 'Campus Food Bank',
    category: 'FOOD_INSECURITY',
    description:
      'Weekly grocery packs and toiletries, provided confidentially in partnership with student volunteers.',
    contactEmail: 'foodbank@university.ac.za',
    phone: '011 555 0602',
    location: 'Sports Hall Annex, Main Campus',
    hours: 'Tue & Thu 10:00–14:00',
    isActive: true,
  },
  {
    id: 'svc-013',
    name: 'Careers & Employability Centre',
    category: 'CAREER_WIL',
    description:
      'CV reviews, interview coaching, graduate recruitment programmes and career fairs.',
    contactEmail: 'careers@university.ac.za',
    phone: '011 555 0701',
    location: 'Commerce Building, Level 3, Main Campus',
    url: 'https://university.ac.za/careers',
    hours: 'Mon–Fri 08:00–16:30',
    isActive: true,
  },
  {
    id: 'svc-014',
    name: 'Work-Integrated Learning Office',
    category: 'CAREER_WIL',
    description:
      'Placements for compulsory workplace learning, internship agreements and employer liaison.',
    contactEmail: 'wil@university.ac.za',
    phone: '011 555 0702',
    location: 'Engineering Building, Room 210, Main Campus',
    hours: 'Mon–Fri 08:30–16:00',
    isActive: true,
  },
  {
    id: 'svc-015',
    name: 'Registration & Enrolment Services',
    category: 'REGISTRATION',
    description:
      'Registration queries, module additions and cancellations, timetable clashes and registration blocks.',
    contactEmail: 'registration@university.ac.za',
    phone: '011 555 0801',
    location: 'Administration Building, Level 1, Main Campus',
    url: 'https://university.ac.za/registration',
    hours: 'Mon–Fri 08:00–16:00',
    isActive: true,
  },
  {
    id: 'svc-016',
    name: 'Faculty Student Advisors',
    category: 'REGISTRATION',
    description:
      'Curriculum advice, credit transfers, programme changes and academic progression rules per faculty.',
    contactEmail: 'advisors@university.ac.za',
    phone: '011 555 0802',
    location: 'Each faculty office — see university website',
    hours: 'Mon–Fri 09:00–15:30',
    isActive: true,
  },
  {
    id: 'svc-017',
    name: 'ICT Student Service Desk',
    category: 'TECH_LMS',
    description:
      'Password resets, student email, Wi-Fi access, device support and computer lab assistance.',
    contactEmail: 'servicedesk@university.ac.za',
    phone: '011 555 0901',
    location: 'ICT Building, Ground Floor, Main Campus',
    url: 'https://university.ac.za/ict-help',
    hours: 'Mon–Fri 07:30–18:00',
    isActive: true,
  },
  {
    id: 'svc-018',
    name: 'Learning Management System Helpdesk',
    category: 'TECH_LMS',
    description:
      'Support with the online learning platform: access, submissions, online assessments and course content.',
    contactEmail: 'lmshelp@university.ac.za',
    phone: '011 555 0902',
    location: 'Online and Library Building, Level 3',
    hours: 'Mon–Fri 08:00–20:00, Sat 09:00–13:00',
    isActive: true,
  },
  {
    id: 'svc-019',
    name: 'Campus Protection Services',
    category: 'SAFETY_HARASSMENT',
    description:
      '24-hour campus security, incident reporting, safe-walk escorts and emergency response.',
    contactEmail: 'protection@university.ac.za',
    phone: '0800 111 222',
    location: 'Security Hub, Main Gate, all campuses',
    hours: '24 hours, 7 days a week',
    isActive: true,
  },
  {
    id: 'svc-020',
    name: 'Gender Equity & Anti-Harassment Office',
    category: 'SAFETY_HARASSMENT',
    description:
      'Confidential reporting and support for harassment, discrimination and gender-based violence.',
    contactEmail: 'gequity@university.ac.za',
    phone: '011 555 1001',
    location: 'Student Centre, Level 3, Main Campus',
    url: 'https://university.ac.za/gender-equity',
    hours: 'Mon–Fri 08:00–16:30 (after-hours via crisis line)',
    isActive: true,
  },
  {
    id: 'svc-021',
    name: 'Student Affairs General Helpdesk',
    category: 'OTHER',
    description:
      'First point of contact for any student query — we will connect you with the right office.',
    contactEmail: 'studentaffairs@university.ac.za',
    phone: '011 555 1101',
    location: 'Student Centre, Ground Floor, Main Campus',
    hours: 'Mon–Fri 08:00–16:30',
    isActive: true,
  },
  {
    id: 'svc-022',
    name: 'Student Representative Council (SRC) Support Desk',
    category: 'OTHER',
    description:
      'Peer-led advice, advocacy and referrals for academic, social and administrative issues.',
    contactEmail: 'src@university.ac.za',
    phone: '011 555 1102',
    location: 'Student Centre, Level 1, Main Campus',
    hours: 'Mon–Fri 10:00–15:00',
    isActive: true,
  },
];

function daysAgo(days: number, hour = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 24, 0, 0);
  return d.toISOString();
}

export const INITIAL_REQUESTS: ConcernRequest[] = [
  {
    id: 'req-seed-001',
    studentName: 'Naledi Mokoena',
    studentNumber: '22103456',
    campus: 'Main Campus',
    programme: 'BSc Computer Science',
    concernText:
      'I failed two module tests this semester and I am struggling to keep up with the workload. I do not know how to study effectively for maths-heavy modules.',
    selectedCategory: 'ACADEMIC',
    studentUrgency: 'MEDIUM',
    preferredContact: 'EMAIL',
    categories: ['ACADEMIC'],
    urgency: 'MEDIUM',
    emergencyFlagged: false,
    status: 'COMPLETED',
    createdAt: daysAgo(9),
    feedback: {
      rating: 5,
      wasHelpful: true,
      comment: 'The tutoring centre contacted me the next day. Very helpful.',
      createdAt: daysAgo(7),
    },
  },
  {
    id: 'req-seed-002',
    studentName: 'Naledi Mokoena',
    studentNumber: '22103456',
    campus: 'Main Campus',
    programme: 'BSc Computer Science',
    concernText:
      'My NSFAS allowance has not been paid for two months and I cannot afford groceries anymore. I am skipping meals to make my money last.',
    studentUrgency: 'HIGH',
    preferredContact: 'PHONE',
    categories: ['FINANCIAL', 'FOOD_INSECURITY'],
    urgency: 'HIGH',
    emergencyFlagged: false,
    status: 'REVIEWED',
    createdAt: daysAgo(5),
  },
  {
    id: 'req-seed-003',
    studentName: 'Naledi Mokoena',
    studentNumber: '22103456',
    campus: 'Main Campus',
    programme: 'BSc Computer Science',
    concernText:
      'I cannot access the LMS to submit my assignment due tomorrow. My password reset email never arrives and the deadline is at 09:00.',
    selectedCategory: 'TECH_LMS',
    studentUrgency: 'HIGH',
    preferredContact: 'EMAIL',
    categories: ['TECH_LMS'],
    urgency: 'MEDIUM',
    emergencyFlagged: false,
    status: 'COMPLETED',
    createdAt: daysAgo(2, 14),
  },
];

export const INITIAL_RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'rec-seed-001',
    requestId: 'req-seed-001',
    summary:
      'Your concern relates to academic performance and study skills. The Centre for Academic Excellence offers structured tutoring for maths-heavy modules, and the Writing & Language Centre can help with assignment technique. Booking a tutoring slot early in the semester gives the best results.',
    nextSteps: [
      'Email the Centre for Academic Excellence with your module codes to request a tutor.',
      'Attend a study-skills workshop — the timetable is available at the Library, Level 2.',
      'Ask your lecturer about supplemental instruction sessions for your modules.',
    ],
    services: [
      {
        service: INITIAL_SERVICES[0],
        reason:
          'Offers one-on-one tutoring and study-skills workshops directly matched to failing module tests.',
        rank: 1,
      },
      {
        service: INITIAL_SERVICES[1],
        reason:
          'Can strengthen assignment writing and exam answer structure alongside tutoring.',
        rank: 2,
      },
    ],
    createdAt: daysAgo(9),
  },
  {
    id: 'rec-seed-002',
    requestId: 'req-seed-002',
    summary:
      'Your concern involves both financial support and food insecurity. The Financial Aid & Bursaries Office can investigate the NSFAS payment delay, while the Student Nutrition Programme provides immediate meal support so you do not have to skip meals while the payment is resolved.',
    nextSteps: [
      'Visit the Financial Aid Office with your student card and NSFAS reference number.',
      'Register for the Student Nutrition Programme — meal vouchers are available the same day.',
      'Ask the Hardship Fund about emergency assistance if the delay continues.',
    ],
    services: [
      {
        service: INITIAL_SERVICES[2],
        reason: 'Directly handles NSFAS payment queries and escalations.',
        rank: 1,
      },
      {
        service: INITIAL_SERVICES[10],
        reason: 'Provides immediate meal vouchers while your funding is resolved.',
        rank: 2,
      },
      {
        service: INITIAL_SERVICES[3],
        reason: 'Offers short-term emergency funds for situations exactly like this.',
        rank: 3,
      },
    ],
    createdAt: daysAgo(5),
  },
  {
    id: 'rec-seed-003',
    requestId: 'req-seed-003',
    summary:
      'This is a technology access issue with a time-sensitive deadline. The LMS Helpdesk can restore your access and, where a system fault is confirmed, provide proof for a submission extension. The ICT Service Desk can fix the underlying email problem.',
    nextSteps: [
      'Call the LMS Helpdesk now — it is open until 20:00 on weekdays.',
      'Screenshot the error you see so the helpdesk can log the fault.',
      'Email your lecturer before the deadline to note the reported fault.',
    ],
    services: [
      {
        service: INITIAL_SERVICES[17],
        reason: 'Handles LMS access and submission problems, with extended hours.',
        rank: 1,
      },
      {
        service: INITIAL_SERVICES[16],
        reason: 'Can resolve the password reset email fault on your student account.',
        rank: 2,
      },
    ],
    createdAt: daysAgo(2, 14),
  },
];
