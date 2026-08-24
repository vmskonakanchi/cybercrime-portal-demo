export const STEP_ORDER = ['story', 'date', 'payment', 'suspect', 'complainant'];

export const SUPPORTED_LANGUAGES = [
  'hi-IN', 'en-IN', 'ta-IN', 'te-IN', 'kn-IN', 'ml-IN',
  'mr-IN', 'bn-IN', 'gu-IN', 'pa-IN', 'od-IN', 'or-IN',
];

const PROMPTS = {
  'hi-IN': {
    story: 'कृपया बताइए, क्या हुआ?',
    date: 'यह कब हुआ? तारीख और समय बताइए।',
    payment: 'कितने पैसे का नुकसान हुआ, आपने कैसे भुगतान किया (जैसे UPI, बैंक ट्रांसफर या वॉलेट), और किस ऐप या वेबसाइट पर पैसे भेजे?',
    suspect: 'आप उस व्यक्ति के बारे में क्या जानते हैं? नाम, फोन नंबर, UPI ID या खाता नंबर।',
    complainant: 'कृपया अपना पूरा नाम और मोबाइल नंबर बताइए।',
    evidence: 'क्या आपके पास स्क्रीनशॉट या रसीद है?',
  },
  'en-IN': {
    story: 'Please tell me what happened.',
    date: 'When did this happen? Tell me the date and time.',
    payment: 'How much money did you lose, how did you pay (UPI, bank transfer, or wallet), and which app or website did you use?',
    suspect: 'What do you know about the person you paid? Name, phone number, UPI ID, or account number.',
    complainant: 'Please tell me your full name and mobile number.',
    evidence: 'Do you have screenshots or receipts?',
  },
  'ta-IN': {
    story: 'தயவுசெய்து என்ன நடந்தது என்று சொல்லுங்கள்.',
    date: 'இது எப்போது நடந்தது? தேதி மற்றும் நேரத்தைச் சொல்லுங்கள்.',
    payment: 'எவ்வளவு பணம் இழந்தீர்கள், எப்படி செலுத்தினீர்கள் (உதாரணமாக UPI, வங்கி அல்லது வாலெட்), எந்த ஆப் அல்லது இணையதளத்தைப் பயன்படுத்தினீர்கள்?',
    suspect: 'நீங்கள் பணம் செலுத்திய நபரைப் பற்றி என்ன தெரியும்? பெயர், தொலைபேசி, UPI ID அல்லது கணக்கு எண்.',
    complainant: 'உங்கள் முழு பெயர் மற்றும் மொபைல் எண்ணைச் சொல்லுங்கள்.',
    evidence: 'ஸ்கிரீன்ஷாட் அல்லது ரசீது இருக்கிறதா?',
  },
  'te-IN': {
    story: 'దయచేసి ఏమి జరిగిందో చెప్పండి.',
    date: 'ఇది ఎప్పుడు జరిగింది? తేదీ మరియు సమయం చెప్పండి.',
    payment: 'ఎంత డబ్బు కోల్పోయారు, ఎలా చెల్లించారు (ఉదాహరణకు UPI, బ్యాంక్ లేదా వాలెట్), ఏ యాప్ లేదా వెబ్‌సైట్ ఉపయోగించారు?',
    suspect: 'మీరు డబ్బు చెల్లించిన వ్యక్తి గురించి ఏమి తెలుసు? పేరు, ఫోన్, UPI ID లేదా ఖాతా నంబర్.',
    complainant: 'మీ పూర్తి పేరు మరియు మొబైల్ నంబర్ చెప్పండి.',
    evidence: 'స్క్రీన్‌షాట్ లేదా రసీదు ఉందా?',
  },
  'kn-IN': {
    story: 'ದಯವಿಟ್ಟು ಏನಾಯಿತು ಎಂದು ಹೇಳಿ.',
    date: 'ಇದು ಯಾವಾಗ ಸಂಭವಿಸಿತು? ದಿನಾಂಕ ಮತ್ತು ಸಮಯ ಹೇಳಿ.',
    payment: 'ಎಷ್ಟು ಹಣ ಕಳೆದುಕೊಂಡಿದ್ದೀರಿ, ಹೇಗೆ ಪಾವತಿಸಿದ್ದೀರಿ (ಉದಾಹರಣೆಗೆ UPI, ಬ್ಯಾಂಕ್ ಅಥವಾ ವ್ಯಾಲೆಟ್), ಯಾವ ಆಪ್ ಅಥವಾ ವೆಬ್‌ಸೈಟ್ ಬಳಸಿದ್ದೀರಿ?',
    suspect: 'ನೀವು ಹಣ ಪಾವತಿಸಿದ ವ್ಯಕ್ತಿಯ ಬಗ್ಗೆ ಏನು ಗೊತ್ತು? ಹೆಸರು, ಫೋನ್, UPI ID ಅಥವಾ ಖಾತೆ ಸಂಖ್ಯೆ.',
    complainant: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಹೇಳಿ.',
    evidence: 'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಥವಾ ರಶೀದಿ ಇದೆಯೇ?',
  },
  'ml-IN': {
    story: 'എന്താണ് സംഭവിച്ചതെന്ന് പറയൂ.',
    date: 'എപ്പോഴാണ് ഇത് സംഭവിച്ചത്? തീയതിയും സമയവും പറയൂ.',
    payment: 'എത്ര പണം നഷ്ടപ്പെട്ടു, എങ്ങനെ അടച്ചു (ഉദാഹരണം UPI, ബാങ്ക് അല്ലെങ്കിൽ വാലറ്റ്), ഏത് ആപ്പോ വെബ്‌സൈറ്റോ ഉപയോഗിച്ചു?',
    suspect: 'പണം അടച്ച വ്യക്തിയെക്കുറിച്ച് എന്തറിയാം? പേര്, ഫോൺ, UPI ID അല്ലെങ്കിൽ അക്കൗണ്ട് നമ്പർ.',
    complainant: 'നിങ്ങളുടെ മുഴുവൻ പേരും മൊബൈൽ നമ്പറും പറയൂ.',
    evidence: 'സ്ക്രീൻഷോട്ടോ രസീതോ ഉണ്ടോ?',
  },
  'mr-IN': {
    story: 'कृपया काय झाले ते सांगा.',
    date: 'हे कधी घडले? तारीख आणि वेळ सांगा.',
    payment: 'किती पैसे गेले, तुम्ही कसे पैसे दिले (उदा. UPI, बँक किंवा वॉलेट), आणि कोणते अ‍ॅप किंवा वेबसाइट वापरली?',
    suspect: 'ज्या व्यक्तीला पैसे दिले त्यांच्याबद्दल काय माहीत आहे? नाव, फोन, UPI ID किंवा खाते क्रमांक.',
    complainant: 'कृपया तुमचे पूर्ण नाव आणि मोबाईल क्रमांक सांगा.',
    evidence: 'स्क्रीनशॉट किंवा पावती आहे का?',
  },
  'bn-IN': {
    story: 'অনুগ্রহ করে বলুন কী ঘটেছে?',
    date: 'এটা কখন হয়েছিল? তারিখ এবং সময় বলুন।',
    payment: 'কত টাকা ক্ষতি হয়েছে, আপনি কীভাবে দিয়েছেন (যেমন UPI, ব্যাংক বা ওয়ালেট), এবং কোন অ্যাপ বা ওয়েবসাইট ব্যবহার করেছেন?',
    suspect: 'যাকে টাকা দিয়েছেন তার সম্পর্কে কী জানেন? নাম, ফোন, UPI আইডি বা অ্যাকাউন্ট নম্বর।',
    complainant: 'আপনার পুরো নাম এবং মোবাইল নম্বর বলুন।',
    evidence: 'স্ক্রিনশট বা রসিদ আছে?',
  },
  'gu-IN': {
    story: 'કૃપા કરીને કહો શું થયું?',
    date: 'આ ક્યારે થયું? તારીખ અને સમય જણાવો.',
    payment: 'કેટલા પૈસા ગયા, તમે કેવી રીતે ચૂકવ્યા (જેમ કે UPI, બેંક કે વૉલેટ), અને કઈ એપ કે વેબસાઇટ વાપરી?',
    suspect: 'જેને પૈસા આપ્યા તે વ્યક્તિ વિશે શું જાણો છો? નામ, ફોન, UPI ID કે ખાતા નંબર.',
    complainant: 'કૃપા કરીને તમારું પૂરું નામ અને મોબાઇલ નંબર જણાવો.',
    evidence: 'સ્ક્રીનશોટ કે રસીદ છે?',
  },
  'pa-IN': {
    story: 'ਕਿਰਪਾ ਕਰਕੇ ਦੱਸੋ ਕੀ ਹੋਇਆ?',
    date: 'ਇਹ ਕਦੋਂ ਹੋਇਆ? ਮਿਤੀ ਅਤੇ ਸਮਾਂ ਦੱਸੋ।',
    payment: 'ਕਿੰਨੇ ਪੈਸੇ ਦਾ ਨੁਕਸਾਨ ਹੋਇਆ, ਤੁਸੀਂ ਕਿਵੇਂ ਭੁਗਤਾਨ ਕੀਤਾ (ਜਿਵੇਂ UPI, ਬੈਂਕ ਜਾਂ ਵਾਲਿਟ), ਅਤੇ ਕਿਹੜੀ ਐਪ ਜਾਂ ਵੈੱਬਸਾਈਟ ਵਰਤੀ?',
    suspect: 'ਜਿਸ ਨੂੰ ਤੁਸੀਂ ਪੈਸੇ ਦਿੱਤੇ ਉਸ ਬਾਰੇ ਕੀ ਜਾਣਦੇ ਹੋ? ਨਾਮ, ਫ਼ੋਨ, UPI ID ਜਾਂ ਖਾਤਾ ਨੰਬਰ।',
    complainant: 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਪੂਰਾ ਨਾਮ ਅਤੇ ਮੋਬਾਈਲ ਨੰਬਰ ਦੱਸੋ।',
    evidence: 'ਕੀ ਤੁਹਾਡੇ ਕੋਲ ਸਕਰੀਨਸ਼ਾਟ ਜਾਂ ਰਸੀਦ ਹੈ?',
  },
  'od-IN': {
    story: "କୃପା କରି କୁହନ୍ତୁ କ'ଣ ଘଟିଲା?",
    date: 'ଏହା କେବେ ଘଟିଲା? ତାରିଖ ଏବଂ ସମୟ କୁହନ୍ତୁ।',
    payment: 'କେତେ ଟଙ୍କା ହଜିଲା, ଆପଣ କିପରି ଦେଲେ (ଯେପରି UPI, ବ୍ୟାଙ୍କ କିମ୍ବା ୱାଲେଟ୍), ଏବଂ କେଉଁ ଆପ୍ କିମ୍ବା ୱେବସାଇଟ୍ ବ୍ୟବହାର କଲେ?',
    suspect: "ଯାହାଙ୍କୁ ଟଙ୍କା ଦେଲେ ସେ ବ୍ୟକ୍ତିଙ୍କ ବିଷୟରେ କ'ଣ ଜାଣନ୍ତି? ନାମ, ଫୋନ୍, UPI ID କିମ୍ବା ଆକାଉଣ୍ଟ ନମ୍ବର।",
    complainant: 'ଦୟାକରି ଆପଣଙ୍କର ସମ୍ପୂର୍ଣ୍ଣ ନାମ ଏବଂ ମୋବାଇଲ୍ ନମ୍ବର କୁହନ୍ତୁ।',
    evidence: 'ସ୍କ୍ରିନ୍‌ସଟ୍ କିମ୍ବା ରସିଦ ଅଛି କି?',
  },
};

export function getPromptForStep(step, languageCode) {
  const normalized = languageCode === 'or-IN' ? 'od-IN' : languageCode;
  const language = PROMPTS[normalized] || PROMPTS['en-IN'];
  return language[step] || PROMPTS['en-IN'][step] || 'Please tell me more.';
}

export function isStepComplete(draft, step) {
  const d = draft || {};
  if (step === 'story') return false;
  if (step === 'date') return Boolean(d.incident?.dateTime);
  if (step === 'payment') {
    const hasAmount = Array.isArray(d.transactions) && d.transactions.some((tx) => tx && (tx.amountInr || tx.mode));
    return hasAmount && Boolean(d.incident?.platformOrApp);
  }
  if (step === 'suspect') {
    const s = d.suspect || {};
    return Boolean(s.name || s.phone || s.upiId || s.bankAccount || s.websiteOrProfile);
  }
  if (step === 'complainant') {
    return Boolean(d.complainant?.fullName && d.complainant?.mobile);
  }
  return false;
}

export function getNextStep(draft, fromStep) {
  const index = STEP_ORDER.indexOf(fromStep);
  if (index < 0) return 'evidence';
  for (let i = index + 1; i < STEP_ORDER.length; i += 1) {
    const candidate = STEP_ORDER[i];
    if (!isStepComplete(draft, candidate)) return candidate;
  }
  return 'evidence';
}

export function isInterviewComplete(step) {
  return !STEP_ORDER.includes(step);
}
