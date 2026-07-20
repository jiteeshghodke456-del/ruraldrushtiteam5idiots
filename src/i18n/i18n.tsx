import { createContext, useContext, useState, ReactNode } from 'react';

export type Lang = 'en' | 'hi';

// Hindi provided for high-value entrepreneur-facing strings; any missing key
// falls back to the English string passed at the call site.
const DICT: Record<Lang, Record<string, string>> = {
  en: {},
  hi: {
    'nav.officer': 'फील्ड ऑफिसर', 'nav.me': 'मेरा उद्यम', 'nav.offline': 'ऑफ़लाइन तैयार',
    'risk.low': 'कम जोखिम', 'risk.medium': 'मध्यम जोखिम', 'risk.high': 'उच्च जोखिम',
    'me.title': 'मेरा उद्यम', 'me.health': 'नकदी-प्रवाह स्थिति',
    'me.forecast': 'अगले 6 महीने', 'me.alerts': 'चेतावनियाँ',
    'me.suggestions': 'आप क्या कर सकते हैं', 'me.creditReady': 'ऋण पात्रता',
    'me.projBalance': 'अनुमानित नकद शेष', 'me.expectedIncome': 'अनुमानित आय',
    'me.expectedExpense': 'अनुमानित खर्च', 'me.update': 'मेरे आँकड़े अपडेट करें',
    'me.lowMonth': 'सबसे कम नकदी', 'me.eligibleLoan': 'संभावित अतिरिक्त ऋण',
    'common.actual': 'वास्तविक', 'common.forecast': 'पूर्वानुमान',
    'common.savings': 'बचत', 'common.loan': 'बकाया ऋण', 'common.emi': 'मासिक किस्त',
    'entry.title': 'मेरे आँकड़े दर्ज करें', 'entry.income': 'औसत मासिक आय',
    'entry.expense': 'औसत मासिक खर्च', 'entry.save': 'सहेजें और विश्लेषण करें',
  },
};

interface I18nValue { lang: Lang; setLang: (l: Lang) => void; t: (k: string, fallback: string) => string; }
const I18nCtx = createContext<I18nValue>({ lang: 'en', setLang: () => {}, t: (_, f) => f });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('drishti.lang') as Lang) || 'en');
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem('drishti.lang', l); };
  const t = (k: string, fallback: string) => DICT[lang][k] ?? fallback;
  return <I18nCtx.Provider value={{ lang, setLang, t }}>{children}</I18nCtx.Provider>;
}
export const useI18n = () => useContext(I18nCtx);
