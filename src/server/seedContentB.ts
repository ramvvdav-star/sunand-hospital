import type {
  Article,
  CareerOpening,
  GalleryItem,
  HealthPackage,
  NewsEvent,
  Testimonial,
} from '../shared/types.ts';
import {
  IMG_CLINICAL,
  IMG_DOC_FEMALE,
  IMG_DOC_MALE,
  IMG_HERO,
  IMG_MATERNITY,
  IMG_RECEPTION,
} from '../shared/mediaUrls.ts';

export function buildDemoHealthPackages(): HealthPackage[] {
  return [
    {
      id: 'pkg-1',
      slug: 'foundational-wellness-panel-demo',
      name: 'Foundational Adult Wellness Panel (Demo)',
      category: 'Preventive Healthcare',
      description:
        'Illustrative routine health checkup template covering basic blood counts, fasting sugar, and general physician review.',
      ageSuitability: 'Adults 18+ years',
      includedTests: ['Complete Blood Count (Demo)', 'Fasting Blood Glucose (Demo)', 'Blood Pressure & BMI Check', 'Doctor Consultation Review'],
      preparationInstructions: '8–10 hours overnight fasting with plain water permitted (illustrative note).',
      demoPriceInr: 1499,
      durationEstimate: '90 minutes (Sample)',
      fastingRequired: true,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'pkg-2',
      slug: 'womens-preventive-care-panel-demo',
      name: 'Women’s Wellness & Anaemia Screening (Demo)',
      category: 'Women’s Health',
      description:
        'Sample preventive package structured around haemoglobin levels, thyroid balance, calcium, and women’s health consultation.',
      ageSuitability: 'Women 20–55 years',
      includedTests: ['Haemoglobin & Iron Screening (Demo)', 'Thyroid TSH Check (Demo)', 'Vitamin D & Calcium (Demo)', 'Gynaecology Consultation'],
      preparationInstructions: 'Carry any ongoing thyroid or supplement records (illustrative).',
      demoPriceInr: 1999,
      durationEstimate: '2 hours (Sample)',
      fastingRequired: true,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'pkg-3',
      slug: 'child-growth-nutrition-review-demo',
      name: 'Child Growth & Nutrition Assessment (Demo)',
      category: 'Paediatric Care',
      description:
        'Illustrative child wellness assessment focusing on height/weight percentile tracking, haemoglobin check, and parent counselling.',
      ageSuitability: 'Children 2–14 years',
      includedTests: ['Height & Weight Percentile Chart', 'Basic Haemoglobin Screen (Demo)', 'Paediatrician Growth Consultation'],
      preparationInstructions: 'Bring school health or immunisation records (illustrative).',
      demoPriceInr: 999,
      durationEstimate: '60 minutes (Sample)',
      fastingRequired: false,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'pkg-4',
      slug: 'heart-hypertension-check-demo',
      name: 'Preventive Heart & BP Screening (Demo)',
      category: 'Cardiovascular Health',
      description:
        'Sample cardiac risk template combining lipid profile, fasting blood sugar, kidney screening, and specialist review.',
      ageSuitability: 'Adults 35+ years',
      includedTests: ['Lipid Profile (Demo)', 'Fasting Blood Sugar (Demo)', 'Resting Blood Pressure Assessment', 'Preventive Cardiac Review'],
      preparationInstructions: '10 hours overnight fasting required prior to morning sample (illustrative).',
      demoPriceInr: 2299,
      durationEstimate: '2 hours (Sample)',
      fastingRequired: true,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
  ];
}

export function buildDemoArticles(): Article[] {
  return [
    {
      id: 'art-1',
      slug: 'why-annual-preventive-health-checks-matter',
      title: 'Preventive Healthcare: Knowing Your Baseline Numbers Early',
      category: 'Preventive healthcare',
      excerpt:
        'Routine blood pressure, blood glucose, and lipid checks often uncover silent metabolic shifts years before symptoms appear.',
      content: [
        'Many long-term health conditions—such as mild hypertension, pre-diabetes, and iron-deficiency anaemia—develop quietly without noticeable pain.',
        'Scheduling a periodic preventive medical consultation helps establish your personal baseline so small dietary and activity adjustments can make a lasting impact.',
      ],
      sections: [
        {
          heading: 'Four Core Measurements Worth Tracking',
          body: 'Simple non-invasive measurements combined with standard blood tests offer a reliable snapshot of adult wellness.',
          bullets: [
            'Resting blood pressure checked in a calm seated posture',
            'Fasting blood glucose or HbA1c for early metabolic clarity',
            'Lipid profile and body weight trends',
            'Haemoglobin and basic thyroid checks when fatigue persists',
          ],
        },
        {
          heading: 'Preparing for a Productive Consultation',
          body: 'Writing down two or three health questions, sleeping habits, and all regular medicines ensures your doctor visit covers everything that matters.',
        },
      ],
      keyTakeaways: [
        'Preventive checks aim to protect energy before illness disrupts daily routines.',
        'Consistent yearly records help physicians spot subtle upward trends early.',
      ],
      whenToSeekCare:
        'Do not wait for an annual review if you experience persistent dizziness, chest tightness, breathlessness, or unexplained weight loss.',
      suggestedDepartmentSlug: 'general-medicine',
      authorName: 'Sunand Health Editorial Desk (Sample)',
      authorRole: 'Medical Education Draft',
      medicalReviewStatus: 'Pending Medical Verification',
      publishedDate: '2026-03-04',
      readingTimeMinutes: 4,
      imageUrl: IMG_CLINICAL,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'art-2',
      slug: 'sleep-hydration-and-daily-general-wellness',
      title: 'General Wellness: Sleep Hygiene, Hydration & Stress Recovery',
      category: 'General wellness',
      excerpt:
        'Small, steady habits in sleep timing, daily water intake, and posture breaks support immune resilience and mental clarity.',
      content: [
        'Restorative wellness rarely depends on extreme diets or complicated routines. Steady sleep schedules and consistent hydration govern hormone balance, concentration, and recovery.',
        'Adults working long hours indoors also benefit from brief standing breaks every hour to reduce neck stiffness and eye strain.',
      ],
      sections: [
        {
          heading: 'Building Sustainable Daily Habits',
          body: 'Anchor two practical routines—morning daylight exposure and a screen-free wind-down window before bed.',
          bullets: [
            'Keep wake-up times consistent within a 30-minute window daily',
            'Drink clean water steadily across morning and afternoon hours',
            'Take 5-minute shoulder and walking breaks every 60 minutes of desk work',
          ],
        },
      ],
      keyTakeaways: [
        'Seven to eight hours of regular sleep improves daytime focus and metabolic health.',
        'Gentle posture movement relieves tension before it becomes chronic back pain.',
      ],
      whenToSeekCare: 'Consult a physician if loud snoring, morning headaches, or persistent fatigue last over two weeks.',
      suggestedDepartmentSlug: 'general-medicine',
      authorName: 'Sunand Health Editorial Desk (Sample)',
      authorRole: 'Medical Education Draft',
      medicalReviewStatus: 'Pending Medical Verification',
      publishedDate: '2026-02-26',
      readingTimeMinutes: 4,
      imageUrl: IMG_RECEPTION,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'art-3',
      slug: 'womens-health-iron-bone-and-hormonal-balance',
      title: 'Women’s Health: Iron Stores, Bone Strength & Regular Checkups',
      category: "Women's health",
      excerpt:
        'Fatigue in women is frequently dismissed as busyness when treatable iron, vitamin D, or thyroid factors may be involved.',
      content: [
        'Across every decade—from young adulthood through pregnancy and midlife—women face unique nutritional and hormonal demands.',
        'Routine haemoglobin, calcium, vitamin D, and cycle discussions allow early, gentle support before exhaustion impacts daily life.',
      ],
      sections: [
        {
          heading: 'Key Signs Never to Normalise',
          body: 'Pay attention to energy shifts and cycle changes rather than pushing through prolonged tiredness.',
          bullets: [
            'Shortness of breath on stairs or brittle nails linked with low iron stores',
            'Noticeably heavier or irregular menstrual cycles',
            'Lower back or joint stiffness after age 35',
          ],
        },
      ],
      keyTakeaways: [
        'Early anaemia and thyroid screening make energy recovery straightforward.',
        'Regular gynaecological reviews build long-term preventive confidence.',
      ],
      whenToSeekCare: 'Seek prompt consultation for severe pelvic pain, very heavy bleeding, or persistent faintness.',
      suggestedDepartmentSlug: 'gynaecology-obstetrics',
      authorName: 'Sunand Health Editorial Desk (Sample)',
      authorRole: 'Medical Education Draft',
      medicalReviewStatus: 'Pending Medical Verification',
      publishedDate: '2026-02-18',
      readingTimeMinutes: 5,
      imageUrl: IMG_MATERNITY,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'art-4',
      slug: 'child-healthcare-fever-hydration-and-growth',
      title: 'Child Healthcare: Practical Fever Care & Growth Monitoring',
      category: 'Child healthcare',
      excerpt:
        'Knowing when to monitor mild fever calmly at home—and which warning signs warrant prompt paediatric review—helps parents stay prepared.',
      content: [
        'Childhood fevers are most often mild viral responses that resolve with hydration and doctor-advised dosing based strictly on body weight.',
        'Alongside acute visits, periodic height and weight checks ensure nutrition keeps pace with school-age activity.',
      ],
      sections: [
        {
          heading: 'Safe Home Support During Mild Fever',
          body: 'Keep children comfortably dressed in breathable cotton and encourage frequent small sips of fluids or ORS.',
          bullets: [
            'Never give leftover adult medicines or unmeasured syrup doses',
            'Watch playful alertness and urine output rather than thermometer numbers alone',
            'Record temperature times before calling your paediatrician',
          ],
        },
      ],
      keyTakeaways: [
        'Hydration and alertness are crucial indicators of how a child is coping with fever.',
        'Weight-based dosing accuracy keeps children safe.',
      ],
      whenToSeekCare:
        'Seek immediate paediatric care for fast breathing, chest indrawing, persistent vomiting, unusual drowsiness, or fever in an infant under 3 months.',
      suggestedDepartmentSlug: 'paediatrics',
      authorName: 'Sunand Health Editorial Desk (Sample)',
      authorRole: 'Medical Education Draft',
      medicalReviewStatus: 'Pending Medical Verification',
      publishedDate: '2026-02-11',
      readingTimeMinutes: 4,
      imageUrl: IMG_MATERNITY,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'art-5',
      slug: 'seasonal-health-awareness-monsoon-and-summer-safety',
      title: 'Seasonal Health Awareness: Protecting Families Through Weather Shifts',
      category: 'Seasonal health awareness',
      excerpt:
        'Heatwaves, monsoon humidity, and winter air changes bring distinct patterns of dehydration, vector illness, and respiratory irritation.',
      content: [
        'Rapid seasonal transitions challenge hydration, food hygiene, and airway comfort for children and seniors alike.',
        'Simple habits—boiled or filtered drinking water, preventing standing water near homes, and light breathable layers—reduce seasonal clinic visits.',
      ],
      sections: [
        {
          heading: 'Seasonal Checklist for Households',
          body: 'Adapt household routines modestly ahead of peak heat or rainy weeks.',
          bullets: [
            'Empty outdoor flower trays and coolers weekly during rainy months',
            'Wash fresh produce carefully and avoid uncovered street food during humid weather',
            'Keep hydrated before stepping outdoors in peak summer midday hours',
          ],
        },
      ],
      keyTakeaways: [
        'Clean water and mosquito prevention cut seasonal infections significantly.',
        'Children and older adults need extra fluids during warm months.',
      ],
      whenToSeekCare: 'Consult a doctor if seasonal fever lasts beyond 48 hours or is accompanied by severe body ache or rash.',
      suggestedDepartmentSlug: 'general-medicine',
      authorName: 'Sunand Health Editorial Desk (Sample)',
      authorRole: 'Medical Education Draft',
      medicalReviewStatus: 'Pending Medical Verification',
      publishedDate: '2026-01-29',
      readingTimeMinutes: 4,
      imageUrl: IMG_HERO,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'art-6',
      slug: 'lifestyle-and-nutrition-balanced-indian-plate',
      title: 'Lifestyle and Nutrition: Building a Balanced Everyday Plate',
      category: 'Lifestyle and nutrition',
      excerpt:
        'Pairing familiar home-cooked whole grains, dals, colourful vegetables, and curd improves steady energy and digestive comfort.',
      content: [
        'Healthy Indian nutrition does not require imported superfoods. Balancing traditional meals by increasing cooked vegetables, pulses, and salad fibre keeps post-meal blood sugar steady.',
        'Moderate evening walks after dinner further assist digestion, joint mobility, and restful sleep.',
      ],
      sections: [
        {
          heading: 'Practical Portion Balance',
          body: 'Aim to fill half your plate with seasonal vegetables and fresh greens, a quarter with protein-rich dals, paneer, curd, or eggs/fish if taken, and a quarter with whole grains.',
          bullets: [
            'Swap sugary packaged drinks for plain water, buttermilk, or unsweetened lemon water',
            'Limit excess table salt and deep-fried evening snacks',
            'Include 25–30 minutes of brisk walking most days of the week',
          ],
        },
      ],
      keyTakeaways: [
        'Home-cooked balanced portions support heart health and steady weight.',
        'Short post-meal walks aid blood sugar regulation and joint comfort.',
      ],
      whenToSeekCare: 'Discuss tailored meal adjustments with your physician if you manage diabetes, kidney disease, or hypertension.',
      suggestedDepartmentSlug: 'cardiology',
      authorName: 'Sunand Health Editorial Desk (Sample)',
      authorRole: 'Medical Education Draft',
      medicalReviewStatus: 'Pending Medical Verification',
      publishedDate: '2026-01-20',
      readingTimeMinutes: 4,
      imageUrl: IMG_CLINICAL,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
  ];
}

export function buildDemoGallery(): GalleryItem[] {
  return [
    {
      id: 'gal-1',
      title: 'Sunand Hospital Architectural Exterior (Illustrative)',
      category: 'Hospital Exterior',
      caption: 'Sample calm stone-and-glass entrance layout representing Sunand Hospital patient arrival.',
      imageUrl: IMG_HERO,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'gal-2',
      title: 'Patient Reception & Lounge (Illustrative)',
      category: 'Reception',
      caption: 'Bright reception and waiting lounge designed for calm patient registration.',
      imageUrl: IMG_RECEPTION,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'gal-3',
      title: 'Outpatient Consultation Suite (Illustrative)',
      category: 'Consultation Rooms',
      caption: 'Clean consultation room environment arranged for attentive patient-doctor conversations.',
      imageUrl: IMG_CLINICAL,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'gal-4',
      title: 'Women & Child Care Wing (Illustrative)',
      category: 'Patient Rooms',
      caption: 'Sunlit family care suite designed for calm maternal and paediatric recovery.',
      imageUrl: IMG_MATERNITY,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'gal-5',
      title: 'Senior Physician Consultation Standards (Illustrative)',
      category: 'Departments',
      caption: 'Representative imagery of clinical leadership and patient-first care standards.',
      imageUrl: IMG_DOC_MALE,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'gal-6',
      title: 'Specialist Outpatient Care (Illustrative)',
      category: 'Departments',
      caption: 'Representative portrait illustrating empathetic clinical guidance at Sunand Hospital.',
      imageUrl: IMG_DOC_FEMALE,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
  ];
}

export function buildDemoTestimonials(): Testimonial[] {
  return [
    {
      id: 'test-1',
      patientName: 'Sample Patient Story (Awaiting Verified Feedback)',
      visitArea: 'Outpatient Care Template',
      quote:
        'Illustrative testimonial slot: Once Sunand Hospital begins publishing genuine patient-approved feedback, verified stories will appear here through Super Admin review.',
      outcomeSummary: 'Demonstration Placeholder · No Fabricated Reviews Published',
      dateLabel: 'Sample Template',
      approved: true,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'test-2',
      patientName: 'Verified Feedback Slot (Consent Pending)',
      visitArea: 'Family & Maternity Care Template',
      quote:
        'Sunand Hospital only publishes authentic feedback submitted with patient consent. Real patient testimonials submitted via our portal can be promoted here by management.',
      outcomeSummary: 'Consent-Verified Publishing Standard',
      dateLabel: 'Sample Template',
      approved: true,
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
  ];
}

export function buildDemoNewsEvents(): NewsEvent[] {
  return [
    {
      id: 'news-1',
      title: 'Sunand Hospital Digital Portal Launch & Setup Preview',
      kind: 'Announcement',
      dateLabel: 'Management Setup Phase',
      location: 'Sunand Hospital (Editable)',
      summary:
        'Our new digital platform for appointments, specialities, health education, and multi-role coordination is ready for final hospital management verification.',
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'news-2',
      title: 'Preventive Health Awareness Library Now Available',
      kind: 'Hospital Update',
      dateLabel: 'Ongoing Initiative',
      location: 'Online Health Library',
      summary:
        'Explore practical, patient-friendly articles across preventive care, women’s health, child healthcare, seasonal safety, and balanced nutrition.',
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'news-3',
      title: 'Seasonal Hydration & Fever Readiness Advisory (Sample)',
      kind: 'Seasonal Advisory',
      dateLabel: 'Seasonal Guide',
      location: 'Community Awareness',
      summary:
        'Illustrative public advisory reminding families to keep clean drinking water accessible and verify mild childhood fevers promptly.',
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
  ];
}

export function buildDemoCareers(): CareerOpening[] {
  return [
    {
      id: 'job-1',
      title: 'Staff Nurse — Outpatient & Ward Support (Configurable)',
      department: 'Nursing Services',
      employmentType: 'Full-Time',
      experienceRequired: '1–4 years',
      location: 'Sunand Hospital (Location Confirmed Upon Hiring)',
      description:
        'Template opening for compassionate registered nurses focused on vitals monitoring, patient comfort, and clinical coordination.',
      responsibilities: [
        'Record accurate outpatient and ward vital signs',
        'Assist doctors cleanly during consultations and procedures',
        'Support patients and families with clear, calm care instructions',
      ],
      requirements: ['GNM / B.Sc. Nursing with active council registration', 'Strong patient communication and teamwork'],
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
    {
      id: 'job-2',
      title: 'Front-Desk Patient Coordinator (Configurable)',
      department: 'Reception & Patient Relations',
      employmentType: 'Full-Time',
      experienceRequired: '1–3 years',
      location: 'Sunand Hospital (Location Confirmed Upon Hiring)',
      description:
        'Template role managing appointment confirmations, patient check-ins, enquiry resolution, and gentle lobby guidance.',
      responsibilities: [
        'Verify pending online appointments and confirm OPD slots',
        'Coordinate waiting lounge queries warmly in Hindi and English',
        'Maintain accurate daily outpatient registers',
      ],
      requirements: ['Graduate with strong spoken English & Hindi', 'Prior clinic or hospital front-desk familiarity preferred'],
      contentStatus: 'published',
      isDemo: true,
      published: true,
    },
  ];
}
