import React, { createContext, useContext, useState } from 'react';

type Language = 'en' | 'hi';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    brand_name: 'NeighbourRent',
    tagline: 'Share What You Own. Rent What You Need.',
    explore: 'Explore Equipment',
    become_owner: 'Become an Owner',
    post_item: 'Post Equipment',
    how_it_works: 'How NeighbourRent Works',
    search_placeholder: 'Search cameras, drill machines, speakers, tents...',
    select_city: 'Select City',
    login: 'Log In',
    register: 'Sign Up',
    logout: 'Log Out',
    renter_dashboard: 'Renter Dashboard',
    owner_dashboard: 'Owner Dashboard',
    admin_dashboard: 'Admin Portal',
    security_deposit_info: 'Refundable Security Deposit Protected',
    categories_title: 'Popular Equipment Categories',
    featured_title: 'Featured Equipment Near You',
    verified_owner: 'Verified Neighbour',
    per_day: '/day',
    per_hour: '/hr',
    book_now: 'Rent Now',
    demo_badge: 'DEMO MODE',
    switch_role: 'Switch View',
    rental_guarantee: '100% Secure Handover & Deposit Return Guarantee',
    all_categories: 'All Categories',
    filter_by_city: 'Filter by City',
    filter_by_condition: 'Condition',
    min_price: 'Min Price',
    max_price: 'Max Price',
    compare_equipment: 'Compare Equipment',
    availability_calendar: 'Availability Calendar',
    deposit_guarantee: '100% Refundable Deposit Guarantee',
    deposit_non_revenue: 'Security deposits are held in dedicated safe escrow and are never counted as platform revenue.',
    booking_conflict: 'Dates unavailable due to an existing confirmed booking.',
    change_dates: 'Request Reschedule',
    savings_calculator: 'Estimated Purchase Savings',
    export_report: 'Export Earnings (CSV)',
    token_verified: 'Mutual Verification Token Match Confirmed',
    handover_audit: 'Digital Condition Handover Audit',
    return_audit: 'Post-Rental Return Inspection',
    dispute_resolution: 'Auditable Dispute Resolution',
    location_telemetry: 'Consensual Rental Telemetry',
    view_details: 'View Details',
    book_again: 'Book Again',
    active_rentals: 'Active Rentals',
    upcoming_bookings: 'Upcoming Bookings',
    past_rentals: 'Past Rentals',
    favourites: 'Saved Favourites',
    messages: 'Messages',
    notifications: 'Notifications',
  },
  hi: {
    brand_name: 'NeighbourRent',
    tagline: 'अपना सामान साझा करें। ज़रूरत का सामान किराए पर लें।',
    explore: 'उपकरण खोजें',
    become_owner: 'उपकरण मालिक बनें',
    post_item: 'उपकरण लिस्ट करें',
    how_it_works: 'NeighbourRent कैसे काम करता है',
    search_placeholder: 'कैमरा, ड्रिल मशीन, स्पीकर, टेंट खोजें...',
    select_city: 'शहर चुनें',
    login: 'लॉग इन करें',
    register: 'साइन अप करें',
    logout: 'लॉग आउट',
    renter_dashboard: 'किरायेदार डैशबोर्ड',
    owner_dashboard: 'मालिक डैशबोर्ड',
    admin_dashboard: 'एडमिन पोर्टल',
    security_deposit_info: 'सुरक्षित रिफंडेबल सिक्योरिटी डिपॉज़िट',
    categories_title: 'लोकप्रिय उपकरण श्रेणियां',
    featured_title: 'आपके नजदीकी चुनिंदा उपकरण',
    verified_owner: 'सत्यापित पड़ोसी',
    per_day: '/दिन',
    per_hour: '/घंटा',
    book_now: 'किराये पर लें',
    demo_badge: 'डेमो मोड',
    switch_role: 'भूमिका बदलें',
    rental_guarantee: '100% सुरक्षित हैंडओवर और डिपॉज़िट वापसी गारंटी',
    all_categories: 'सभी श्रेणियां',
    filter_by_city: 'शहर अनुसार फ़िल्टर',
    filter_by_condition: 'उपकरण की स्थिति',
    min_price: 'न्यूनतम दर',
    max_price: 'अधिकतम दर',
    compare_equipment: 'उपकरण तुलना करें',
    availability_calendar: 'उपलब्धता कैलेंडर',
    deposit_guarantee: '100% रिफंडेबल डिपॉज़िट सुरक्षा गारंटी',
    deposit_non_revenue: 'सुरक्षा जमा अलग एस्क्रो में सुरक्षित है और इसे कभी भी प्लेटफॉर्म का राजस्व नहीं माना जाता।',
    booking_conflict: 'पहले से बुक होने के कारण ये तिथियां उपलब्ध नहीं हैं।',
    change_dates: 'तारीख बदलने का अनुरोध करें',
    savings_calculator: 'खरीदने की तुलना में अनुमानित बचत',
    export_report: 'कमाई रिपोर्ट डाउनलोड (CSV)',
    token_verified: 'पारस्परिक सत्यापन कोड सफलतापूर्वक सत्यापित',
    handover_audit: 'डिजिटल स्थिति हैंडओवर ऑडिट',
    return_audit: 'किराया वापसी निरीक्षण',
    dispute_resolution: 'पारदर्शी विवाद समाधान',
    location_telemetry: 'सहमति-आधारित रेंटल लोकेशन मॉनिटरिंग',
    view_details: 'विवरण देखें',
    book_again: 'दोबारा बुक करें',
    active_rentals: 'सक्रिय किराये',
    upcoming_bookings: 'आगामी बुकिंग्स',
    past_rentals: 'पुराने किराये',
    favourites: 'पसंदीदा उपकरण',
    messages: 'संदेश',
    notifications: 'सूचनाएं',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
