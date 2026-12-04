import { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    nav: {
      dashboard: 'Dashboard',
      diabetes: 'Diabetes',
      heart: 'Heart',
      stroke: 'Stroke',
      history: 'History',
      profile: 'Profile',
      logout: 'Logout',
    },
    dashboard: {
      welcome: 'Welcome back',
      overview: "Here's your health overview",
      question: 'What would you like to check today?',
      subtitle: 'Choose a screening below to get an instant AI-powered risk assessment.',
      startCheck: 'Start check',
      totalChecks: 'Total Checks',
      viewHistory: 'View your health history',
      historySub: 'See past checks, compare trends, and export reports',
    },
    risk: {
      'Low Risk': 'Low Risk',
      'Moderate Risk': 'Moderate Risk',
      'High Risk': 'High Risk',
    },
    history: {
      title: 'Your Health History',
      subtitle: 'Click any check to reopen its full report, or compare two checks side by side',
      all: 'All',
      diabetes: 'Diabetes',
      heart: 'Heart',
      stroke: 'Stroke',
      compare: 'Compare Checks',
      exportCsv: 'Export CSV',
    },
  },
  hi: {
    nav: {
      dashboard: 'डैशबोर्ड',
      diabetes: 'मधुमेह',
      heart: 'हृदय',
      stroke: 'स्ट्रोक',
      history: 'इतिहास',
      profile: 'प्रोफ़ाइल',
      logout: 'लॉगआउट',
    },
    dashboard: {
      welcome: 'वापसी पर स्वागत है',
      overview: 'यहाँ आपका स्वास्थ्य सारांश है',
      question: 'आज आप क्या जांचना चाहेंगे?',
      subtitle: 'तुरंत AI जोखिम मूल्यांकन पाने के लिए नीचे से एक जांच चुनें।',
      startCheck: 'जांच शुरू करें',
      totalChecks: 'कुल जांच',
      viewHistory: 'अपना स्वास्थ्य इतिहास देखें',
      historySub: 'पिछली जांच देखें, तुलना करें और रिपोर्ट डाउनलोड करें',
    },
    risk: {
      'Low Risk': 'कम जोखिम',
      'Moderate Risk': 'मध्यम जोखिम',
      'High Risk': 'उच्च जोखिम',
    },
    history: {
      title: 'आपका स्वास्थ्य इतिहास',
      subtitle: 'पूरी रिपोर्ट देखने के लिए किसी भी जांच पर क्लिक करें या दो जांच की तुलना करें',
      all: 'सभी',
      diabetes: 'मधुमेह',
      heart: 'हृदय',
      stroke: 'स्ट्रोक',
      compare: 'जांच की तुलना करें',
      exportCsv: 'CSV निर्यात करें',
    },
  },
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('vitalcheck-lang') || 'en');

  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === 'en' ? 'hi' : 'en';
      localStorage.setItem('vitalcheck-lang', next);
      return next;
    });
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t: translations[lang] || translations.en }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
