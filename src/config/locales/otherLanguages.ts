import type { LanguageCode } from '../../types/triage';
import type { UIStrings } from '../languages';

type PartialStrings = {
  [K in keyof UIStrings]?: UIStrings[K] extends unknown[]
    ? UIStrings[K]
    : UIStrings[K] extends object
      ? Partial<UIStrings[K]>
      : UIStrings[K];
};

export const localeOverrides: Record<Exclude<LanguageCode, 'hi'>, PartialStrings> = {
  mr: {
    appName: 'रोगमित्र (RogMit)',
    appTagline: 'ग्रामीण कुटुंबांसाठी आवाज-आधारित आरोग्य मार्गदर्शन साथी',
    welcomeBadge: 'शैक्षणिक नमुना • आवाज-प्रथम मदत',
    welcomeHeadline: 'तुमची आरोग्य समस्या बोलून सांगा',
    welcomeSubtext:
      'सोप्या शब्दांत लक्षणे सांगा. रोगमित्र काही साधे प्रश्न विचारून योग्य काळजी पातळी समजण्यास मदत करतो.',
    micPromptLabel: 'बोलण्यासाठी माइक बटण दाबा',
    micStartButton: 'बोलून सुरू करा',
    micListeningLabel: 'ऐकत आहे… कृपया स्पष्ट बोला',
    orTypeInstead: 'किंवा लक्षणे टाइप करा',
    howItWorksTitle: 'हे कसे कार्य करते',
    emergencyDisclaimerTitle: 'महत्त्वाची आरोग्य सूचना',
    savedSummariesButton: 'मागील सारांश',
    languageLabel: 'भाषा निवडा',
    listenAloudButton: 'ऐका',
    stopSpeakingButton: 'थांबा',
    backButton: 'मागे',
    continueButton: 'पुढे जा',
    startOverButton: 'नवीन तपासणी',
  },
  ta: {
    appName: 'ரோக்மித்ரா (RogMit)',
    appTagline: 'கிராமப்புற குடும்பங்களுக்கான குரல் வழி சுகாதார வழிகாட்டி',
    welcomeBadge: 'கல்வி முன்மாதிரி • குரல் முதல் உதவி',
    welcomeHeadline: 'உங்கள் உடல்நலப் பிரச்சினையைப் பேசிச் சொல்லுங்கள்',
    welcomeSubtext:
      'எளிய வார்த்தைகளில் அறிகுறிகளைக் கூறுங்கள். சில எளிய கேள்விகள் மூலம் சரியான பராமரிப்பு நிலையை அறிய RogMit உதவுகிறது.',
    micPromptLabel: 'பேச மைக் பொத்தானை அழுத்தவும்',
    micStartButton: 'பேசித் தொடங்கவும்',
    micListeningLabel: 'கேட்கிறது… தெளிவாகப் பேசுங்கள்',
    orTypeInstead: 'அல்லது தட்டச்சு செய்யவும்',
    howItWorksTitle: 'இது எப்படி செயல்படுகிறது',
    emergencyDisclaimerTitle: 'முக்கிய சுகாதார அறிவிப்பு',
    savedSummariesButton: 'சேமித்த சுருக்கங்கள்',
    languageLabel: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    listenAloudButton: 'கேளுங்கள்',
    stopSpeakingButton: 'நிறுத்து',
    backButton: 'பின்செல்',
    continueButton: 'தொடர்க',
    startOverButton: 'புதிய சோதனை',
  },
  te: {
    appName: 'రోగ్‌మిత్ర (RogMit)',
    appTagline: 'గ్రామీణ కుటుంబాల కోసం వాయిస్ ఆధారిత ఆరోగ్య మార్గదర్శి',
    welcomeBadge: 'విద్యా నమూనా • వాయిస్-ఫస్ట్ సహాయం',
    welcomeHeadline: 'మీ ఆరోగ్య సమస్యను మాట్లాడి చెప్పండి',
    welcomeSubtext:
      'సరళమైన మాటల్లో లక్షణాలను చెప్పండి. కొన్ని సులభమైన ప్రశ్నలతో సరైన సంరక్షణ స్థాయిని అర్థం చేసుకోవడానికి RogMit సహాయపడుతుంది.',
    micPromptLabel: 'మాట్లాడటానికి మైక్ బటన్ నొక్కండి',
    micStartButton: 'మాట్లాడి ప్రారంభించండి',
    micListeningLabel: 'వింటోంది… దయచేసి స్పష్టంగా మాట్లాడండి',
    orTypeInstead: 'లేదా టైప్ చేయండి',
    howItWorksTitle: 'ఇది ఎలా పనిచేస్తుంది',
    emergencyDisclaimerTitle: 'ముఖ్యమైన ఆరోగ్య గమనిక',
    savedSummariesButton: 'సేవ్ చేసిన సారాంశాలు',
    languageLabel: 'భాషను ఎంచుకోండి',
    listenAloudButton: 'వినండి',
    stopSpeakingButton: 'ఆపు',
    backButton: 'వెనుకకు',
    continueButton: 'కొనసాగించు',
    startOverButton: 'కొత్త తనిఖీ',
  },
  bn: {
    appName: 'রোগমিত্র (RogMit)',
    appTagline: 'গ্রামীণ পরিবারের জন্য ভয়েস-ভিত্তিক স্বাস্থ্য সহায়ক',
    welcomeBadge: 'শিক্ষামূলক প্রোটোটাইপ • ভয়েস-ফার্স্ট সহায়তা',
    welcomeHeadline: 'আপনার স্বাস্থ্য সমস্যা বলে জানান',
    welcomeSubtext:
      'সহজ ভাষায় লক্ষণ বলুন। কয়েকটি সহজ প্রশ্নের মাধ্যমে সঠিক যত্নের স্তর বুঝতে RogMit সাহায্য করে।',
    micPromptLabel: 'কথা বলতে মাইক বোতামে চাপ দিন',
    micStartButton: 'কথা বলে শুরু করুন',
    micListeningLabel: 'শুনছি… অনুগ্রহ করে স্পষ্টভাবে বলুন',
    orTypeInstead: 'অথবা লিখে জানান',
    howItWorksTitle: 'এটি কীভাবে কাজ করে',
    emergencyDisclaimerTitle: 'গুরুত্বপূর্ণ স্বাস্থ্য সতর্কতা',
    savedSummariesButton: 'সংরক্ষিত সারাংশ',
    languageLabel: 'ভাষা নির্বাচন করুন',
    listenAloudButton: 'শুনুন',
    stopSpeakingButton: 'থামুন',
    backButton: 'পেছনে যান',
    continueButton: 'এগিয়ে যান',
    startOverButton: 'নতুন পরীক্ষা',
  },
};
