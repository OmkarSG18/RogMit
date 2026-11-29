export type SymptomCluster =
  | 'cardiorespiratory_alert'
  | 'neurological_alert'
  | 'maternal_obstetric'
  | 'fever_respiratory'
  | 'gastrointestinal'
  | 'general_other';

const CLUSTER_KEYWORDS: Record<Exclude<SymptomCluster, 'general_other'>, string[]> = {
  cardiorespiratory_alert: [
    'breathing',
    'breath',
    'chest pain',
    'chest',
    'ಉಸಿರು',
    'ಉಸಿರಾಟ',
    'ಎದೆ',
    'सांस',
    'दम',
    'सीने',
    'छाती',
    'श्वास',
    'छातीत',
    'மூச்சு',
    'நெஞ்சு',
    'శ్వాస',
    'ఛాతీ',
    'শ্বাস',
    'বুকে',
  ],
  neurological_alert: [
    'unconscious',
    'fainted',
    'seizure',
    'convulsion',
    'fits',
    'dizzy',
    'dizziness',
    'ಪ್ರಜ್ಞೆ',
    'ಮೂರ್ಛೆ',
    'ಸೆಳೆತ',
    'ತಲೆಸುತ್ತು',
    'बेहोश',
    'दौरा',
    'झटके',
    'चक्कर',
    'बेशुद्ध',
    'आकडी',
    'மயக்கம்',
    'வலிப்பு',
    'தலைச்சுற்றல்',
    'స్పృహ',
    'మూర్ఛ',
    'ఫిట్స్',
    'অজ্ঞান',
    'খিঁচুনি',
  ],
  maternal_obstetric: [
    'pregnant',
    'pregnancy',
    'delivery',
    'postpartum',
    'bleeding',
    'ಗರ್ಭ',
    'ಹೆರಿಗೆ',
    'गर्भ',
    'प्रसव',
    'गर्भवती',
    'प्रसूती',
    'கர்ப்ப',
    'பிரசவம்',
    'గర్భ',
    'ప్రసవం',
    'গর্ভ',
    'প্রসব',
  ],
  fever_respiratory: [
    'fever',
    'cough',
    'cold',
    'throat',
    'chills',
    'ಜ್ವರ',
    'ಕೆಮ್ಮು',
    'ಶೀತ',
    'ಗಂಟಲು',
    'बुखार',
    'खांसी',
    'जुकाम',
    'गले',
    'ताप',
    'खोकला',
    'सर्दी',
    'காய்ச்சல்',
    'இருமல்',
    'சளி',
    'జ్వరం',
    'దగ్గు',
    'జలుబు',
    'জ্বর',
    'কাশি',
    'সর্দি',
  ],
  gastrointestinal: [
    'stomach',
    'abdomen',
    'vomit',
    'vomiting',
    'diarrhea',
    'diarrhoea',
    'loose motion',
    'nausea',
    'ಹೊಟ್ಟೆ',
    'ವಾಂತಿ',
    'ಭೇದಿ',
    'पेट',
    'उल्टी',
    'दस्त',
    'जुलाब',
    'पोट',
    'ವಯிறு',
    'வாந்தி',
    'வயிற்றுப்போக்கு',
    'కడుపు',
    'వాంతులు',
    'విరేచనాలు',
    'পেট',
    'বমি',
    'পাতলা পায়খানা',
  ],
};

export function classifySymptoms(symptomText: string): SymptomCluster {
  const normalized = symptomText.trim().toLowerCase();
  if (normalized.length < 3) {
    return 'general_other';
  }

  const priorityOrder: Array<Exclude<SymptomCluster, 'general_other'>> = [
    'cardiorespiratory_alert',
    'neurological_alert',
    'maternal_obstetric',
    'fever_respiratory',
    'gastrointestinal',
  ];

  for (const cluster of priorityOrder) {
    if (CLUSTER_KEYWORDS[cluster].some((kw) => normalized.includes(kw))) {
      return cluster;
    }
  }

  return 'general_other';
}
