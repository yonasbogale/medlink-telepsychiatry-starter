export type Language = 'en' | 'am';

export const translations: Record<
  Language,
  {
    brand: string;
    subtitle: string;
    doctorPortal: string;
    adminPortal: string;
    patientPortal: string;
    emergency: string;
    calendarLabel: string;
    gregorian: string;
    ethiopian: string;
    lowBandwidth: string;
    aiSafeguard: string;
    hospitalLabel: string;
  }
> = {
  en: {
    brand: 'Nexi Health',
    subtitle: 'Ethiopian Telepsychiatry Platform',
    doctorPortal: 'Doctor',
    adminPortal: 'Admin',
    patientPortal: 'Patient',
    emergency: 'Emergency',
    calendarLabel: 'Calendar',
    gregorian: 'Gregorian',
    ethiopian: 'Ethiopian',
    lowBandwidth: 'Low-Bandwidth Video Mode',
    aiSafeguard: 'AI assists clinician documentation only — never independently diagnoses or prescribes.',
    hospitalLabel: 'Hospital',
  },
  am: {
    brand: 'ኔክሲ ሄልዝ',
    subtitle: 'የኢትዮጵያ የቴሌ-ሳይካትሪ መድረክ',
    doctorPortal: 'ሐኪም',
    adminPortal: 'አስተዳደር',
    patientPortal: 'ታካሚ',
    emergency: 'አስቸኳይ',
    calendarLabel: 'ቀን መቁጠሪያ',
    gregorian: 'ግሪጎሪያን',
    ethiopian: 'የኢትዮጵያ',
    lowBandwidth: 'ዝቅተኛ ኢንተርኔት ቪዲዮ',
    aiSafeguard: 'AI ለሐኪም ማስታወሻ እገዛ ብቻ ነው — በራሱ ምርመራ ወይም መድኃኒት አያዝም።',
    hospitalLabel: 'ሆስፒታል',
  },
};
