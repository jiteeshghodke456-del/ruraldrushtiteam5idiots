import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Lang = 'en' | 'hi' | 'bn' | 'mr' | 'te' | 'ta' | 'gu' | 'ur' | 'kn' | 'or' | 'ml';

// English + the top 10 native languages of India (by speakers).
export const LANGUAGES: { code: Lang; native: string; en: string }[] = [
  { code: 'en', native: 'English', en: 'English' },
  { code: 'hi', native: 'हिन्दी', en: 'Hindi' },
  { code: 'bn', native: 'বাংলা', en: 'Bengali' },
  { code: 'mr', native: 'मराठी', en: 'Marathi' },
  { code: 'te', native: 'తెలుగు', en: 'Telugu' },
  { code: 'ta', native: 'தமிழ்', en: 'Tamil' },
  { code: 'gu', native: 'ગુજરાતી', en: 'Gujarati' },
  { code: 'ur', native: 'اردو', en: 'Urdu' },
  { code: 'kn', native: 'ಕನ್ನಡ', en: 'Kannada' },
  { code: 'or', native: 'ଓଡ଼ିଆ', en: 'Odia' },
  { code: 'ml', native: 'മലയാളം', en: 'Malayalam' },
];

export const RTL_LANGS: Lang[] = ['ur'];

// Entrepreneur-facing strings. English falls back to the inline default at the
// call site; any missing key in another language also falls back to English.
const DICT: Record<Lang, Record<string, string>> = {
  en: {},
  hi: {
    'nav.officer': 'फील्ड ऑफिसर', 'nav.me': 'मेरा उद्यम', 'nav.offline': 'ऑफ़लाइन तैयार',
    'risk.low': 'कम जोखिम', 'risk.medium': 'मध्यम जोखिम', 'risk.high': 'उच्च जोखिम',
    'me.health': 'नकदी-प्रवाह स्थिति', 'me.forecast': 'अगले 6 महीने', 'me.alerts': 'चेतावनियाँ',
    'me.suggestions': 'आप क्या कर सकते हैं', 'me.creditReady': 'ऋण पात्रता',
    'me.expectedIncome': 'आय / माह', 'me.expectedExpense': 'खर्च / माह', 'me.lowMonth': 'न्यूनतम',
    'me.eligibleLoanLabel': 'संभावित अतिरिक्त ऋण', 'me.update': 'मेरे आँकड़े अपडेट करें',
    'common.savings': 'बचत', 'common.loan': 'बकाया ऋण', 'common.emi': 'मासिक किस्त',
    'entry.title': 'मेरे आँकड़े दर्ज करें', 'entry.income': 'औसत मासिक आय (₹)',
    'entry.expense': 'औसत मासिक खर्च (₹)', 'entry.save': 'सहेजें और विश्लेषण करें',
    'status.low': 'आपका नकदी-प्रवाह स्थिर दिख रहा है।',
    'status.medium': 'कुछ चेतावनी संकेत — नीचे सुझाव देखें।',
    'status.high': 'नकदी-प्रवाह पर दबाव — जल्द कार्रवाई करें।',
  },
  bn: {
    'nav.officer': 'ফিল্ড অফিসার', 'nav.me': 'আমার উদ্যোগ', 'nav.offline': 'অফলাইন প্রস্তুত',
    'risk.low': 'কম ঝুঁকি', 'risk.medium': 'মাঝারি ঝুঁকি', 'risk.high': 'উচ্চ ঝুঁকি',
    'me.health': 'নগদ-প্রবাহ অবস্থা', 'me.forecast': 'পরবর্তী ৬ মাস', 'me.alerts': 'সতর্কতা',
    'me.suggestions': 'আপনি যা করতে পারেন', 'me.creditReady': 'ঋণ প্রস্তুতি',
    'me.expectedIncome': 'আয় / মাস', 'me.expectedExpense': 'খরচ / মাস', 'me.lowMonth': 'সর্বনিম্ন',
    'me.eligibleLoanLabel': 'সম্ভাব্য অতিরিক্ত ঋণ', 'me.update': 'আমার তথ্য আপডেট করুন',
    'common.savings': 'সঞ্চয়', 'common.loan': 'বকেয়া ঋণ', 'common.emi': 'মাসিক কিস্তি',
    'entry.title': 'আমার তথ্য লিখুন', 'entry.income': 'গড় মাসিক আয় (₹)',
    'entry.expense': 'গড় মাসিক খরচ (₹)', 'entry.save': 'সংরক্ষণ ও বিশ্লেষণ করুন',
    'status.low': 'আপনার নগদ-প্রবাহ স্থিতিশীল দেখাচ্ছে।',
    'status.medium': 'কিছু সতর্ক সংকেত — নিচে পরামর্শ দেখুন।',
    'status.high': 'নগদ-প্রবাহে চাপ — শীঘ্রই ব্যবস্থা নিন।',
  },
  mr: {
    'nav.officer': 'फील्ड ऑफिसर', 'nav.me': 'माझा उद्योग', 'nav.offline': 'ऑफलाइन तयार',
    'risk.low': 'कमी धोका', 'risk.medium': 'मध्यम धोका', 'risk.high': 'उच्च धोका',
    'me.health': 'रोख-प्रवाह स्थिती', 'me.forecast': 'पुढील 6 महिने', 'me.alerts': 'सूचना',
    'me.suggestions': 'तुम्ही काय करू शकता', 'me.creditReady': 'कर्ज पात्रता',
    'me.expectedIncome': 'उत्पन्न / महिना', 'me.expectedExpense': 'खर्च / महिना', 'me.lowMonth': 'नीचांक',
    'me.eligibleLoanLabel': 'संभाव्य अतिरिक्त कर्ज', 'me.update': 'माझी माहिती अपडेट करा',
    'common.savings': 'बचत', 'common.loan': 'थकित कर्ज', 'common.emi': 'मासिक हप्ता',
    'entry.title': 'माझी माहिती भरा', 'entry.income': 'सरासरी मासिक उत्पन्न (₹)',
    'entry.expense': 'सरासरी मासिक खर्च (₹)', 'entry.save': 'जतन करा आणि विश्लेषण करा',
    'status.low': 'तुमचा रोख-प्रवाह स्थिर दिसत आहे.',
    'status.medium': 'काही इशारे — खालील सूचना पाहा.',
    'status.high': 'रोख-प्रवाहावर ताण — लवकर कृती करा.',
  },
  te: {
    'nav.officer': 'ఫీల్డ్ ఆఫీసర్', 'nav.me': 'నా సంస్థ', 'nav.offline': 'ఆఫ్‌లైన్ సిద్ధం',
    'risk.low': 'తక్కువ ప్రమాదం', 'risk.medium': 'మధ్యస్థ ప్రమాదం', 'risk.high': 'అధిక ప్రమాదం',
    'me.health': 'నగదు ప్రవాహ స్థితి', 'me.forecast': 'తదుపరి 6 నెలలు', 'me.alerts': 'హెచ్చరికలు',
    'me.suggestions': 'మీరు ఏమి చేయవచ్చు', 'me.creditReady': 'రుణ సంసిద్ధత',
    'me.expectedIncome': 'ఆదాయం / నెల', 'me.expectedExpense': 'ఖర్చు / నెల', 'me.lowMonth': 'కనిష్ఠం',
    'me.eligibleLoanLabel': 'సాధ్యమయ్యే అదనపు రుణం', 'me.update': 'నా వివరాలను నవీకరించండి',
    'common.savings': 'పొదుపు', 'common.loan': 'బకాయి రుణం', 'common.emi': 'నెలవారీ వాయిదా',
    'entry.title': 'నా వివరాలను నమోదు చేయండి', 'entry.income': 'సగటు నెలవారీ ఆదాయం (₹)',
    'entry.expense': 'సగటు నెలవారీ ఖర్చు (₹)', 'entry.save': 'సేవ్ చేసి విశ్లేషించండి',
    'status.low': 'మీ నగదు ప్రవాహం స్థిరంగా ఉంది.',
    'status.medium': 'కొన్ని హెచ్చరిక సంకేతాలు — క్రింది సూచనలు చూడండి.',
    'status.high': 'నగదు ప్రవాహంపై ఒత్తిడి — త్వరగా చర్య తీసుకోండి.',
  },
  ta: {
    'nav.officer': 'கள அதிகாரி', 'nav.me': 'என் நிறுவனம்', 'nav.offline': 'ஆஃப்லைன் தயார்',
    'risk.low': 'குறைந்த ஆபத்து', 'risk.medium': 'நடுத்தர ஆபத்து', 'risk.high': 'அதிக ஆபத்து',
    'me.health': 'பணப்புழக்க நிலை', 'me.forecast': 'அடுத்த 6 மாதங்கள்', 'me.alerts': 'எச்சரிக்கைகள்',
    'me.suggestions': 'நீங்கள் என்ன செய்யலாம்', 'me.creditReady': 'கடன் தகுதி',
    'me.expectedIncome': 'வருமானம் / மாதம்', 'me.expectedExpense': 'செலவு / மாதம்', 'me.lowMonth': 'குறைந்தபட்சம்',
    'me.eligibleLoanLabel': 'சாத்தியமான கூடுதல் கடன்', 'me.update': 'என் தரவைப் புதுப்பிக்கவும்',
    'common.savings': 'சேமிப்பு', 'common.loan': 'நிலுவைக் கடன்', 'common.emi': 'மாதாந்திர தவணை',
    'entry.title': 'என் தரவை உள்ளிடவும்', 'entry.income': 'சராசரி மாத வருமானம் (₹)',
    'entry.expense': 'சராசரி மாத செலவு (₹)', 'entry.save': 'சேமித்து பகுப்பாய்வு செய்யவும்',
    'status.low': 'உங்கள் பணப்புழக்கம் நிலையாக உள்ளது.',
    'status.medium': 'சில எச்சரிக்கை அறிகுறிகள் — கீழே உள்ள குறிப்புகளைப் பார்க்கவும்.',
    'status.high': 'பணப்புழக்கத்தில் அழுத்தம் — விரைவில் நடவடிக்கை எடுக்கவும்.',
  },
  gu: {
    'nav.officer': 'ફીલ્ડ ઓફિસર', 'nav.me': 'મારો ઉદ્યોગ', 'nav.offline': 'ઓફલાઇન તૈયાર',
    'risk.low': 'ઓછું જોખમ', 'risk.medium': 'મધ્યમ જોખમ', 'risk.high': 'ઊંચું જોખમ',
    'me.health': 'રોકડ-પ્રવાહ સ્થિતિ', 'me.forecast': 'આગામી 6 મહિના', 'me.alerts': 'ચેતવણીઓ',
    'me.suggestions': 'તમે શું કરી શકો', 'me.creditReady': 'ધિરાણ તૈયારી',
    'me.expectedIncome': 'આવક / માસ', 'me.expectedExpense': 'ખર્ચ / માસ', 'me.lowMonth': 'લઘુતમ',
    'me.eligibleLoanLabel': 'સંભવિત વધારાનું ધિરાણ', 'me.update': 'મારી માહિતી અપડેટ કરો',
    'common.savings': 'બચત', 'common.loan': 'બાકી ધિરાણ', 'common.emi': 'માસિક હપ્તો',
    'entry.title': 'મારી માહિતી દાખલ કરો', 'entry.income': 'સરેરાશ માસિક આવક (₹)',
    'entry.expense': 'સરેરાશ માસિક ખર્ચ (₹)', 'entry.save': 'સાચવો અને વિશ્લેષણ કરો',
    'status.low': 'તમારો રોકડ-પ્રવાહ સ્થિર દેખાય છે.',
    'status.medium': 'કેટલાક ચેતવણી સંકેત — નીચે સૂચનો જુઓ.',
    'status.high': 'રોકડ-પ્રવાહ પર દબાણ — જલ્દી પગલાં લો.',
  },
  ur: {
    'nav.officer': 'فیلڈ آفیسر', 'nav.me': 'میرا ادارہ', 'nav.offline': 'آف لائن تیار',
    'risk.low': 'کم خطرہ', 'risk.medium': 'درمیانہ خطرہ', 'risk.high': 'زیادہ خطرہ',
    'me.health': 'نقد بہاؤ کی صورتحال', 'me.forecast': 'اگلے 6 مہینے', 'me.alerts': 'انتباہات',
    'me.suggestions': 'آپ کیا کر سکتے ہیں', 'me.creditReady': 'قرض کی اہلیت',
    'me.expectedIncome': 'آمدنی / ماہ', 'me.expectedExpense': 'اخراجات / ماہ', 'me.lowMonth': 'کم ترین',
    'me.eligibleLoanLabel': 'ممکنہ اضافی قرض', 'me.update': 'میرے اعداد اپ ڈیٹ کریں',
    'common.savings': 'بچت', 'common.loan': 'بقایا قرض', 'common.emi': 'ماہانہ قسط',
    'entry.title': 'میرے اعداد درج کریں', 'entry.income': 'اوسط ماہانہ آمدنی (₹)',
    'entry.expense': 'اوسط ماہانہ اخراجات (₹)', 'entry.save': 'محفوظ کریں اور تجزیہ کریں',
    'status.low': 'آپ کا نقد بہاؤ مستحکم دکھائی دیتا ہے۔',
    'status.medium': 'کچھ انتباہی علامات — نیچے مشورے دیکھیں۔',
    'status.high': 'نقد بہاؤ پر دباؤ — جلد کارروائی کریں۔',
  },
  kn: {
    'nav.officer': 'ಕ್ಷೇತ್ರ ಅಧಿಕಾರಿ', 'nav.me': 'ನನ್ನ ಉದ್ಯಮ', 'nav.offline': 'ಆಫ್‌ಲೈನ್ ಸಿದ್ಧ',
    'risk.low': 'ಕಡಿಮೆ ಅಪಾಯ', 'risk.medium': 'ಮಧ್ಯಮ ಅಪಾಯ', 'risk.high': 'ಹೆಚ್ಚಿನ ಅಪಾಯ',
    'me.health': 'ನಗದು ಹರಿವು ಸ್ಥಿತಿ', 'me.forecast': 'ಮುಂದಿನ 6 ತಿಂಗಳು', 'me.alerts': 'ಎಚ್ಚರಿಕೆಗಳು',
    'me.suggestions': 'ನೀವು ಏನು ಮಾಡಬಹುದು', 'me.creditReady': 'ಸಾಲ ಸಿದ್ಧತೆ',
    'me.expectedIncome': 'ಆದಾಯ / ತಿಂಗಳು', 'me.expectedExpense': 'ವೆಚ್ಚ / ತಿಂಗಳು', 'me.lowMonth': 'ಕನಿಷ್ಠ',
    'me.eligibleLoanLabel': 'ಸಂಭಾವ್ಯ ಹೆಚ್ಚುವರಿ ಸಾಲ', 'me.update': 'ನನ್ನ ಮಾಹಿತಿ ನವೀಕರಿಸಿ',
    'common.savings': 'ಉಳಿತಾಯ', 'common.loan': 'ಬಾಕಿ ಸಾಲ', 'common.emi': 'ಮಾಸಿಕ ಕಂತು',
    'entry.title': 'ನನ್ನ ಮಾಹಿತಿ ನಮೂದಿಸಿ', 'entry.income': 'ಸರಾಸರಿ ಮಾಸಿಕ ಆದಾಯ (₹)',
    'entry.expense': 'ಸರಾಸರಿ ಮಾಸಿಕ ವೆಚ್ಚ (₹)', 'entry.save': 'ಉಳಿಸಿ ಮತ್ತು ವಿಶ್ಲೇಷಿಸಿ',
    'status.low': 'ನಿಮ್ಮ ನಗದು ಹರಿವು ಸ್ಥಿರವಾಗಿದೆ.',
    'status.medium': 'ಕೆಲವು ಎಚ್ಚರಿಕೆ ಸೂಚನೆಗಳು — ಕೆಳಗಿನ ಸಲಹೆಗಳನ್ನು ನೋಡಿ.',
    'status.high': 'ನಗದು ಹರಿವಿನ ಮೇಲೆ ಒತ್ತಡ — ಶೀಘ್ರ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ.',
  },
  or: {
    'nav.officer': 'ଫିଲ୍ଡ ଅଫିସର', 'nav.me': 'ମୋ ଉଦ୍ୟୋଗ', 'nav.offline': 'ଅଫଲାଇନ୍ ପ୍ରସ୍ତୁତ',
    'risk.low': 'କମ୍ ବିପଦ', 'risk.medium': 'ମଧ୍ୟମ ବିପଦ', 'risk.high': 'ଅଧିକ ବିପଦ',
    'me.health': 'ନଗଦ ପ୍ରବାହ ସ୍ଥିତି', 'me.forecast': 'ପରବର୍ତ୍ତୀ 6 ମାସ', 'me.alerts': 'ସତର୍କତା',
    'me.suggestions': 'ଆପଣ କ’ଣ କରିପାରିବେ', 'me.creditReady': 'ଋଣ ପ୍ରସ୍ତୁତି',
    'me.expectedIncome': 'ଆୟ / ମାସ', 'me.expectedExpense': 'ଖର୍ଚ୍ଚ / ମାସ', 'me.lowMonth': 'ସର୍ବନିମ୍ନ',
    'me.eligibleLoanLabel': 'ସମ୍ଭାବ୍ୟ ଅତିରିକ୍ତ ଋଣ', 'me.update': 'ମୋ ତଥ୍ୟ ଅପଡେଟ୍ କରନ୍ତୁ',
    'common.savings': 'ସଞ୍ଚୟ', 'common.loan': 'ବକେୟା ଋଣ', 'common.emi': 'ମାସିକ କିସ୍ତି',
    'entry.title': 'ମୋ ତଥ୍ୟ ଭରନ୍ତୁ', 'entry.income': 'ହାରାହାରି ମାସିକ ଆୟ (₹)',
    'entry.expense': 'ହାରାହାରି ମାସିକ ଖର୍ଚ୍ଚ (₹)', 'entry.save': 'ସେଭ୍ କରି ବିଶ୍ଳେଷଣ କରନ୍ତୁ',
    'status.low': 'ଆପଣଙ୍କ ନଗଦ ପ୍ରବାହ ସ୍ଥିର ଦେଖାଯାଉଛି।',
    'status.medium': 'କିଛି ସତର୍କ ସଙ୍କେତ — ତଳେ ପରାମର୍ଶ ଦେଖନ୍ତୁ।',
    'status.high': 'ନଗଦ ପ୍ରବାହ ଉପରେ ଚାପ — ଶୀଘ୍ର ପଦକ୍ଷେପ ନିଅନ୍ତୁ।',
  },
  ml: {
    'nav.officer': 'ഫീൽഡ് ഓഫീസർ', 'nav.me': 'എന്റെ സംരംഭം', 'nav.offline': 'ഓഫ്‌ലൈൻ തയ്യാർ',
    'risk.low': 'കുറഞ്ഞ അപകടസാധ്യത', 'risk.medium': 'ഇടത്തരം അപകടസാധ്യത', 'risk.high': 'ഉയർന്ന അപകടസാധ്യത',
    'me.health': 'പണമൊഴുക്ക് നില', 'me.forecast': 'അടുത്ത 6 മാസം', 'me.alerts': 'മുന്നറിയിപ്പുകൾ',
    'me.suggestions': 'നിങ്ങൾക്ക് എന്ത് ചെയ്യാം', 'me.creditReady': 'വായ്പാ സന്നദ്ധത',
    'me.expectedIncome': 'വരുമാനം / മാസം', 'me.expectedExpense': 'ചെലവ് / മാസം', 'me.lowMonth': 'ഏറ്റവും കുറവ്',
    'me.eligibleLoanLabel': 'സാധ്യമായ അധിക വായ്പ', 'me.update': 'എന്റെ വിവരങ്ങൾ പുതുക്കുക',
    'common.savings': 'സമ്പാദ്യം', 'common.loan': 'കുടിശ്ശിക വായ്പ', 'common.emi': 'പ്രതിമാസ ഗഡു',
    'entry.title': 'എന്റെ വിവരങ്ങൾ നൽകുക', 'entry.income': 'ശരാശരി പ്രതിമാസ വരുമാനം (₹)',
    'entry.expense': 'ശരാശരി പ്രതിമാസ ചെലവ് (₹)', 'entry.save': 'സേവ് ചെയ്ത് വിശകലനം ചെയ്യുക',
    'status.low': 'നിങ്ങളുടെ പണമൊഴുക്ക് സ്ഥിരമാണ്.',
    'status.medium': 'ചില മുന്നറിയിപ്പ് സൂചനകൾ — താഴെയുള്ള നിർദ്ദേശങ്ങൾ കാണുക.',
    'status.high': 'പണമൊഴുക്കിൽ സമ്മർദ്ദം — ഉടൻ നടപടി എടുക്കുക.',
  },
};

interface I18nValue { lang: Lang; setLang: (l: Lang) => void; t: (k: string, fallback: string) => string; }
const I18nCtx = createContext<I18nValue>({ lang: 'en', setLang: () => {}, t: (_, f) => f });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('drishti.lang') as Lang) || 'en');
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem('drishti.lang', l); };
  const t = (k: string, fallback: string) => DICT[lang][k] ?? fallback;
  return <I18nCtx.Provider value={{ lang, setLang, t }}>{children}</I18nCtx.Provider>;
}
export const useI18n = () => useContext(I18nCtx);
export const isRtl = (l: Lang) => RTL_LANGS.includes(l);
