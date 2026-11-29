import type { UIStrings } from '../languages';

export const enStrings: UIStrings = {
  appName: 'RogMit',
  appTagline: 'Voice-first health triage companion for rural and semi-urban families',
  welcomeBadge: 'Educational Prototype • Voice-First Guidance',
  welcomeHeadline: 'Describe your health concern by speaking',
  welcomeSubtext:
    'Tell us your symptoms in simple words. RogMit asks a few easy safety questions to help you understand the right level of care.',
  welcomeSpokenGreeting: 'Namaste! I am RogMit. Please tell me what is troubling you.',
  micPromptLabel: 'Tap the microphone button to speak',
  micStartButton: 'Tap to Speak',
  micListeningLabel: 'Listening… please speak clearly',
  micUnsupportedHint:
    'Voice input is not supported in this browser. You can type your symptoms below instead.',
  orTypeInstead: 'Or type symptoms instead',
  howItWorksTitle: 'How it works',
  howItWorksSteps: [
    {
      title: '1. Describe symptoms',
      description: 'Tap the mic and explain how you or your family member are feeling in simple words.',
    },
    {
      title: '2. Quick safety questions',
      description: 'Answer a few straightforward questions about age, risk factors, and warning signs.',
    },
    {
      title: '3. Conservative guidance',
      description: 'Receive a clear Green (home care), Yellow (see a doctor), or Red (emergency care) level.',
    },
  ],
  emergencyDisclaimerTitle: 'Important Health Disclaimer',
  mandatoryDisclaimer:
    "RogMit does not replace a qualified doctor's advice or emergency medical services.",
  savedSummariesButton: 'Saved Summaries',
  savedSummariesTitle: 'Saved Health Summaries',
  savedSummariesEmpty: 'No health summaries have been saved yet.',
  closeLabel: 'Close',
  deleteLabel: 'Delete',
  clearAllLabel: 'Clear All',
  languageLabel: 'Select language',
  languageSupportNotice:
    'Browser speech recognition support varies by device; typed input is always available.',
  browserSpeechSupportNote:
    'Indian English UI and voice codes configured. Browser speech recognition requires an internet connection in supported browsers; typed input is always available.',
  listenAloudButton: 'Listen',
  replayButton: 'Replay',
  stopSpeakingButton: 'Stop',
  retryMicButton: 'Try Speaking Again',
  backButton: 'Back',
  continueButton: 'Continue',
  startOverButton: 'Start New Check',
  offlineNotice:
    'You are currently offline. Voice recognition requires an internet connection, but you can type your answers and view saved summaries offline.',
  speechErrors: {
    permissionDenied:
      'Microphone permission was denied. Please enable microphone access in browser settings or type below.',
    noSpeech: 'No speech was detected. Please try speaking again or type below.',
    emptyTranscript: 'Speech could not be understood clearly. Please retry or type below.',
    network:
      'Voice recognition requires an internet connection. You can continue offline by typing below.',
    notSupported:
      'Voice recognition is not available in this browser. Please type your response below.',
    unknown: 'Could not capture voice input. Please try again or type below.',
    fallbackActivatedNotice:
      'Voice recognition had trouble twice, so typed input and button controls are highlighted below.',
  },
  stages: {
    welcome: 'Welcome',
    symptom_description: 'Symptom Description',
    patient_info: 'Patient Information',
    follow_up: 'Safety Questions',
    triage_outcome: 'Triage Outcome',
    doctor_summary: 'Doctor Summary',
    closing_disclaimer: 'Closing Notice',
  },
  symptomStage: {
    title: 'What is troubling the patient?',
    instruction:
      'Tap the microphone and speak naturally for up to 60 seconds, or type the symptoms below.',
    placeholder: 'Example: High fever and cough since last night...',
    tapToSpeak: 'Tap to speak',
    listeningNow: 'Listening… tap Stop when finished',
    stopListening: 'Stop listening',
    emptyWarning: 'Please speak or type at least one symptom before continuing.',
    maxDurationNote: 'You can speak for up to 60 seconds at a time.',
    heardPrefix: 'I heard:',
    confirmPrompt: 'Is this correct?',
    confirmButton: 'Yes, that is right — Continue',
    reRecordButton: 'Speak Again',
    durationLabel: 'How long have these symptoms lasted?',
    durationPlaceholder: 'e.g. 2 days',
    durationOptions: {
      today: 'Started today',
      fewDays: '2–3 days',
      oneWeekPlus: '1 week or more',
      unknown: 'Not sure',
    },
  },
  patientStage: {
    title: 'Patient Information',
    instruction: 'Who is the patient and how old are they? Speak or use the controls below.',
    spokenPrompt: 'Who is the patient and how old are they?',
    voiceHint: 'Speak clearly, e.g. "Mother, 58 years" or "Child, 3 years"',
    relationLabel: 'Patient name or relationship',
    relationPlaceholder: 'e.g. Mother, Child, Self',
    ageLabel: 'Age (in years)',
    agePlaceholder: 'e.g. 32',
    ageGroupLabel: 'Or select age group',
    ageUnder5: 'Under 5 years',
    age5to64: '5 to 64 years',
    age65Plus: '65 years or older',
    ageUnknown: 'Not sure',
    sexLabel: "What is the patient's sex assigned at birth?",
    sexOptions: {
      male: 'Male',
      female: 'Female',
      intersex: 'Intersex',
      not_sure: 'Not sure',
      prefer_not_to_say: 'Prefer not to say',
    },
    pregnantLabel:
      'Is the patient currently pregnant or have they given birth recently?',
    yes: 'Yes',
    no: 'No',
    unknown: 'Not sure',
  },
  followUpStage: {
    title: 'Safety Follow-Up Questions',
    instruction: 'Listen to each question and answer Yes, No, or Not sure by voice or button.',
    questionProgress: 'Question {current} / {total}',
    voiceAnswerHint: 'Tap mic and say "Yes", "No", or "Not sure"',
    yes: 'Yes',
    no: 'No',
    unknown: 'Not sure',
    questions: {
      breathing: 'Is the patient having severe difficulty breathing?',
      chestPain: 'Is the patient experiencing severe chest pain or pressure?',
      unconsciousOrSeizures:
        'Is the patient unconscious, unresponsive, or having seizures/fits?',
      existingConditions:
        'Does the patient have existing conditions such as diabetes or high blood pressure?',
    },
  },
  outcomeStage: {
    title: 'Triage Guidance Outcome',
    greenTitle: 'Green — Home Care and Monitoring',
    greenAction:
      'Monitor symptoms closely, ensure adequate rest and clean fluids. Contact a doctor promptly if any new or worsening symptoms appear.',
    yellowTitle: 'Yellow — Consult a Healthcare Professional Promptly',
    yellowAction:
      'Please consult a qualified doctor or visit your nearest primary health centre promptly for evaluation.',
    redTitle: 'Red — Seek Emergency Medical Attention Immediately',
    redAction:
      'Do not delay. Go to the nearest hospital emergency department immediately or call 108 / 112 ambulance services.',
    reasonsTitle: 'Key reasons for this guidance',
    viewSummaryButton: 'View Doctor Summary',
    emergencyCallHint: 'In an emergency in India, call 108 or 112.',
    reasons: {
      keywordDetected: 'Emergency warning sign detected in symptom description',
      criticalUnknown: 'A critical warning sign could not be ruled out ("Not sure")',
      under5: 'Higher-risk age group: child under 5 years',
      elderly: 'Higher-risk age group: 65 years or older',
      pregnant: 'Higher-risk status: pregnant or recently postpartum',
      existingConditions: 'Existing medical condition (such as diabetes or high blood pressure)',
      uncertainRisk: 'Patient risk status is uncertain; conservative medical review advised',
      noRisk: 'No emergency warning signs or high-risk factors reported',
    },
  },
  summaryStage: {
    title: 'Summary for Doctor',
    subtitle: 'You can save, print, copy, or play this summary for a healthcare worker.',
    dateTimeLabel: 'Date and time of assessment',
    patientLabel: 'Patient / Relationship',
    ageLabel: 'Age / Group',
    sexLabel: 'Sex assigned at birth',
    pregnancyLabel: 'Pregnancy / Recent delivery',
    symptomsLabel: 'Symptoms described',
    durationLabel: 'Duration',
    answersLabel: 'Follow-up answers',
    triageLabel: 'Triage outcome',
    disclaimerLabel: 'Medical disclaimer',
    saveButton: 'Save Summary',
    savedConfirmation: 'Summary saved on this device.',
    copyButton: 'Copy Summary',
    copiedConfirmation: 'Summary copied to clipboard.',
    copyFailedNotice: 'Could not copy to clipboard. Please read from screen or print.',
    printButton: 'Print Summary',
    shareButton: 'Share',
    shareUnavailableNotice:
      'Direct sharing is unavailable in this browser; summary copied to clipboard.',
    finishButton: 'Finish',
    replaySummaryButton: 'Replay Summary',
    notProvided: 'Not provided',
  },
  guidance: {
    assessmentTitle: 'Your Health Assessment',
    triageResultTitle: 'Your Triage Result',
    nextStepsTitle: 'What You Should Do Now',
    precautionsTitle: 'Precautions',
    warningSignsTitle: 'Warning Signs to Watch For',
    timeframeLabel: 'Recommended timeframe',
    nonDiagnosticNotice:
      'Symptoms alone cannot establish a medical diagnosis. This guidance is educational, not a confirmed diagnosis.',
    insufficientInfoNotice:
      'Limited symptom details were provided to match a specific pattern.',
    greenNotRuledOutNotice:
      'A Green result does not rule out serious illness—continue monitoring closely.',
    triageMeaning: {
      green: 'No emergency warning signs were reported right now; home care and monitoring may be appropriate.',
      yellow: 'Patient age, risk factors, or symptom patterns need prompt evaluation by a healthcare professional.',
      red: 'Potential emergency warning signs were identified and require immediate medical care.',
    },
    timeframes: {
      green: 'Monitor at home; consult a doctor if symptoms do not improve within 2–3 days or worsen.',
      yellow: 'Consult a qualified doctor or visit a Primary Health Centre today or within 24 hours.',
      red: 'Seek emergency medical attention immediately without delay.',
    },
    clusters: {
      cardiorespiratory_alert: {
        assessment:
          'Breathing difficulty or chest discomfort can be associated with urgent heart or lung conditions requiring immediate evaluation.',
        nextSteps: [
          'Keep the patient seated comfortably upright and loosen tight clothing.',
          'Go to the nearest hospital emergency department immediately.',
        ],
        precautions: [
          'Do not leave the patient alone or force them to walk.',
          'Do not give food or unprescribed medicines.',
        ],
        warningSigns: [
          'Severe shortness of breath or bluish lips/face.',
          'Chest pain spreading to the arm, neck, jaw, or back.',
          'Fainting, confusion, or heavy cold sweating.',
        ],
      },
      neurological_alert: {
        assessment:
          'Unconsciousness, seizures, or severe dizziness may indicate an urgent neurological event needing immediate medical assessment.',
        nextSteps: [
          'Place the patient safely on their side in an open space.',
          'Call 108 or 112 immediately for emergency transport.',
        ],
        precautions: [
          'Never put water, spoons, or any object into the mouth during a seizure.',
          'Protect the head with soft cloth.',
        ],
        warningSigns: [
          'Repeated seizures or failure to regain consciousness.',
          'Slurred speech or sudden weakness on one side of the face or body.',
        ],
      },
      maternal_obstetric: {
        assessment:
          'Symptoms during pregnancy or the recent postpartum period require careful clinical review to protect both mother and baby.',
        nextSteps: [
          'Contact your nearest Primary Health Centre, hospital, or ASHA/ANM worker promptly.',
          'Carry the Mother and Child Protection (MCP) card if available.',
        ],
        precautions: [
          'Rest adequately and stay hydrated with clean water.',
          'Do not take any medicines without a qualified doctor’s advice.',
        ],
        warningSigns: [
          'Vaginal bleeding, severe abdominal pain, or severe headache.',
          'Blurred vision, sudden swelling of face/hands, or high fever.',
        ],
      },
      fever_respiratory: {
        assessment:
          'Fever, cough, or throat symptoms are commonly seen in viral or respiratory infections, which a doctor can evaluate if persistent.',
        nextSteps: [
          'Ensure adequate rest and clean fluids.',
          'See a doctor if fever or cough lasts more than 2–3 days or worsens.',
        ],
        precautions: [
          'Drink boiled or clean water and eat light, nutritious food.',
          'Avoid self-medicating without medical advice.',
        ],
        warningSigns: [
          'Difficulty breathing, fast breathing, or chest pain.',
          'Inability to drink fluids or extreme drowsiness.',
        ],
      },
      gastrointestinal: {
        assessment:
          'Vomiting, diarrhea, or abdominal pain may be associated with stomach infection or dehydration.',
        nextSteps: [
          'Offer small, frequent sips of clean water or ORS solution.',
          'Visit a health centre promptly if vomiting or loose motions continue.',
        ],
        precautions: [
          'Avoid uncovered street food and wash hands thoroughly with soap.',
          'Watch closely for signs of dehydration.',
        ],
        warningSigns: [
          'Inability to keep any fluids down or very dry mouth/little urine.',
          'Blood in stool, severe stomach pain, or sunken eyes.',
        ],
      },
      general_other: {
        assessment:
          'An in-person evaluation by a qualified healthcare professional is the safest way to understand these symptoms.',
        nextSteps: [
          'Rest and monitor how the symptoms change over time.',
          'Visit a nearby health centre if discomfort persists or worsens.',
        ],
        precautions: [
          'Stay hydrated with clean water and avoid unprescribed medicines.',
          'Keep checking the patient regularly.',
        ],
        warningSigns: [
          'Breathing difficulty, chest pain, fainting, or seizures.',
          'Rapidly worsening symptoms.',
        ],
      },
    },
  },
  report: {
    patientReportedSection: 'Patient-Reported Information',
    systemAssessmentSection: 'System-Generated Triage & Guidance',
    mainComplaintLabel: 'Main complaint',
    medicalHistoryLabel: 'Relevant medical history',
    findingsLabel: 'Important findings',
    positiveFindingsLabel: 'Positive / risk findings',
    negativeFindingsLabel: 'Negative findings reported',
    guidanceProvidedLabel: 'Guidance provided',
    nextStepsLabel: 'Recommended next steps',
    notOfficialRecordNotice:
      'This handover summary is for educational assistance only and is NOT an official medical diagnosis or clinical record.',
    noneReported: 'None reported',
  },
  facilities: {
    sectionTitle: 'Find Karnataka Public Healthcare Facilities',
    sectionSubtitle:
      'Browse PHCs, CHCs, Taluk Hospitals, and District Hospitals published on official Karnataka district portals.',
    redEmergencyNotice:
      'In an emergency, call 108 / 112 or go to the nearest emergency hospital immediately. Browsing this directory does not replace emergency services.',
    openButton: 'Explore Nearby Facilities',
    hideButton: 'Hide Facilities',
    loadingLabel: 'Loading facility directory…',
    districtLabel: 'District',
    allDistricts: 'All Districts',
    talukLabel: 'Taluk / Locality',
    allTaluks: 'All Taluks',
    typeLabel: 'Facility Type',
    allTypes: 'All Types',
    searchPlaceholder: 'Search by facility name…',
    useLocationButton: 'Sort by nearby location (optional)',
    locationDeniedNotice:
      'Location permission was denied. Please select your district and taluk manually below.',
    locationUnavailableNotice:
      'Location services are unavailable on this device. Please select your district manually.',
    locationGrantedNotice:
      'Location access granted. Facilities with verified coordinates are sorted by approximate distance.',
    approxDistanceLabel: 'Approx. distance',
    callButton: 'Call',
    phoneUnavailable: 'Phone number not available',
    directionsButton: 'Directions (Maps)',
    addressUnavailable: 'Detailed street address not available',
    sourceLabel: 'Source',
    verifiedDateLabel: 'Retrieved',
    emptyResults: 'No facilities match your selected filters.',
    staticDataNotice:
      'Note: This directory uses static public government records and does not show real-time bed availability, doctor schedules, or opening hours.',
  },
  reassessment: {
    buttonLabel: 'Follow-Up / Reassess',
    title: 'Symptom Follow-Up & Reassessment',
    subtitle:
      'You are updating an existing consultation. Your original patient profile is preserved.',
    localStorageNotice:
      'Consultation history is stored locally on this device only and is not automatically sent to a doctor or hospital.',
    originalLabel: 'Original Consultation',
    redEmergencyTopNotice:
      'Your previous assessment was RED (Emergency). Even if symptoms feel better, emergency medical evaluation remains essential—call 108 / 112 immediately.',
    trendQuestion: 'How are the symptoms now?',
    trendImproved: 'Improved',
    trendUnchanged: 'Unchanged',
    trendWorsened: 'Worsened',
    newSymptomsLabel: 'Any new symptoms since the last check? (Optional)',
    newSymptomsPlaceholder: 'e.g. New breathing trouble, dizziness, or rash…',
    consultedDoctorLabel: 'Have you already consulted a healthcare professional?',
    criticalCheckTitle: 'Critical Safety Check',
    pregnancyWarningQuestion:
      'Have any pregnancy-related warning signs appeared (bleeding, severe abdominal pain, swelling, or blurred vision)?',
    submitButton: 'Submit Reassessment',
    cancelButton: 'Cancel',
    resultTitle: 'Updated Reassessment Result',
    historySectionTitle: 'Follow-Up & Reassessment History',
    followUpEntryLabel: 'Follow-Up',
    noFollowUpsYet: 'No follow-ups recorded yet.',
    redProtectedReason:
      'Previous RED emergency outcome cannot be automatically downgraded; immediate medical evaluation remains necessary.',
    yellowProtectedReason:
      'Previous YELLOW outcome is not automatically downgraded on improvement alone; medical review is still advised.',
    worsenedReason: 'Symptoms were reported as worsened during follow-up.',
    newSymptomsReason: 'New symptoms were reported since the original consultation.',
    pregnancyWarningReason:
      'Pregnancy-related warning signs were reported or could not be ruled out.',
  },
  ashaMode: {
    modeSelectorLabel: 'Select Consultation Mode',
    patientModeLabel: 'Patient Mode',
    patientModeDesc: 'For patients or family members using RogMit directly',
    ashaModeLabel: 'ASHA / ANM Assisted Mode',
    ashaModeDesc: 'For community healthcare workers assisting a patient',
    activeBanner:
      'ASHA / ANM Assisted Mode active — recording information with or on behalf of the patient.',
    returnToPatientMode: 'Return to Patient Mode',
    clinicalJudgmentNotice:
      'RogMit assists consultation workflow and does not replace a healthcare worker’s or doctor’s clinical judgment.',
    reviewAnswersTitle: 'Review Patient Answers Before Assessment',
    reviewAnswersSubtitle: 'Tap Edit on any question to correct an answer before submitting.',
    editAnswerButton: 'Edit',
    submitAssessmentButton: 'Confirm & View Assessment',
    workerEnteredSection: 'Information Entered by Healthcare Worker',
    workerAssistedTag: 'ASHA / ANM Assisted Consultation',
    consentTitle: 'Privacy & Verbal Consent',
    consentBody:
      'This consultation is stored locally on this device only. It is NOT automatically sent to any hospital, doctor, or external registry.',
    consentCheckboxLabel:
      'Patient or caregiver verbal consent obtained to save this summary locally on this device.',
  },
  closingStage: {
    title: 'Session Complete',
    body: 'Thank you for using RogMit. Always consult a qualified doctor if you have any doubt or if symptoms worsen.',
    newCheckButton: 'Return to Home',
    replayDisclaimerButton: 'Replay Disclaimer',
  },
};
