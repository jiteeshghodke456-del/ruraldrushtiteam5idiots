// Wizard-specific translations, kept separate from the core i18n dictionary so
// the literacy onboarding can be extended without touching the base scaffold.
// English is the fallback; Hindi and Marathi are provided. Other languages fall
// back to English for now (completion tracked in docs/backlog.md).
import type { Lang } from './i18n';

type Dict = Record<string, string>;

const EN: Dict = {
  'w.hello': 'Welcome. Choose your language.',
  'w.chooseLanguage': 'Choose your language',
  'w.chooseBusiness': 'What is your business?',
  'w.aboutYou': 'Tell us about you',
  'w.aboutBusiness': 'About your business',
  'w.check': 'Check your answers',
  'w.next': 'Next', 'w.back': 'Back', 'w.finish': 'Finish', 'w.skip': 'Skip',
  'w.speak': 'Tap and speak', 'w.listening': 'Listening…',
  'w.voiceOff': 'Voice not available — tap or type',
  'w.name': 'Your name', 'w.village': 'Your village / district', 'w.age': 'Your age',
  'w.gender': 'Gender', 'w.family': 'Family members', 'w.member': 'Group membership',
  'w.mobile': 'Mobile number',
  'w.male': 'Male', 'w.female': 'Female', 'w.other': 'Other',
  'w.shg': 'SHG', 'w.fpo': 'FPO', 'w.individual': 'On my own', 'w.none': 'None',
  'w.years': 'Years in business', 'w.assets': 'What do you own?',
  'w.dailyEarning': 'Money you earn in a day', 'w.dailyExpense': 'Money you spend in a day',
  'w.hasLoan': 'Do you have a loan?', 'w.emi': 'Monthly instalment (EMI)',
  'w.outstanding': 'Loan left to repay', 'w.savings': 'Your savings',
  'w.yes': 'Yes', 'w.no': 'No', 'w.perDay': 'per day',
  'w.creating': 'Preparing your dashboard…', 'w.readAloud': 'Read my answers aloud',
  'w.step': 'Step', 'w.of': 'of',
  'w.addBusiness': 'Register a business (voice)',
  'w.startTitle': 'Set up in your language, by voice',
  'w.startSub': 'No forms, no typing needed — just speak or tap pictures.',
  'w.asset.cow': 'Cow', 'w.asset.buffalo': 'Buffalo', 'w.asset.goat': 'Goats',
  'w.asset.machine': 'Machine', 'w.asset.shop': 'Shop', 'w.asset.vehicle': 'Vehicle',
  'w.asset.cold': 'Cold storage', 'w.asset.solar': 'Solar pump',
  'w.summary': 'You told us',
};

const HI: Dict = {
  'w.hello': 'स्वागत है। अपनी भाषा चुनें।',
  'w.chooseLanguage': 'अपनी भाषा चुनें',
  'w.chooseBusiness': 'आपका व्यवसाय क्या है?',
  'w.aboutYou': 'अपने बारे में बताएं',
  'w.aboutBusiness': 'अपने व्यवसाय के बारे में',
  'w.check': 'अपने उत्तर जांचें',
  'w.next': 'आगे', 'w.back': 'पीछे', 'w.finish': 'पूरा करें', 'w.skip': 'छोड़ें',
  'w.speak': 'दबाकर बोलें', 'w.listening': 'सुन रहे हैं…',
  'w.voiceOff': 'आवाज़ उपलब्ध नहीं — टैप करें या लिखें',
  'w.name': 'आपका नाम', 'w.village': 'आपका गाँव / जिला', 'w.age': 'आपकी उम्र',
  'w.gender': 'लिंग', 'w.family': 'परिवार के सदस्य', 'w.member': 'समूह सदस्यता',
  'w.mobile': 'मोबाइल नंबर',
  'w.male': 'पुरुष', 'w.female': 'महिला', 'w.other': 'अन्य',
  'w.shg': 'स्वयं सहायता समूह', 'w.fpo': 'एफपीओ', 'w.individual': 'स्वयं', 'w.none': 'कोई नहीं',
  'w.years': 'व्यवसाय के वर्ष', 'w.assets': 'आपके पास क्या है?',
  'w.dailyEarning': 'एक दिन में कमाई', 'w.dailyExpense': 'एक दिन में खर्च',
  'w.hasLoan': 'क्या आपका कोई ऋण है?', 'w.emi': 'मासिक किस्त (EMI)',
  'w.outstanding': 'बकाया ऋण', 'w.savings': 'आपकी बचत',
  'w.yes': 'हाँ', 'w.no': 'नहीं', 'w.perDay': 'प्रति दिन',
  'w.creating': 'आपका डैशबोर्ड तैयार हो रहा है…', 'w.readAloud': 'मेरे उत्तर सुनाएं',
  'w.step': 'चरण', 'w.of': 'में से',
  'w.addBusiness': 'व्यवसाय दर्ज करें (आवाज़)',
  'w.startTitle': 'अपनी भाषा में, बोलकर सेटअप करें',
  'w.startSub': 'कोई फॉर्म नहीं, कोई टाइपिंग नहीं — बस बोलें या चित्र दबाएं।',
  'w.asset.cow': 'गाय', 'w.asset.buffalo': 'भैंस', 'w.asset.goat': 'बकरियाँ',
  'w.asset.machine': 'मशीन', 'w.asset.shop': 'दुकान', 'w.asset.vehicle': 'वाहन',
  'w.asset.cold': 'शीत भंडार', 'w.asset.solar': 'सोलर पंप',
  'w.summary': 'आपने बताया',
};

const MR: Dict = {
  'w.hello': 'स्वागत आहे. तुमची भाषा निवडा.',
  'w.chooseLanguage': 'तुमची भाषा निवडा',
  'w.chooseBusiness': 'तुमचा व्यवसाय काय आहे?',
  'w.aboutYou': 'तुमच्याबद्दल सांगा',
  'w.aboutBusiness': 'तुमच्या व्यवसायाबद्दल',
  'w.check': 'तुमची उत्तरे तपासा',
  'w.next': 'पुढे', 'w.back': 'मागे', 'w.finish': 'पूर्ण करा', 'w.skip': 'वगळा',
  'w.speak': 'दाबून बोला', 'w.listening': 'ऐकत आहोत…',
  'w.voiceOff': 'आवाज उपलब्ध नाही — टॅप करा किंवा लिहा',
  'w.name': 'तुमचे नाव', 'w.village': 'तुमचे गाव / जिल्हा', 'w.age': 'तुमचे वय',
  'w.gender': 'लिंग', 'w.family': 'कुटुंबातील सदस्य', 'w.member': 'गट सदस्यत्व',
  'w.mobile': 'मोबाईल क्रमांक',
  'w.male': 'पुरुष', 'w.female': 'महिला', 'w.other': 'इतर',
  'w.shg': 'बचत गट', 'w.fpo': 'एफपीओ', 'w.individual': 'स्वतः', 'w.none': 'काही नाही',
  'w.years': 'व्यवसायाची वर्षे', 'w.assets': 'तुमच्याकडे काय आहे?',
  'w.dailyEarning': 'एका दिवसात मिळकत', 'w.dailyExpense': 'एका दिवसात खर्च',
  'w.hasLoan': 'तुमचे कर्ज आहे का?', 'w.emi': 'मासिक हप्ता (EMI)',
  'w.outstanding': 'थकित कर्ज', 'w.savings': 'तुमची बचत',
  'w.yes': 'होय', 'w.no': 'नाही', 'w.perDay': 'प्रति दिवस',
  'w.creating': 'तुमचा डॅशबोर्ड तयार होत आहे…', 'w.readAloud': 'माझी उत्तरे वाचून दाखवा',
  'w.step': 'पायरी', 'w.of': 'पैकी',
  'w.addBusiness': 'व्यवसाय नोंदवा (आवाज)',
  'w.startTitle': 'तुमच्या भाषेत, बोलून सेटअप करा',
  'w.startSub': 'फॉर्म नाही, टायपिंग नाही — फक्त बोला किंवा चित्रे दाबा.',
  'w.asset.cow': 'गाय', 'w.asset.buffalo': 'म्हैस', 'w.asset.goat': 'शेळ्या',
  'w.asset.machine': 'यंत्र', 'w.asset.shop': 'दुकान', 'w.asset.vehicle': 'वाहन',
  'w.asset.cold': 'शीतगृह', 'w.asset.solar': 'सौर पंप',
  'w.summary': 'तुम्ही सांगितले',
};

const WIZARD_DICT: Partial<Record<Lang, Dict>> = { en: EN, hi: HI, mr: MR };

/** Wizard translation lookup with English fallback. */
export function wt(lang: Lang, key: string, fallback?: string): string {
  return WIZARD_DICT[lang]?.[key] ?? EN[key] ?? fallback ?? key;
}
