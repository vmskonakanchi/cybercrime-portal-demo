export interface LanguageOption {
  code: string;
  label: string;
  englishName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en-IN', label: 'English', englishName: 'English' },
  { code: 'hi-IN', label: 'हिन्दी', englishName: 'Hindi' },
  { code: 'te-IN', label: 'తెలుగు', englishName: 'Telugu' },
  { code: 'ta-IN', label: 'தமிழ்', englishName: 'Tamil' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ', englishName: 'Kannada' },
  { code: 'ml-IN', label: 'മലയാളം', englishName: 'Malayalam' },
  { code: 'mr-IN', label: 'मराठी', englishName: 'Marathi' },
  { code: 'bn-IN', label: 'বাংলা', englishName: 'Bengali' },
  { code: 'gu-IN', label: 'ગુજરાતી', englishName: 'Gujarati' },
  { code: 'pa-IN', label: 'ਪੰਜਾਬੀ', englishName: 'Punjabi' },
  { code: 'od-IN', label: 'ଓଡ଼ିଆ', englishName: 'Odia' },
];

export const SUPPORTED_LANGUAGES = [...LANGUAGE_OPTIONS.map((l) => l.code), 'or-IN'];

export function normalizeLang(code?: string | null): string {
  if (!code) return 'en-IN';
  const normalized = code === 'or-IN' ? 'od-IN' : code;
  return LANGUAGE_OPTIONS.some((l) => l.code === normalized) ? normalized : 'en-IN';
}

export function getLanguageName(code: string): string {
  const norm = normalizeLang(code);
  return LANGUAGE_OPTIONS.find((l) => l.code === norm)?.englishName || 'English';
}

export interface UiStrings {
  brand: string;
  navReport: string;
  navTrack: string;
  footerDisclaimer: string;
  keyNotSetBanner: string;
  landingTitle: string;
  landingLede: string;
  registerComplaintBtn: string;
  registerComplaintDesc: string;
  trackComplaintBtn: string;
  trackComplaintDesc: string;
  autoDetectLabel: string;
  changeLanguageBtn: string;
  chooseLanguageLabel: string;
  heroBadge: string;
  heroTitle: string;
  heroLede: string;
  openPrompt: string;
  tapToSpeak: string;
  tapToStop: string;
  microphoneLabel: string;
  startingMic: string;
  processing: string;
  speaking: string;
  transcribing: string;
  extracting: string;
  orTypeLabel: string;
  textPlaceholder: string;
  submitTextBtn: string;
  heardHeading: string;
  confirmHeading: string;
  confirmHint: string;
  fieldVoiceHint: string;
  hearSummaryBtn: string;
  clarificationBadge: string;
  continueToEvidenceBtn: string;
  skipClarificationBtn: string;
  addMoreDetailsBtn: string;
  startOverBtn: string;
  notProvided: string;
  fields: {
    complainant: string;
    fullName: string;
    mobile: string;
    incident: string;
    dateTime: string;
    platformOrApp: string;
    subcategory: string;
    narrative: string;
    suspect: string;
    suspectName: string;
    suspectPhone: string;
    suspectUpi: string;
    suspectBank: string;
    suspectWebsite: string;
    transactions: string;
    amountInr: string;
    mode: string;
    transactionId: string;
    fromAccountLast4: string;
    toAccountOrUpi: string;
  };
  evidence: {
    title: string;
    prompt: string;
    hearQuestion: string;
    takePhoto: string;
    uploadFile: string;
    yourEvidence: string;
    empty: string;
    noCaption: string;
    describeByVoice: string;
    listeningTapStop: string;
    remove: string;
    readingReceipt: string;
    receiptReadDone: string;
    receiptReadError: string;
    continueReview: string;
    backToStory: string;
  };
  review: {
    title: string;
    subtitle: string;
    addTransaction: string;
    removeTransaction: string;
    evidenceCountSuffix: string;
    continueSubmit: string;
  };
  submit: {
    title: string;
    otpHint: string;
    enterOtp: string;
    submitBtn: string;
    submittedTitle: string;
    ackLabel: string;
    downloadPdf: string;
    downloadText: string;
    trackBtn: string;
    preparing: string;
  };
  track: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchBtn: string;
    recentHeading: string;
    noComplaints: string;
    notFound: string;
    statusLabel: string;
    filedAt: string;
    evidenceCount: string;
    timelineHeading: string;
    advanceDemoStatus: string;
    statuses: {
      submitted: string;
      under_review: string;
      bank_hold_requested: string;
      resolved: string;
    };
  };
}

const EN: UiStrings = {
  brand: 'Voice Cyber Complaints',
  navReport: 'Report Fraud',
  navTrack: 'Track Complaint',
  footerDisclaimer: 'Prototype for hackathon demo — all data is mock and synthetic. Not connected to cybercrime.gov.in.',
  keyNotSetBanner: 'Running without live AI keys (key not set). Voice/AI buttons will show "key not set"; text input, attachments, review, PDF export, and tracking still work.',
  landingTitle: 'Cybercrime Complaint Portal',
  landingLede: 'File a fraud complaint by voice in your own language, or track an existing complaint.',
  registerComplaintBtn: '🎙️ Register Complaint',
  registerComplaintDesc: 'Tap once and speak in any Indian language — we detect it automatically.',
  trackComplaintBtn: '🔍 Track Complaint',
  trackComplaintDesc: 'Check status, timeline, and download your complaint PDF.',
  autoDetectLabel: 'Auto-detect language',
  changeLanguageBtn: 'Change language',
  chooseLanguageLabel: 'Choose your language',
  heroBadge: 'Voice-first complaint',
  heroTitle: 'Speak freely in your language.',
  heroLede: 'No forms, no language setup. Just tap the mic and tell us what happened — we detect your language automatically and ask only if details are missing.',
  openPrompt: 'Please tell me what happened — when it happened, how much money was lost, how you paid, and anything you know about the person.',
  tapToSpeak: '🎙️ Tap to speak in your language',
  tapToStop: '🔴 Tap to stop',
  microphoneLabel: 'Microphone',
  startingMic: '⏳ Starting mic...',
  processing: '⏳ Understanding...',
  speaking: '🔊 Speaking...',
  transcribing: 'Transcribing your voice...',
  extracting: 'Understanding details...',
  orTypeLabel: 'Or type / paste what happened (great if mic is unavailable)',
  textPlaceholder: 'Describe the fraud in your language...',
  submitTextBtn: 'Extract details',
  heardHeading: 'What you said',
  confirmHeading: 'Please check if we understood correctly',
  confirmHint: 'Review these details in your language, or answer the follow-up if needed.',
  fieldVoiceHint: 'Tap 🎙️ next to any field to add or update it by voice.',
  hearSummaryBtn: '🔊 Hear summary',
  clarificationBadge: 'Quick clarification',
  continueToEvidenceBtn: 'Looks right — Upload receipts →',
  skipClarificationBtn: 'Skip & upload receipts →',
  addMoreDetailsBtn: '🎙️ Add or correct details',
  startOverBtn: 'Start over',
  notProvided: 'Not provided',
  fields: {
    complainant: 'Your Details',
    fullName: 'Full name',
    mobile: 'Mobile number',
    incident: 'Incident Details',
    dateTime: 'Date and time',
    platformOrApp: 'App / platform',
    subcategory: 'Fraud type',
    narrative: 'What happened',
    suspect: 'Suspect Details',
    suspectName: 'Name',
    suspectPhone: 'Phone number',
    suspectUpi: 'UPI ID',
    suspectBank: 'Bank account',
    suspectWebsite: 'Website / profile',
    transactions: 'Transactions',
    amountInr: 'Amount (₹)',
    mode: 'Payment mode',
    transactionId: 'Transaction / UTR ID',
    fromAccountLast4: 'From account (last 4)',
    toAccountOrUpi: 'Paid to (UPI / account)',
  },
  evidence: {
    title: 'Upload Transaction Receipts & Screenshots',
    prompt: 'Upload payment receipts or screenshots. We will read amounts, UPI IDs, and UTR numbers automatically.',
    hearQuestion: '🔊 Hear instructions',
    takePhoto: '📷 Take a photo',
    uploadFile: '📎 Upload image or PDF',
    yourEvidence: 'Your attached receipts & screenshots',
    empty: 'No receipts attached yet.',
    noCaption: 'No description yet.',
    describeByVoice: '🎙️ Describe by voice',
    listeningTapStop: '🔴 Listening... tap to stop',
    remove: 'Remove',
    readingReceipt: 'Reading receipt…',
    receiptReadDone: 'Receipt read and transaction fields updated.',
    receiptReadError: 'Could not read receipt automatically.',
    continueReview: 'Continue to review →',
    backToStory: '← Back to story',
  },
  review: {
    title: 'Review your complaint',
    subtitle: 'Fix anything that looks wrong. You can edit everything in your own language; the official PDF will be generated in English.',
    addTransaction: '+ Add transaction',
    removeTransaction: 'Remove transaction',
    evidenceCountSuffix: 'evidence file(s) attached.',
    continueSubmit: 'Continue to verify & submit →',
  },
  submit: {
    title: 'Verify & submit complaint',
    otpHint: 'Demo OTP for this prototype:',
    enterOtp: 'Enter 4-digit OTP',
    submitBtn: 'Submit complaint',
    submittedTitle: 'Complaint submitted',
    ackLabel: 'Your acknowledgement number is',
    downloadPdf: '⬇️ Download English PDF',
    downloadText: '⬇️ Download text draft',
    trackBtn: '🔍 Track this complaint',
    preparing: 'Preparing PDF…',
  },
  track: {
    title: 'Track your complaint',
    subtitle: 'Enter your acknowledgement ID (e.g. CMP-XXXXXX) to check status, timeline, and download your complaint.',
    searchPlaceholder: 'CMP-XXXXXX',
    searchBtn: 'Track status',
    recentHeading: 'Recently filed complaints',
    noComplaints: 'No complaints filed yet.',
    notFound: 'No complaint found with that acknowledgement ID.',
    statusLabel: 'Current status',
    filedAt: 'Filed on',
    evidenceCount: 'Evidence items',
    timelineHeading: 'Status timeline',
    advanceDemoStatus: 'Simulate next status step (demo)',
    statuses: {
      submitted: 'Complaint Submitted',
      under_review: 'AI Triage & Receipt Verification',
      bank_hold_requested: 'Bank / UPI Freeze Requested',
      resolved: 'Case Action Completed',
    },
  },
};

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends Record<string, any> ? DeepPartial<T[K]> : T[K];
};

const TRANSLATIONS: Record<string, DeepPartial<UiStrings>> = {
  'en-IN': EN,
  'hi-IN': {
    brand: 'आवाज़ साइबर शिकायत',
    navReport: 'शिकायत दर्ज करें',
    navTrack: 'शिकायत ट्रैक करें',
    footerDisclaimer: 'हैकथॉन डेमो प्रोटोटाइप — सभी डेटा नकली है। cybercrime.gov.in से जुड़ा नहीं है।',
    keyNotSetBanner: 'लाइव AI कुंजी सेट नहीं है (key not set)। आप टेक्स्ट, रसीद अटैचमेंट, समीक्षा, PDF और ट्रैकिंग का उपयोग कर सकते हैं।',
    landingTitle: 'साइबर अपराध शिकायत पोर्टल',
    landingLede: 'अपनी भाषा में बोलकर शिकायत दर्ज करें, या पहले से दर्ज शिकायत की स्थिति देखें।',
    registerComplaintBtn: '🎙️ शिकायत दर्ज करें',
    registerComplaintDesc: 'एक बार दबाएं और अपनी किसी भी भारतीय भाषा में बोलें।',
    trackComplaintBtn: '🔍 शिकायत ट्रैक करें',
    trackComplaintDesc: 'स्थिति, टाइमलाइन देखें और शिकायत PDF डाउनलोड करें।',
    autoDetectLabel: 'भाषा अपने आप पहचानें',
    changeLanguageBtn: 'भाषा बदलें',
    chooseLanguageLabel: 'अपनी भाषा चुनें',
    heroBadge: 'बोलकर शिकायत दर्ज करें',
    heroTitle: 'अपनी भाषा में बताइए, क्या हुआ।',
    heroLede: 'कोई लंबा फॉर्म नहीं, कोई तय सवाल नहीं। बस अपनी बात बोलिए — जरूरी बात छूटी हो तभी AI एक छोटा सवाल पूछेगा।',
    openPrompt: 'कृपया बताइए क्या हुआ — कब हुआ, कितने पैसे गए, कैसे भुगतान किया और उस व्यक्ति के बारे में क्या जानते हैं।',
    tapToSpeak: '🎙️ बोलने के लिए दबाएं',
    tapToStop: '🔴 रोकने के लिए दबाएं',
    microphoneLabel: 'माइक्रोफ़ोन',
    startingMic: '⏳ माइक चालू हो रहा है...',
    processing: '⏳ समझा जा रहा है...',
    speaking: '🔊 बोल रहा है...',
    transcribing: 'आपकी आवाज़ लिखी जा रही है...',
    extracting: 'विवरण निकाले जा रहे हैं...',
    orTypeLabel: 'या नीचे लिखें / पेस्ट करें (यदि माइक उपलब्ध नहीं है)',
    textPlaceholder: 'अपनी भाषा में घटना लिखें...',
    submitTextBtn: 'विवरण निकालें',
    heardHeading: 'आपने जो कहा',
    confirmHeading: 'कृपया जांचें कि हमने सही समझा या नहीं',
    confirmHint: 'अपनी भाषा में विवरण जांचें, या आगे बढ़ें।',
    fieldVoiceHint: 'किसी भी फ़ील्ड में बोलकर जोड़ने या बदलने के लिए 🎙️ दबाएं।',
    hearSummaryBtn: '🔊 सारांश सुनें',
    clarificationBadge: 'एक छोटा सवाल',
    continueToEvidenceBtn: 'सब सही है — रसीद अपलोड करें →',
    skipClarificationBtn: 'छोड़ें और रसीद अपलोड करें →',
    addMoreDetailsBtn: '🎙️ और जानकारी जोड़ें',
    startOverBtn: 'फिर से शुरू करें',
    notProvided: 'उपलब्ध नहीं',
    fields: {
      complainant: 'आपकी जानकारी',
      fullName: 'पूरा नाम',
      mobile: 'मोबाइल नंबर',
      incident: 'घटना का विवरण',
      dateTime: 'तारीख और समय',
      platformOrApp: 'ऐप / वेबसाइट',
      subcategory: 'धोखाधड़ी का प्रकार',
      narrative: 'क्या हुआ',
      suspect: 'संदिग्ध की जानकारी',
      suspectName: 'नाम',
      suspectPhone: 'फोन नंबर',
      suspectUpi: 'UPI ID',
      suspectBank: 'बैंक खाता',
      suspectWebsite: 'वेबसाइट / प्रोफ़ाइल',
      transactions: 'लेनदेन',
      amountInr: 'राशि (₹)',
      mode: 'भुगतान का तरीका',
      transactionId: 'ट्रांजैक्शन / UTR ID',
      fromAccountLast4: 'आपका खाता (अंतिम 4 अंक)',
      toAccountOrUpi: 'भुगतान प्राप्तकर्ता (UPI / खाता)',
    },
    evidence: {
      title: 'रसीद और स्क्रीनशॉट अपलोड करें',
      prompt: 'भुगतान की रसीद या स्क्रीनशॉट अपलोड करें। राशि, UPI ID और UTR अपने आप पढ़ लिए जाएंगे।',
      hearQuestion: '🔊 निर्देश सुनें',
      takePhoto: '📷 फ़ोटो लें',
      uploadFile: '📎 इमेज या PDF अपलोड करें',
      yourEvidence: 'जोड़ी गई रसीदें',
      empty: 'अभी कोई रसीद नहीं जोड़ी गई।',
      noCaption: 'अभी कोई विवरण नहीं।',
      describeByVoice: '🎙️ बोलकर बताएं',
      listeningTapStop: '🔴 सुन रहा है... रोकने के लिए दबाएं',
      remove: 'हटाएं',
      readingReceipt: 'रसीद पढ़ी जा रही है…',
      receiptReadDone: 'रसीद पढ़ी गई और विवरण भरे गए।',
      receiptReadError: 'रसीद अपने आप नहीं पढ़ी जा सकी।',
      continueReview: 'समीक्षा के लिए आगे बढ़ें →',
      backToStory: '← विवरण पर वापस जाएं',
    },
    review: {
      title: 'अपनी शिकायत की समीक्षा करें',
      subtitle: 'कुछ गलत हो तो सुधारें। आधिकारिक PDF अंग्रेजी में बनेगी।',
      addTransaction: '+ लेनदेन जोड़ें',
      removeTransaction: 'लेनदेन हटाएं',
      evidenceCountSuffix: 'साक्ष्य फ़ाइल(लें) संलग्न।',
      continueSubmit: 'सत्यापन और सबमिट पर जाएं →',
    },
    submit: {
      title: 'सत्यापित करें और सबमिट करें',
      otpHint: 'प्रोटोटाइप डेमो OTP:',
      enterOtp: '4 अंकों का OTP दर्ज करें',
      submitBtn: 'शिकायत सबमिट करें',
      submittedTitle: 'शिकायत दर्ज हो गई',
      ackLabel: 'आपका पावती नंबर है',
      downloadPdf: '⬇️ अंग्रेजी PDF डाउनलोड करें',
      downloadText: '⬇️ टेक्स्ट ड्राफ्ट डाउनलोड करें',
      trackBtn: '🔍 शिकायत ट्रैक करें',
      preparing: 'PDF बन रही है…',
    },
    track: {
      title: 'अपनी शिकायत ट्रैक करें',
      subtitle: 'स्थिति देखने और PDF डाउनलोड करने के लिए पावती नंबर (जैसे CMP-XXXXXX) दर्ज करें।',
      searchPlaceholder: 'CMP-XXXXXX',
      searchBtn: 'स्थिति देखें',
      recentHeading: 'हाल की शिकायतें',
      noComplaints: 'अभी कोई शिकायत दर्ज नहीं है।',
      notFound: 'इस पावती नंबर की कोई शिकायत नहीं मिली।',
      statusLabel: 'वर्तमान स्थिति',
      filedAt: 'दर्ज तिथि',
      evidenceCount: 'संलग्न साक्ष्य',
      timelineHeading: 'स्थिति टाइमलाइन',
      advanceDemoStatus: 'अगला चरण दिखाएं (डेमो)',
      statuses: {
        submitted: 'शिकायत दर्ज',
        under_review: 'AI जांच एवं रसीद सत्यापन',
        bank_hold_requested: 'बैंक / UPI होल्ड अनुरोधित',
        resolved: 'कार्रवाई पूर्ण',
      },
    },
  },
  'te-IN': {
    brand: 'వాయిస్ సైబర్ ఫిర్యాదులు',
    navReport: 'ఫిర్యాదు నమోదు',
    navTrack: 'ఫిర్యాదు ట్రాక్',
    footerDisclaimer: 'హ్యాకథాన్ డెమో ప్రోటోటైప్ — డేటా అంతా నమూనా మాత్రమే. cybercrime.gov.in కు అనుసంధానించబడలేదు.',
    keyNotSetBanner: 'లైవ్ AI కీ సెట్ చేయబడలేదు (key not set). మీరు టెక్స్ట్ నమోదు, రసీదు అటాచ్, సమీక్ష, PDF మరియు ట్రాకింగ్ ఉపయోగించవచ్చు.',
    landingTitle: 'సైబర్ క్రైమ్ ఫిర్యాదు పోర్టల్',
    landingLede: 'మీ భాషలో మాట్లాడి ఫిర్యాదు నమోదు చేయండి లేదా మీ ఫిర్యాదు స్థితిని ట్రాక్ చేయండి.',
    registerComplaintBtn: '🎙️ ఫిర్యాదు నమోదు చేయండి',
    registerComplaintDesc: 'ఒక్కసారి నొక్కి మీ భాషలో స్వేచ్ఛగా మాట్లాడండి.',
    trackComplaintBtn: '🔍 ఫిర్యాదు ట్రాక్ చేయండి',
    trackComplaintDesc: 'స్థితి, కాలక్రమం చూడండి మరియు PDF డౌన్‌లోడ్ చేయండి.',
    autoDetectLabel: 'భాషను స్వయంచాలకంగా గుర్తించు',
    changeLanguageBtn: 'భాష మార్చండి',
    chooseLanguageLabel: 'మీ భాషను ఎంచుకోండి',
    heroBadge: 'మాట్లాడి ఫిర్యాదు చేయండి',
    heroTitle: 'ఏమి జరిగిందో మీ మాటల్లో చెప్పండి.',
    heroLede: 'పొడవైన ఫారమ్‌లు లేవు, ముందుగా నిర్ణయించిన ప్రశ్నలు లేవు. మీ భాషలో స్వేచ్ఛగా చెప్పండి — ముఖ్యమైన వివరాలు తక్కువైతే మాత్రమే AI అడుగుతుంది.',
    openPrompt: 'దయచేసి ఏమి జరిగిందో చెప్పండి — ఎప్పుడు జరిగింది, ఎంత డబ్బు పోయింది, ఎలా చెల్లించారు, అవతలి వ్యక్తి వివరాలు ఏమైనా తెలుసా.',
    tapToSpeak: '🎙️ మాట్లాడటానికి నొక్కండి',
    tapToStop: '🔴 ఆపడానికి నొక్కండి',
    microphoneLabel: 'మైక్రోఫోన్',
    startingMic: '⏳ మైక్ ప్రారంభమవుతోంది...',
    processing: '⏳ అర్థం చేసుకుంటోంది...',
    speaking: '🔊 మాట్లాడుతోంది...',
    transcribing: 'మీ మాటలను రాస్తోంది...',
    extracting: 'వివరాలను సేకరిస్తోంది...',
    orTypeLabel: 'లేదా కింద టైప్ / పేస్ట్ చేయండి (మైక్ లేకపోతే)',
    textPlaceholder: 'జరిగిన మోసాన్ని తెలుగులో రాయండి...',
    submitTextBtn: 'వివరాలు సేకరించండి',
    heardHeading: 'మీరు చెప్పినది',
    confirmHeading: 'మేము సరిగ్గా అర్థం చేసుకున్నామో నిర్ధారించండి',
    confirmHint: 'ఈ వివరాలను మీ భాషలో సరిచూసుకోండి లేదా అవసరమైన సమాధానం చెప్పండి.',
    fieldVoiceHint: 'ఏదైనా వివరాలను మాటలతో జోడించడానికి లేదా మార్చడానికి పక్కన ఉన్న 🎙️ నొక్కండి.',
    hearSummaryBtn: '🔊 సారాంశం వినండి',
    clarificationBadge: 'చిన్న స్పష్టత ప్రశ్న',
    continueToEvidenceBtn: 'వివరాలు సరైనవే — రసీదులు అప్‌లోడ్ చేయండి →',
    skipClarificationBtn: 'దాటవేసి రసీదులు అప్‌లోడ్ చేయండి →',
    addMoreDetailsBtn: '🎙️ మరిన్ని వివరాలు జోడించండి',
    startOverBtn: 'మళ్లీ ప్రారంభించండి',
    notProvided: 'అందించలేదు',
    fields: {
      complainant: 'మీ వివరాలు',
      fullName: 'పూర్తి పేరు',
      mobile: 'మొబైల్ నంబర్',
      incident: 'ఘటన వివరాలు',
      dateTime: 'తేదీ మరియు సమయం',
      platformOrApp: 'యాప్ / వెబ్‌సైట్',
      subcategory: 'మోసం రకం',
      narrative: 'ఏమి జరిగింది',
      suspect: 'మోసగాడి వివరాలు',
      suspectName: 'పేరు',
      suspectPhone: 'ఫోన్ నంబర్',
      suspectUpi: 'UPI ID',
      suspectBank: 'బ్యాంక్ ఖాతా',
      suspectWebsite: 'వెబ్‌సైట్ / ప్రొఫైల్',
      transactions: 'లావాదేవీలు',
      amountInr: 'మొత్తం (₹)',
      mode: 'చెల్లింపు విధానం',
      transactionId: 'లావాదేవీ / UTR ID',
      fromAccountLast4: 'మీ ఖాతా (చివరి 4 అంకెలు)',
      toAccountOrUpi: 'డబ్బు అందుకున్న వారు (UPI / ఖాతా)',
    },
    evidence: {
      title: 'లావాదేవీ రసీదులు & స్క్రీన్‌షాట్‌లు అప్‌లోడ్ చేయండి',
      prompt: 'చెల్లింపు రసీదులు లేదా స్క్రీన్‌షాట్‌లు అప్‌లోడ్ చేయండి. మొత్తం, UPI ID మరియు UTR వివరాలను మేము స్వయంచాలకంగా చదువుతాము.',
      hearQuestion: '🔊 సూచనలు వినండి',
      takePhoto: '📷 ఫోటో తీయండి',
      uploadFile: '📎 చిత్రం లేదా PDF అప్‌లోడ్ చేయండి',
      yourEvidence: 'మీరు జతచేసిన ఆధారాలు',
      empty: 'ఇంకా రసీదులు జతచేయలేదు.',
      noCaption: 'వివరణ ఇంకా లేదు.',
      describeByVoice: '🎙️ మాటలతో వివరించండి',
      listeningTapStop: '🔴 వింటోంది... ఆపడానికి నొక్కండి',
      remove: 'తొలగించండి',
      readingReceipt: 'రసీదు చదువుతోంది…',
      receiptReadDone: 'రసీదు చదవబడింది మరియు వివరాలు పూరించబడ్డాయి.',
      receiptReadError: 'రసీదు స్వయంచాలకంగా చదవలేకపోయాము.',
      continueReview: 'సమీక్షకు వెళ్లండి →',
      backToStory: '← కథనానికి తిరిగి వెళ్లండి',
    },
    review: {
      title: 'మీ ఫిర్యాదును సమీక్షించండి',
      subtitle: 'తప్పుగా ఉన్న వివరాలను సరిదిద్దండి. అధికారిక PDF ఆంగ్లంలో రూపొందించబడుతుంది.',
      addTransaction: '+ లావాదేవీ జోడించండి',
      removeTransaction: 'లావాదేవీ తొలగించండి',
      evidenceCountSuffix: 'ఆధార ఫైల్(లు) జతచేయబడ్డాయి.',
      continueSubmit: 'ధృవీకరణ & సమర్పణకు వెళ్లండి →',
    },
    submit: {
      title: 'ధృవీకరించి సమర్పించండి',
      otpHint: 'ఈ ప్రోటోటైప్ డెమో OTP:',
      enterOtp: '4 అంకెల OTP నమోదు చేయండి',
      submitBtn: 'ఫిర్యాదు సమర్పించండి',
      submittedTitle: 'ఫిర్యాదు సమర్పించబడింది',
      ackLabel: 'మీ రసీదు / అక్నాలెడ్జ్‌మెంట్ నంబర్',
      downloadPdf: '⬇️ ఆంగ్ల PDF డౌన్‌లోడ్ చేయండి',
      downloadText: '⬇️ టెక్స్ట్ డ్రాఫ్ట్ డౌన్‌లోడ్',
      trackBtn: '🔍 ఫిర్యాదు ట్రాక్ చేయండి',
      preparing: 'PDF సిద్ధమవుతోంది…',
    },
    track: {
      title: 'మీ ఫిర్యాదును ట్రాక్ చేయండి',
      subtitle: 'స్థితిని చూడటానికి మీ అక్నాలెడ్జ్‌మెంట్ ID (ఉదా. CMP-XXXXXX) నమోదు చేయండి.',
      searchPlaceholder: 'CMP-XXXXXX',
      searchBtn: 'స్థితిని చూడండి',
      recentHeading: 'ఇటీవల నమోదైన ఫిర్యాదులు',
      noComplaints: 'ఇంకా ఫిర్యాదులు నమోదు కాలేదు.',
      notFound: 'ఆ ID తో ఫిర్యాదు కనుగొనబడలేదు.',
      statusLabel: 'ప్రస్తుత స్థితి',
      filedAt: 'నమోదు తేదీ',
      evidenceCount: 'జతచేసిన ఆధారాలు',
      timelineHeading: 'స్థితి కాలక్రమం',
      advanceDemoStatus: 'తదుపరి దశను చూపించు (డెమో)',
      statuses: {
        submitted: 'ఫిర్యాదు నమోదైంది',
        under_review: 'AI పరిశీలన & రసీదు ధృవీకరణ',
        bank_hold_requested: 'బ్యాంక్ / UPI హోల్డ్ అభ్యర్థించబడింది',
        resolved: 'చర్య పూర్తయింది',
      },
    },
  },
  'ta-IN': {
    brand: 'குரல் சைபர் புகார்கள்',
    navReport: 'புகார் பதிவு',
    navTrack: 'புகாரை கண்காணிக்க',
    chooseLanguageLabel: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்',
    heroTitle: 'என்ன நடந்தது என்பதை உங்கள் வார்த்தைகளில் சொல்லுங்கள்.',
    heroLede: 'நீண்ட படிவங்கள் இல்லை. உங்கள் மொழியில் பேசுங்கள் — முக்கிய விவரம் விடுபட்டால் மட்டுமே AI கேட்கும்.',
    openPrompt: 'என்ன நடந்தது என்று சொல்லுங்கள் — எப்போது நடந்தது, எவ்வளவு பணம் இழந்தீர்கள், எப்படி செலுத்தினீர்கள்.',
    tapToSpeak: '🎙️ பேச தட்டவும்',
    tapToStop: '🔴 நிறுத்த தட்டவும்',
    orTypeLabel: 'அல்லது கீழே தட்டச்சு செய்யுங்கள்',
    submitTextBtn: 'விவரங்களை எடு',
    heardHeading: 'நீங்கள் சொன்னது',
    confirmHeading: 'நாங்கள் சரியாகப் புரிந்துகொண்டோமா எனச் சரிபார்க்கவும்',
    hearSummaryBtn: '🔊 சுருக்கத்தைக் கேளுங்கள்',
    continueToEvidenceBtn: 'சரியாக உள்ளது — ரசீதுகளை பதிவேற்றவும் →',
    skipClarificationBtn: 'தவிர்த்து ரசீது பதிவேற்றவும் →',
    startOverBtn: 'மீண்டும் தொடங்கு',
    notProvided: 'வழங்கப்படவில்லை',
    track: { ...EN.track, title: 'உங்கள் புகாரை கண்காணிக்கவும்', searchBtn: 'நிலையைப் பார்' },
  },
  'kn-IN': {
    brand: 'ಧ್ವನಿ ಸೈಬರ್ ದೂರುಗಳು',
    navReport: 'ದೂರು ದಾಖಲಿಸಿ',
    navTrack: 'ದೂರು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    chooseLanguageLabel: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    heroTitle: 'ಏನಾಯಿತು ಎಂಬುದನ್ನು ನಿಮ್ಮದೇ ಮಾತುಗಳಲ್ಲಿ ಹೇಳಿ.',
    heroLede: 'ಉದ್ದದ ಫಾರ್ಮ್ ಇಲ್ಲ. ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ — ಮುಖ್ಯ ವಿವರ ಬೇಕಾದರೆ ಮಾತ್ರ AI ಕೇಳುತ್ತದೆ.',
    openPrompt: 'ಏನಾಯಿತು ಎಂದು ಹೇಳಿ — ಯಾವಾಗ ಆಯಿತು, ಎಷ್ಟು ಹಣ ಕಳೆದುಕೊಂಡಿರಿ, ಹೇಗೆ ಪಾವತಿಸಿದಿರಿ.',
    tapToSpeak: '🎙️ ಮಾತನಾಡಲು ಒತ್ತಿರಿ',
    tapToStop: '🔴 ನಿಲ್ಲಿಸಲು ಒತ್ತಿರಿ',
    orTypeLabel: 'ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ',
    submitTextBtn: 'ವಿವರ ಪಡೆಯಿರಿ',
    heardHeading: 'ನೀವು ಹೇಳಿದ್ದು',
    confirmHeading: 'ನಾವು ಸರಿಯಾಗಿ ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೇವೆಯೇ ಪರಿಶೀಲಿಸಿ',
    hearSummaryBtn: '🔊 ಸಾರಾಂಶ ಕೇಳಿ',
    continueToEvidenceBtn: 'ಸರಿ ಇದೆ — ರಶೀದಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ →',
    skipClarificationBtn: 'ಬಿಟ್ಟು ರಶೀದಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ →',
    startOverBtn: 'ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ',
    notProvided: 'ನೀಡಲಾಗಿಲ್ಲ',
    track: { ...EN.track, title: 'ನಿಮ್ಮ ದೂರನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ', searchBtn: 'ಸ್ಥಿತಿ ನೋಡಿ' },
  },
  'ml-IN': {
    brand: 'വോയ്സ് സൈബർ പരാതികൾ',
    navReport: 'പരാതി നൽകുക',
    navTrack: 'പരാതി ട്രാക്ക് ചെയ്യുക',
    chooseLanguageLabel: 'നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക',
    heroTitle: 'എന്താണ് സംഭവിച്ചതെന്ന് സ്വന്തം വാക്കുകളിൽ പറയൂ.',
    openPrompt: 'എന്താണ് സംഭവിച്ചതെന്ന് പറയൂ — എപ്പോൾ, എത്ര പണം നഷ്ടപ്പെട്ടു, എങ്ങനെ അയച്ചു.',
    tapToSpeak: '🎙️ സംസാരിക്കാൻ അമർത്തുക',
    tapToStop: '🔴 നിർത്താൻ അമർത്തുക',
    confirmHeading: 'ഞങ്ങൾ ശരിയായി മനസ്സിലാക്കിയോ എന്ന് പരിശോധിക്കുക',
    hearSummaryBtn: '🔊 സംഗ്രഹം കേൾക്കുക',
    continueToEvidenceBtn: 'ശരിയാണ് — രസീതുകൾ അപ്‌ലോഡ് ചെയ്യുക →',
    skipClarificationBtn: 'ഒഴിവാക്കി രസീത് അപ്‌ലോഡ് ചെയ്യുക →',
    startOverBtn: 'വീണ്ടും തുടങ്ങുക',
    notProvided: 'നൽകിയിട്ടില്ല',
  },
  'mr-IN': {
    brand: 'आवाज सायबर तक्रारी',
    navReport: 'तक्रार नोंदवा',
    navTrack: 'तक्रार ट्रॅक करा',
    chooseLanguageLabel: 'तुमची भाषा निवडा',
    heroTitle: 'काय झाले ते तुमच्या शब्दांत सांगा.',
    openPrompt: 'कृपया काय झाले ते सांगा — कधी झाले, किती पैसे गेले, कसे पैसे दिले.',
    tapToSpeak: '🎙️ बोलण्यासाठी दाबा',
    tapToStop: '🔴 थांबण्यासाठी दाबा',
    confirmHeading: 'आम्ही बरोबर समजलो का ते तपासा',
    hearSummaryBtn: '🔊 सारांश ऐका',
    continueToEvidenceBtn: 'बरोबर आहे — पावत्या अपलोड करा →',
    skipClarificationBtn: 'पुढे जाऊन पावत्या अपलोड करा →',
    startOverBtn: 'पुन्हा सुरू करा',
    notProvided: 'दिलेले नाही',
  },
  'bn-IN': {
    brand: 'ভয়েস সাইবার অভিযোগ',
    navReport: 'অভিযোগ জানান',
    navTrack: 'অভিযোগ ট্র্যাক করুন',
    chooseLanguageLabel: 'আপনার ভাষা বেছে নিন',
    heroTitle: 'কী ঘটেছে তা নিজের ভাষায় বলুন।',
    openPrompt: 'অনুগ্রহ করে বলুন কী ঘটেছে — কখন হয়েছে, কত টাকা গেছে, কীভাবে পাঠিয়েছেন।',
    tapToSpeak: '🎙️ বলতে ট্যাপ করুন',
    tapToStop: '🔴 থামতে ট্যাপ করুন',
    confirmHeading: 'আমরা ঠিক বুঝেছি কিনা যাচাই করুন',
    hearSummaryBtn: '🔊 সারাংশ শুনুন',
    continueToEvidenceBtn: 'ঠিক আছে — রসিদ আপলোড করুন →',
    skipClarificationBtn: 'এড়িয়ে রসিদ আপলোড করুন →',
    startOverBtn: 'আবার শুরু করুন',
    notProvided: 'দেওয়া হয়নি',
  },
  'gu-IN': {
    brand: 'વૉઇસ સાયબર ફરિયાદ',
    navReport: 'ફરિયાદ નોંધાવો',
    navTrack: 'ફરિયાદ ટ્રૅક કરો',
    chooseLanguageLabel: 'તમારી ભાષા પસંદ કરો',
    heroTitle: 'શું થયું તે તમારા શબ્દોમાં જણાવો.',
    openPrompt: 'કૃપા કરીને કહો શું થયું — ક્યારે થયું, કેટલા પૈસા ગયા, કેવી રીતે ચૂકવ્યા.',
    tapToSpeak: '🎙️ બોલવા માટે દબાવો',
    tapToStop: '🔴 બંધ કરવા માટે દબાવો',
    confirmHeading: 'અમે સાચું સમજ્યા છીએ કે નહીં તે તપાસો',
    hearSummaryBtn: '🔊 સારાંશ સાંભળો',
    continueToEvidenceBtn: 'બરાબર છે — રસીદ અપલોડ કરો →',
    skipClarificationBtn: 'છોડીને રસીદ અપલોડ કરો →',
    startOverBtn: 'ફરી શરૂ કરો',
    notProvided: 'આપેલ નથી',
  },
  'pa-IN': {
    brand: 'ਵੌਇਸ ਸਾਈਬਰ ਸ਼ਿਕਾਇਤ',
    navReport: 'ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰੋ',
    navTrack: 'ਸ਼ਿਕਾਇਤ ਟਰੈਕ ਕਰੋ',
    chooseLanguageLabel: 'ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ',
    heroTitle: 'ਕੀ ਹੋਇਆ, ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਦੱਸੋ।',
    openPrompt: 'ਕਿਰਪਾ ਕਰਕੇ ਦੱਸੋ ਕੀ ਹੋਇਆ — ਕਦੋਂ ਹੋਇਆ, ਕਿੰਨੇ ਪੈਸੇ ਗਏ, ਕਿਵੇਂ ਭੁਗਤਾਨ ਕੀਤਾ।',
    tapToSpeak: '🎙️ ਬੋਲਣ ਲਈ ਦਬਾਓ',
    tapToStop: '🔴 ਰੋਕਣ ਲਈ ਦਬਾਓ',
    confirmHeading: 'ਜਾਂਚ ਕਰੋ ਕਿ ਅਸੀਂ ਸਹੀ ਸਮਝਿਆ ਹੈ',
    hearSummaryBtn: '🔊 ਸਾਰ ਸੁਣੋ',
    continueToEvidenceBtn: 'ਸਹੀ ਹੈ — ਰਸੀਦਾਂ ਅਪਲੋਡ ਕਰੋ →',
    skipClarificationBtn: 'ਛੱਡੋ ਅਤੇ ਰਸੀਦਾਂ ਅਪਲੋਡ ਕਰੋ →',
    startOverBtn: 'ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ',
    notProvided: 'ਨਹੀਂ ਦਿੱਤਾ',
  },
  'od-IN': {
    brand: 'ଭଏସ୍ ସାଇବର ଅଭିଯୋଗ',
    navReport: 'ଅଭିଯୋଗ ଦାଖଲ',
    navTrack: 'ଅଭିଯୋଗ ଟ୍ରାକ୍',
    chooseLanguageLabel: 'ଆପଣଙ୍କ ଭାଷା ବାଛନ୍ତୁ',
    heroTitle: 'କଣ ଘଟିଲା ନିଜ ଭାଷାରେ କୁହନ୍ତୁ।',
    openPrompt: 'ଦୟାକରି କୁହନ୍ତୁ କଣ ଘଟିଲା — କେବେ ହେଲା, କେତେ ଟଙ୍କା ଗଲା, କିପରି ଦେଲେ।',
    tapToSpeak: '🎙️ କହିବାକୁ ଟ୍ୟାପ୍ କରନ୍ତୁ',
    tapToStop: '🔴 ଅଟକାଇବାକୁ ଟ୍ୟାପ୍ କରନ୍ତୁ',
    confirmHeading: 'ଆମେ ଠିକ୍ ବୁଝିଛୁ କି ନାହିଁ ଯାଞ୍ଚ করুন',
    hearSummaryBtn: '🔊 ସାରାଂଶ ଶୁଣନ୍ତୁ',
    continueToEvidenceBtn: 'ଠିକ୍ ଅଛି — ରସିଦ ଅପଲୋଡ୍ କରନ୍ତୁ →',
    skipClarificationBtn: 'ଛାଡି ରସିଦ ଅପଲୋଡ୍ କରନ୍ତୁ →',
    startOverBtn: 'ପୁଣି ଆରମ୍ଭ କରନ୍ତୁ',
    notProvided: 'ଦିଆଯାଇନାହିଁ',
  },
};

function deepMerge<T extends Record<string, any>>(base: T, override?: Record<string, any>): T {
  if (!override) return base;
  const out: Record<string, any> = { ...base };
  for (const [k, v] of Object.entries(override)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object') {
      out[k] = deepMerge(base[k], v);
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
  return out as T;
}

export function getStrings(languageCode?: string | null): UiStrings {
  const code = normalizeLang(languageCode);
  return deepMerge(EN, TRANSLATIONS[code]);
}
