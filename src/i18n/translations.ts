export type Language = "en" | "ar";

export const translations = {
  en: {
    // Welcome Screen
    appName: "MediCare AI",
    appTagline: "Your personal health assistant powered by artificial intelligence",
    getStarted: "Get Started",
    termsAgreement: "By continuing, you agree to our Terms of Service",
    
    // Features
    aiDiagnosis: "AI Diagnosis",
    aiDiagnosisDesc: "Describe your symptoms and get instant insights",
    voiceChat: "Voice Chat",
    voiceChatDesc: "Speak naturally with our AI health assistant",
    findCare: "Find Care",
    findCareDesc: "Locate nearby hospitals and clinics",
    
    // Navigation
    chat: "Chat",
    voice: "Voice",
    facilities: "Find Care",
    
    // Chat Interface
    healthAssistant: "Health Assistant",
    aiSymptomChecker: "AI-powered symptom checker",
    describeSymptoms: "Describe your symptoms...",
    analyzingSymptoms: "Analyzing symptoms...",
    emergencyNotice: "For emergencies, please call your local emergency number",
    stop: "Stop",
    listen: "Listen",
    
    // Initial AI Message
    welcomeMessage: "Hello! I'm your AI health assistant. Please describe your symptoms or health concerns, and I'll help analyze them and provide guidance. Remember, this is for informational purposes only and doesn't replace professional medical advice.",
    
    // Voice Chat
    voiceAssistant: "Voice Assistant",
    listening: "Listening...",
    processing: "Processing...",
    speaking: "Speaking...",
    tapToSpeak: "Tap the microphone to speak",
    youSaid: "You said:",
    aiResponse: "AI Response:",
    voiceInstructions: "Speak clearly and describe your symptoms. The AI will provide guidance and recommendations.",
    
    // Facility Map
    nearbyFacilities: "Nearby Facilities",
    locationsFound: "locations found",
    findingLocation: "Finding your location...",
    nearbyHealthcare: "Nearby Healthcare",
    call: "Call",
    directions: "Directions",
    locationError: "Unable to get your location. Showing sample area.",
    geolocationNotSupported: "Geolocation is not supported by your browser",
    
    // Facility Types
    hospital: "Hospital",
    clinic: "Clinic",
    pharmacy: "Pharmacy",
    urgentCare: "Urgent Care",
    
    // Language
    language: "Language",
    english: "English",
    arabic: "العربية",

    // Settings
    settings: "Settings",
    darkMode: "Dark Mode",

    // Emergency
    emergency: "Emergency",
    emergencyTitle: "Emergency Assistance",
    emergencyDescription: "If you are experiencing a medical emergency, please call emergency services immediately.",
    emergencyInstructions: "While waiting for help:",
    emergencyStep1: "Stay calm and stay on the line",
    emergencyStep2: "Provide your exact location",
    emergencyStep3: "Describe the emergency clearly",
    emergencyStep4: "Follow the operator's instructions",
    cancel: "Cancel",
    callAmbulance: "Call Ambulance",
    
    // Detailed Emergency Situations
    emergencySituations: "Common Emergency Situations",
    heartAttackTitle: "Heart Attack",
    heartAttackSymptoms: "Chest pain, shortness of breath, cold sweat",
    heartAttackAction: "Have patient sit upright, loosen clothing, give aspirin if not allergic",
    strokeTitle: "Stroke",
    strokeSymptoms: "Face drooping, arm weakness, speech difficulty",
    strokeAction: "Note time symptoms started, keep patient still, do not give food or water",
    chokingTitle: "Choking",
    chokingSymptoms: "Cannot speak, cough, or breathe",
    chokingAction: "Perform Heimlich maneuver: stand behind, place fist above navel, thrust upward",
    bleedingTitle: "Severe Bleeding",
    bleedingSymptoms: "Continuous bleeding that won't stop",
    bleedingAction: "Apply firm pressure with clean cloth, elevate the wound above heart level",
    breathingTitle: "Breathing Difficulty",
    breathingSymptoms: "Gasping, blue lips, wheezing severely",
    breathingAction: "Sit patient upright, loosen tight clothing, open windows for fresh air",
    firstAidTips: "General First Aid Tips",
    tip1: "Do not move injured person unless in immediate danger",
    tip2: "Keep the patient warm with blankets",
    tip3: "Talk calmly to reassure the patient",
    tip4: "Clear the area of bystanders",
    symptoms: "Symptoms",
    whatToDo: "What to do",

    // Chat Archive
    chatHistory: "Chat History",
    saveChat: "Save Chat",
    newChat: "New Chat",
    noArchivedChats: "No archived chats yet",
    noMessagesToSave: "No messages to save",
    chatSaved: "Chat saved successfully",
    chatDeleted: "Chat deleted",
    errorSavingChat: "Error saving chat",
    pleaseLogin: "Please log in to save chats",
    logout: "Log Out",
    logoutConfirm: "Are you sure you want to log out?",
    loggedOut: "Successfully logged out",
    errorDeletingChat: "Error deleting chat",
    
    // Location Tracking
    yourLocation: "Your Location",
    nearestFacility: "Nearest Facility",
    distanceAway: "away",
    updatingLocation: "Updating location...",
    highAccuracy: "High accuracy",
    mediumAccuracy: "Medium accuracy",
    lowAccuracy: "Low accuracy",
    locationReady: "Location ready",
    pleaseWait: "Please wait...",
    away: "away",
    
    // Voice Chat Enhanced
    microphonePermissionDenied: "Microphone permission denied. Please allow access.",
    rateLimitError: "Rate limit exceeded. Please wait a moment.",
    voiceChatError: "An error occurred. Please try again.",
    speechNotSupported: "Speech recognition is not supported in your browser.",
    conversationReset: "Conversation reset",
    releaseToSend: "Release to send",
    listeningForSpeech: "Listening... speak now",
    processingVoice: "Processing your message...",
    speakingResponse: "Speaking response...",
    holdToSpeak: "Hold to speak",
    pushToTalkOn: "Push-to-talk: ON",
    pushToTalkOff: "Push-to-talk: OFF",
    reset: "Reset",
    messagesInConversation: "messages",
    pushToTalkInstructions: "Press and hold the button, speak, then release to send your message.",
    stopTalking: "Stop Talking"
  },
  ar: {
    // Welcome Screen
    appName: "MediCare AI",
    appTagline: "مساعدك الصحي الشخصي المدعوم بالذكاء الاصطناعي",
    getStarted: "ابدأ الآن",
    termsAgreement: "بالاستمرار، أنت توافق على شروط الخدمة",
    
    // Features
    aiDiagnosis: "تشخيص ذكي",
    aiDiagnosisDesc: "صف أعراضك واحصل على تحليل فوري",
    voiceChat: "محادثة صوتية",
    voiceChatDesc: "تحدث بشكل طبيعي مع مساعدنا الصحي",
    findCare: "ابحث عن رعاية",
    findCareDesc: "اعثر على المستشفيات والعيادات القريبة",
    
    // Navigation
    chat: "محادثة",
    voice: "صوت",
    facilities: "مرافق صحية",
    
    // Chat Interface
    healthAssistant: "المساعد الصحي",
    aiSymptomChecker: "فاحص الأعراض بالذكاء الاصطناعي",
    describeSymptoms: "صف أعراضك...",
    analyzingSymptoms: "جاري تحليل الأعراض...",
    emergencyNotice: "للطوارئ، يرجى الاتصال برقم الطوارئ المحلي",
    stop: "إيقاف",
    listen: "استمع",
    
    // Initial AI Message
    welcomeMessage: "مرحباً! أنا مساعدك الصحي الذكي. يرجى وصف أعراضك أو مخاوفك الصحية، وسأساعدك في تحليلها وتقديم الإرشادات. تذكر أن هذا للأغراض المعلوماتية فقط ولا يحل محل المشورة الطبية المتخصصة.",
    
    // Voice Chat
    voiceAssistant: "المساعد الصوتي",
    listening: "جاري الاستماع...",
    processing: "جاري المعالجة...",
    speaking: "جاري التحدث...",
    tapToSpeak: "اضغط على الميكروفون للتحدث",
    youSaid: "قلت:",
    aiResponse: "رد الذكاء الاصطناعي:",
    voiceInstructions: "تحدث بوضوح وصف أعراضك. سيقدم الذكاء الاصطناعي الإرشادات والتوصيات.",
    
    // Facility Map
    nearbyFacilities: "المرافق القريبة",
    locationsFound: "موقع تم العثور عليه",
    findingLocation: "جاري تحديد موقعك...",
    nearbyHealthcare: "الرعاية الصحية القريبة",
    call: "اتصال",
    directions: "الاتجاهات",
    locationError: "تعذر تحديد موقعك. عرض منطقة نموذجية.",
    geolocationNotSupported: "تحديد الموقع الجغرافي غير مدعوم في متصفحك",
    
    // Facility Types
    hospital: "مستشفى",
    clinic: "عيادة",
    pharmacy: "صيدلية",
    urgentCare: "رعاية عاجلة",
    
    // Language
    language: "اللغة",
    english: "English",
    arabic: "العربية",

    // Settings
    settings: "الإعدادات",
    darkMode: "الوضع الداكن",

    // Emergency
    emergency: "طوارئ",
    emergencyTitle: "المساعدة الطارئة",
    emergencyDescription: "إذا كنت تعاني من حالة طوارئ طبية، يرجى الاتصال بخدمات الطوارئ فوراً.",
    emergencyInstructions: "أثناء انتظار المساعدة:",
    emergencyStep1: "ابق هادئاً وابق على الخط",
    emergencyStep2: "قدم موقعك الدقيق",
    emergencyStep3: "صف حالة الطوارئ بوضوح",
    emergencyStep4: "اتبع تعليمات المشغل",
    cancel: "إلغاء",
    callAmbulance: "اتصل بالإسعاف",
    
    // Detailed Emergency Situations
    emergencySituations: "حالات الطوارئ الشائعة",
    heartAttackTitle: "النوبة القلبية",
    heartAttackSymptoms: "ألم في الصدر، ضيق التنفس، تعرق بارد",
    heartAttackAction: "اجعل المريض يجلس مستقيماً، فك الملابس الضيقة، أعطه أسبرين إن لم يكن لديه حساسية",
    strokeTitle: "السكتة الدماغية",
    strokeSymptoms: "تدلي الوجه، ضعف الذراع، صعوبة في الكلام",
    strokeAction: "سجل وقت بداية الأعراض، أبقِ المريض ساكناً، لا تعطه طعاماً أو ماءً",
    chokingTitle: "الاختناق",
    chokingSymptoms: "لا يستطيع الكلام أو السعال أو التنفس",
    chokingAction: "قم بمناورة هيمليك: قف خلفه، ضع قبضتك فوق السرة، اضغط للأعلى بقوة",
    bleedingTitle: "النزيف الشديد",
    bleedingSymptoms: "نزيف مستمر لا يتوقف",
    bleedingAction: "اضغط بقوة بقطعة قماش نظيفة، ارفع الجرح فوق مستوى القلب",
    breathingTitle: "صعوبة التنفس",
    breathingSymptoms: "لهاث، شفاه زرقاء، صفير شديد",
    breathingAction: "أجلس المريض مستقيماً، فك الملابس الضيقة، افتح النوافذ للهواء النقي",
    firstAidTips: "نصائح الإسعافات الأولية العامة",
    tip1: "لا تحرك المصاب إلا إذا كان في خطر مباشر",
    tip2: "حافظ على دفء المريض بالبطانيات",
    tip3: "تحدث بهدوء لطمأنة المريض",
    tip4: "أخلِ المنطقة من المتفرجين",
    symptoms: "الأعراض",
    whatToDo: "ماذا تفعل",

    // Chat Archive
    chatHistory: "سجل المحادثات",
    saveChat: "حفظ المحادثة",
    newChat: "محادثة جديدة",
    noArchivedChats: "لا توجد محادثات محفوظة",
    noMessagesToSave: "لا توجد رسائل للحفظ",
    chatSaved: "تم حفظ المحادثة بنجاح",
    chatDeleted: "تم حذف المحادثة",
    errorSavingChat: "خطأ في حفظ المحادثة",
    pleaseLogin: "يرجى تسجيل الدخول لحفظ المحادثات",
    logout: "تسجيل الخروج",
    logoutConfirm: "هل أنت متأكد أنك تريد تسجيل الخروج؟",
    loggedOut: "تم تسجيل الخروج بنجاح",
    errorDeletingChat: "خطأ في حذف المحادثة",
    
    // Location Tracking
    yourLocation: "موقعك",
    nearestFacility: "أقرب مرفق صحي",
    distanceAway: "على بعد",
    updatingLocation: "جاري تحديث الموقع...",
    highAccuracy: "دقة عالية",
    mediumAccuracy: "دقة متوسطة",
    lowAccuracy: "دقة منخفضة",
    locationReady: "الموقع جاهز",
    pleaseWait: "يرجى الانتظار...",
    away: "بعيد",
    
    // Voice Chat Enhanced
    microphonePermissionDenied: "تم رفض إذن الميكروفون. يرجى السماح بالوصول.",
    rateLimitError: "تم تجاوز حد الطلبات. يرجى الانتظار لحظة.",
    voiceChatError: "حدث خطأ. حاول مرة أخرى.",
    speechNotSupported: "التعرف على الكلام غير مدعوم في متصفحك.",
    conversationReset: "تم إعادة تعيين المحادثة",
    releaseToSend: "حرر للإرسال",
    listeningForSpeech: "جاري الاستماع... تحدث الآن",
    processingVoice: "جاري معالجة رسالتك...",
    speakingResponse: "جاري قراءة الرد...",
    holdToSpeak: "اضغط مع الاستمرار للتحدث",
    pushToTalkOn: "الضغط للتحدث: مفعل",
    pushToTalkOff: "الضغط للتحدث: معطل",
    reset: "إعادة تعيين",
    messagesInConversation: "رسائل",
    pushToTalkInstructions: "اضغط مع الاستمرار على الزر، تحدث، ثم حرر لإرسال رسالتك.",
    stopTalking: "إيقاف الكلام"
  },
} as const;

export type TranslationKey = keyof typeof translations.en;
