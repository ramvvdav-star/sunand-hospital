import type { Language } from './types';

export interface BilingualDict {
  brandName: string;
  shortName: string;
  tagline: string;
  supportingTagline: string;
  heroTitle: string;
  heroDesc: string;
  bookAppointment: string;
  exploreServices: string;
  contactUs: string;
  findDoctor: string;
  navHome: string;
  navAbout: string;
  navSpecialities: string;
  navDoctors: string;
  navFacilities: string;
  navPatientCare: string;
  navHealthLibrary: string;
  navContact: string;
  portalAccess: string;
  departmentsTitle: string;
  doctorsTitle: string;
  facilitiesTitle: string;
  whyChooseTitle: string;
  servicesTitle: string;
  testimonialsTitle: string;
  blogTitle: string;
  footerDisclaimer: string;
  quickLinks: string;
  patientResources: string;
  hospitalLocation: string;
  hoursLabel: string;
  trackStatus: string;
  languageLabel: string;
}

export const DICT: Record<Language, BilingualDict> = {
  en: {
    brandName: 'Sunand Hospital',
    shortName: 'Sunand',
    tagline: 'Care That Puts You First.',
    supportingTagline: 'Compassionate Healthcare. Better Tomorrows.',
    heroTitle: 'Your Health Deserves the Best Care.',
    heroDesc:
      "At Sunand Hospital, we believe that quality healthcare begins with compassion, trust and a commitment to every patient's well-being.",
    bookAppointment: 'Book an Appointment',
    exploreServices: 'Explore Our Services',
    contactUs: 'Contact Us',
    findDoctor: 'Our Doctors',
    navHome: 'Home',
    navAbout: 'About Us',
    navSpecialities: 'Specialities',
    navDoctors: 'Doctors',
    navFacilities: 'Facilities',
    navPatientCare: 'Patient Care',
    navHealthLibrary: 'Health Awareness',
    navContact: 'Contact',
    portalAccess: 'Portals',
    departmentsTitle: 'Our Specialities',
    doctorsTitle: 'Our Doctors',
    facilitiesTitle: 'Hospital Facilities',
    whyChooseTitle: 'Why Choose Sunand Hospital?',
    servicesTitle: 'Medical Services',
    testimonialsTitle: 'Patient Testimonials',
    blogTitle: 'Health Awareness',
    footerDisclaimer:
      'Sample doctor profiles, proposed department templates, indicative packages, and health awareness drafts shown on this platform are for demonstration until verified and confirmed by Sunand Hospital management.',
    quickLinks: 'Hospital Directory',
    patientResources: 'Patient Services',
    hospitalLocation: 'Hospital Details',
    hoursLabel: 'Hours & Support',
    trackStatus: 'Check Appointment Status',
    languageLabel: 'EN',
  },
  hi: {
    brandName: 'सुनंद हॉस्पिटल',
    shortName: 'सुनंद',
    tagline: 'Care That Puts You First.',
    supportingTagline: 'संवेदनशील स्वास्थ्य सेवा। बेहतर कल।',
    heroTitle: 'आपका स्वास्थ्य सर्वोत्तम देखभाल का हकदार है।',
    heroDesc:
      'सुनंद हॉस्पिटल में हमारा विश्वास है कि गुणवत्तापूर्ण स्वास्थ्य सेवा करुणा, विश्वास और प्रत्येक रोगी की भलाई के प्रति समर्पण से शुरू होती है।',
    bookAppointment: 'अपॉइंटमेंट बुक करें',
    exploreServices: 'हमारी सेवाएं देखें',
    contactUs: 'संपर्क करें',
    findDoctor: 'हमारे डॉक्टर',
    navHome: 'होम',
    navAbout: 'हमारे बारे में',
    navSpecialities: 'विशेषताएं',
    navDoctors: 'डॉक्टर',
    navFacilities: 'सुविधाएं',
    navPatientCare: 'रोगी सेवाएं',
    navHealthLibrary: 'स्वास्थ्य जागरूकता',
    navContact: 'संपर्क',
    portalAccess: 'पोर्टल',
    departmentsTitle: 'हमारी चिकित्सा विशेषताएं',
    doctorsTitle: 'हमारे डॉक्टर',
    facilitiesTitle: 'अस्पताल सुविधाएं',
    whyChooseTitle: 'सुनंद हॉस्पिटल क्यों चुनें?',
    servicesTitle: 'चिकित्सा सेवाएं',
    testimonialsTitle: 'रोगी अनुभव',
    blogTitle: 'स्वास्थ्य जागरूकता लेख',
    footerDisclaimer:
      'इस वेबसाइट पर दिखाए गए डेमो डॉक्टर प्रोफाइल, प्रस्तावित विभाग और स्वास्थ्य लेख केवल प्रदर्शन हेतु हैं और प्रबंधन की पुष्टि के अधीन हैं।',
    quickLinks: 'अस्पताल निर्देशिका',
    patientResources: 'रोगी सहायता',
    hospitalLocation: 'अस्पताल विवरण',
    hoursLabel: 'समय व सहायता',
    trackStatus: 'अपॉइंटमेंट स्थिति देखें',
    languageLabel: 'हिंदी',
  },
};
