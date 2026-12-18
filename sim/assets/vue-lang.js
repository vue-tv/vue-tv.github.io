/* VUE · interface language (Arabic default / English option).
   Translates interface text only; Quran, hadith, adhkar and news stay as content. */
(function () {
  "use strict";
  var KEY = "vue-lang";
  function lang() { try { return localStorage.getItem(KEY) === "en" ? "en" : "ar"; } catch (e) { return "ar"; } }
  window.VUE_LANG = {
    get: lang,
    set: function (v) { try { localStorage.setItem(KEY, v === "en" ? "en" : "ar"); } catch (e) {} location.reload(); }
  };
  if (lang() !== "en") return;

  var D = {
    "التطبيقات": "Apps", "اختر مودك": "Choose mode", "آية اليوم": "Verse of the day", "آية من القرآن": "Quran verse",
    "مواقيت الصلاة": "Prayer times", "جارٍ التحميل": "Loading", "جارٍ التحميل…": "Loading…", "مباشر": "Live",
    "التلفاز المباشر، اضغط OK للصوت": "Live TV, press OK for sound", "قناة القرآن الكريم": "Holy Quran channel",
    "صوت القرآن يعمل مع شاشة التوقف": "Quran audio plays with the screensaver",
    "تغيير الفريق ▾": "Change team ▾", "المباراة القادمة": "Next match", "عرض الطقس": "Show weather", "⌄ الطقس": "⌄ Weather",
    "ضد": "vs", "يتم تحديث جدول المباريات تلقائياً": "Fixtures update automatically", "متبقي للمباراة": "Until kick-off",
    "عرض المباراة القادمة": "Show next match", "⌄ المباراة القادمة": "⌄ Next match", "الطقس في": "Weather in",
    "اختيار الدولة والمنطقة": "Choose country and city", "جارٍ تحميل الطقس": "Loading weather", "جارٍ تحميل الطقس…": "Loading weather…",
    "اضغط مطولًا زر OK لمدة ٣ ثوانٍ لخيارات نقل التطبيقات": "Hold OK for 3 seconds to move apps",
    "◀ ▶ للتنقّل": "◀ ▶ navigate", "▲ ▼ لتبديل الصف": "▲ ▼ switch row", "OK للفتح": "OK to open", "INFO الصلاة والطقس": "INFO prayer & weather",
    "تطوير وبرمجة": "Developed by", "عالم الأطفال": "Kids world", "لوحة اليوم": "Today", "التاريخ · الصلاة · الطقس": "Date · Prayer · Weather",
    "الصلاة القادمة": "Next prayer", "اضغط أي زر للعودة إلى الشاشة الرئيسية": "Press any button to return home",
    "خيارات التطبيق": "App options", "إغلاق ✕": "Close ✕", "إغلاق": "Close", "تُحفظ تغييرات الترتيب في VUE.": "Order changes are saved in VUE.",
    "اختيار الدوري والفريق": "Choose league and team", "اختر الدوري والفريق المفضل": "Choose your league and team",
    "اختر الدوري ثم النادي": "Pick a league, then a club", "الأندية المتاحة": "Clubs", "جارٍ تحميل قائمة الدوريات": "Loading leagues",
    "اختر الدولة": "Choose country", "‹ الدول العربية": "‹ Arab countries",
    "الفجر": "Fajr", "الشروق": "Sunrise", "الظهر": "Dhuhr", "العصر": "Asr", "المغرب": "Maghrib", "العشاء": "Isha",
    "الآن": "Now", "غدًا": "Tomorrow", "اليوم": "Today", "بعد": "in",
    "صافي": "Clear", "غائم جزئياً": "Partly cloudy", "غائم": "Cloudy", "ضباب": "Fog", "مطر": "Rain", "ثلج": "Snow", "عاصفة رعدية": "Thunderstorm",
    "⌄ الرجوع للطقس": "⌄ Back to weather", "الرجوع للطقس": "Back to weather", "⌄ إظهار فريقي": "⌄ Show my team", "⌄ اختر فريقك": "⌄ Pick your team",
    "إظهار فريقي": "Show my team", "اختر فريقك": "Pick your team", "اختر المنطقة": "Choose city", "جارٍ تحميل مواقيت الصلاة…": "Loading prayer times…",
    "الآن في": "Now in", "اختر مدينتك": "Choose your city", "اختيار": "Select", "اختيار المنطقة": "Choose city",
    "اختر الدولة ثم المدينة، وتتحدث مواقيت الصلاة والطقس والوقت تلقائيًا.": "Pick a country, then a city. Prayer times, weather and time update automatically.",
    "قائمة الفرق جاهزة على الجهاز · يجري تحديثها عند توفر الإنترنت": "Team list ready · updates when online",
    "جارٍ تحميل قائمة الفرق…": "Loading teams…", "تم تحديث قائمة الفرق": "Team list updated", "قائمة الفرق متاحة من الذاكرة دون اتصال": "Teams available offline",
    "تعذّر تحميل قائمة هذا الدوري. أعد المحاولة عند توفر الإنترنت.": "Couldn't load this league. Try again when online.",
    "جارٍ تحديث المباريات للفريق المختار": "Updating fixtures for your team", "المباراة جارية": "Match in progress", "المباراة التالية": "Next match",
    "المباراة": "Match", "يوم واحد": "1 day", "أيام": "days", "الفريق": "Team", "لا توجد مباراة معلنة": "No match announced",
    "تعذّر تحديث جداول الفريق": "Couldn't update fixtures", "لم يعلن المصدر موعداً قادماً لهذا الفريق بعد": "No upcoming match announced yet",
    "سيظهر الموعد القادم عند تحديث الجدول": "The next date appears when fixtures update",
    "مباريات الدوريات المفضلة": "Favourite league matches", "اختر الدوري ▾": "Choose league ▾", "الطقس والمباراة القادمة": "Weather & next match",
    "القرآن والحديث": "Quran & Hadith", "اختيار دوري المباريات": "Choose a league", "اختر الدوري المفضل": "Choose your league",
    "اختر دوريًا لعرض المباريات القادمة في هذا المستطيل": "Pick a league to show its upcoming matches here", "الدوري": "League", "اختر الفريق": "Choose team",
    "حمّل الفرق من الإنترنت عند اختيار الدوري": "Teams load online when you pick a league",
    "لا توجد مباريات معلنة قريباً": "No matches announced soon", "لا توجد مباريات معلنة حالياً": "No matches announced",
    "لا يوجد موعد إضافي معلن": "No other date announced", "جارٍ البحث عن أقرب المباريات…": "Finding upcoming matches…",
    "مواعيد محفوظة · تعذّر التحديث الآن": "Saved fixtures · couldn't refresh", "جارٍ البحث عن مواعيد قادمة…": "Finding upcoming dates…",
    "تعذّر الاتصال بمصدر المباريات. تحقق من الإنترنت وحاول مجدداً.": "Couldn't reach the fixtures source. Check the internet and try again.",
    "لم يعلن المصدر مواعيد قادمة خلال الأسابيع الستة المقبلة.": "No matches announced in the next six weeks.",
    "تعذّر تحديث المباريات": "Couldn't update matches", "جارٍ تحميل الجدول": "Loading fixtures",
    "خدمة فتح التطبيقات غير جاهزة": "App launcher not ready", "تعذّر الفتح": "Couldn't open", "لم أجد التطبيق مثبتاً على التلفزيون": "App isn't installed on this TV",
    "تم حفظ ترتيب المفضلة": "Favourites order saved", "فتح التطبيق": "Open app", "نقل يسار": "Move left", "نقل يمين": "Move right",
    "حذف التطبيق": "Uninstall app", "إغلاق القائمة": "Close menu", "وصل التطبيق إلى طرف القائمة": "App is at the end of the row",
    "تم حفظ ترتيب التطبيقات في VUE": "App order saved in VUE", "إخفاء من VUE": "Hide from VUE",
    "يمكن حذف التطبيق من الجهاز بعد التأكيد. الترتيب يُحفظ داخل VUE.": "You can uninstall after confirming. Order is saved in VUE.",
    "تشغيل صوت البث المباشر": "Unmute live TV", "كتم صوت البث المباشر": "Mute live TV", "تمام": "OK",
    "شاهد": "Shahid", "ثمانية": "Thmanyah", "الصور والفيديو": "Photos & videos", "المتصفح": "Browser", "متجر التطبيقات": "App store",
    "التلفاز المباشر": "Live TV", "البث التلفزيوني": "TV broadcast", "النظام العام": "Home", "استراحة شباب": "Lounge", "محدد": "Selected",
    "عادي": "Normal", "هادي": "Calm", "دافي": "Warm", "سكون": "Still",
    "الإعدادات": "Settings", "إعدادات VUE على هذا الجهاز": "VUE settings on this TV",
    "إظهار الأخبار": "Show news", "مربع الأخبار": "News box", "إظهار مواقيت الصلاة": "Show prayer times", "أوقات الصلاة واختيار المدينة": "Prayer times and city",
    "إظهار مباراة فريقك": "Show your team's match", "مربع المباراة القادمة": "Next match box", "إظهار الدوريات": "Show leagues", "مربع مباريات الدوري": "League matches box",
    "إظهار أخبار الدوري": "Show league news", "مربع آخر أخبار الدوري": "Latest league news box",
    "ولا تنسونا من دعائكم 🤲": "Remember us in your prayers 🤲", "دعمك يطوّرني 🤍": "Your support keeps VUE growing 🤍",
    "📱 صوّر الرمز بكاميرا جوالك": "📱 Scan the code with your phone", "في كل المنصات": "on all platforms",
    "💬 اضغط مطوّلًا على OK لخيارات التطبيق": "💬 Hold OK for app options",
    "برواز في شاشة التوقف": "Framed screensaver", "مفعّل · صورة ببرواز تتحرك بهدوء": "On · a framed picture with gentle motion",
    "شاشة التوقف الأصلية · فعّلها عشان تصير لوحة ببرواز": "Standard screensaver · turn on for a framed picture",
    "جرّبها الحين ▶": "Try it now ▶", "تفتح شاشة التوقف · أي زر يرجعك": "Opens the screensaver · any button returns",
    "الساعة والتاريخ": "Clock and date", "تحت البرواز": "Under the frame", "الصلاة الجاية بلون مختلف": "Next prayer highlighted",
    "أذكار تتبدل": "Rotating adhkar", "ذكر جديد كل ٢٠ ثانية": "A new dhikr every 20 seconds", "كل اللوحات تتبدل": "All paintings, rotating",
    "مختار ✓": "Selected ✓", "لوحة جديدة كل دقيقة تقريبًا": "A new painting about every minute", "صوري من الجوال": "My photos from phone",
    "اختر صورك اللي رفعتها": "Use the photos you uploaded", "ارفعها من أيقونة الصورة 🖼 بجانب «اختر مودك» ← «شاشة التوقف»": "Upload them from the 🖼 icon next to “Choose mode” → “Screensaver”",
    "↩ رجوع للإعدادات": "↩ Back to settings", "مخفي من VUE · اضغط عشان يرجع": "Hidden from VUE · press to restore",
    "ما فيه تطبيقات مخفية": "No hidden apps", "اضغط مطوّلًا OK على أي تطبيق واختر «إخفاء من VUE»": "Hold OK on any app and choose “Hide from VUE”",
    "VUE الواجهة الرئيسية": "VUE as home screen", "شاشة التوقف": "Screensaver", "تطلع إذا ما لمست الريموت · غيّر الوقت بالأسهم ◀ ▶": "Appears when the remote is idle · change time with ◀ ▶",
    "مطفية": "Off", "صوت القرآن في شاشة التوقف": "Quran audio in screensaver", "تلاوة هادية من إذاعة القرآن الكريم": "Calm recitation from Quran radio",
    "تنبيه وقت الصلاة فوق أي تطبيق": "Prayer alert over any app", "يطلع في الزاوية اليمين حتى لو شغّال يوتيوب أو فيديو": "Shows in the corner even over YouTube or video",
    "يحتاج إذن «الظهور فوق التطبيقات» · اضغط للسماح": "Needs “display over apps” permission · press to allow",
    "أذكار الصباح والمساء": "Morning & evening adhkar", "يسألك ٦ الصبح و٥ العصر: تبي تسمع الأذكار؟ (دقيقة ونص)": "Asks at 6 AM and 5 PM if you'd like to hear adhkar (1.5 min)",
    "جرّب التنبيه والأذكار": "Test alert & adhkar", "يطلع لك تنبيه الصلاة الحين، وبعده بـ ٨ ثواني سؤال الأذكار": "Shows the prayer alert now, then the adhkar prompt after 8 s",
    "أرقام إنجليزية 123": "English digits 123", "مفعّل · الأرقام تظهر 123": "On · digits show as 123", "الأرقام الحين عربية ١٢٣ · فعّلها عشان تصير 123": "Digits are Arabic · turn on for 123",
    "إضاءة الشاشة": "Screen brightness", "التطبيقات المخفية": "Hidden apps", "مخفي من VUE · اضغط عشان ترجّعها": "Hidden from VUE · press to restore",
    "ما فيه · اضغط مطوّلًا OK على تطبيق عشان تخفيه": "None · hold OK on an app to hide it",
    "شاشة التوقف: برواز 🖼": "Screensaver: frame 🖼", "مفعّل · غيّر الصورة والإضافات": "On · change picture and extras",
    "لوحة أو صورك ببرواز بدل شاشة التوقف العادية": "A painting or your photos in a frame", "ادعم VUE 🤍": "Support VUE 🤍",
    "دعمك يطوّره ويخليه مجاني للجميع": "Your support keeps it free for everyone", "البحث عن تحديث": "Check for updates", "الإصدار الحالي": "Current version",
    "إعدادات الجهاز": "Device settings", "الشبكة · البلوتوث · الصوت · الصورة · التطبيقات": "Network · Bluetooth · Sound · Picture · Apps",
    "عن التطبيق": "About", "رجع التطبيق ✓": "App restored ✓", "جاري البحث عن تحديث…": "Checking for updates…",
    "يتوفر إصدار جديد": "A new version is available", "ما قدرت أتصل بالإنترنت · جرّب مرة ثانية": "Couldn't connect · try again",
    "البحث عن التحديث غير متاح في هذا الجهاز": "Update check isn't available on this device",
    "ارفع صورك أول من أيقونة الصورة بجانب «اختر مودك»": "Upload your photos first from the icon next to “Choose mode”",
    "تم ✓ · اضغط «جرّبها الحين» تشوفها": "Done ✓ · press “Try it now” to see it",
    "شريط الأخبار": "News", "أخبار": "News", "عاجل": "Breaking", "اختر المدينة": "Choose city", "اختر دولة الأخبار": "Choose news country",
    "خلفيتك من جوالك": "Your photos from your phone", "١. خلّ جوالك على نفس الواي فاي حق التلفزيون": "1. Connect your phone to the same Wi-Fi as the TV",
    "٢. صوّر الرمز بكاميرا الجوال، أو اكتب الرابط:": "2. Scan the code with your phone camera, or type the link:",
    "🔒 الرمز خاص بهذا التلفزيون ويتغير كل مرة": "🔒 This code is private to this TV and changes every time",
    "التلفزيون مو متصل بشبكة البيت الحين. وصّله بالواي فاي وجرّب مرة ثانية.": "The TV isn't on your home network. Connect Wi-Fi and try again.",
    "رجّع الصور الأصلية": "Restore original backgrounds", "رجعت الصور الأصلية ✓": "Original backgrounds restored ✓",
    "تحديث VUE": "VUE update", "يتوفر تحديث جديد لـ VUE": "A new VUE update is available", "لاحقًا": "Later", "لاحقاً": "Later", "تنزيل التحديث": "Download update",
    "سيتم فتح صفحة التنزيل؛ أكمل التثبيت بموافقتك على التلفزيون.": "The download page will open; confirm the install on the TV.",
    "حساباتنا": "Our accounts", "اضغط رجوع للإغلاق": "Press Back to close", "إنستغرام": "Instagram", "واتساب": "WhatsApp", "سناب شات": "Snapchat", "إكس": "X",
    "قنوات الأطفال": "Kids channels", "ألعاب": "Games", "تعلّم والعب": "Learn & play", "⟵ رجوع": "⟵ Back",
    "ص": "AM", "م": "PM", "متصفح الويب": "Web browser", "تطبيق OSN+": "OSN+", "شاهد MBC": "Shahid MBC",
    "الهلال": "Al Hilal", "النصر": "Al Nassr", "الاتحاد": "Al Ittihad", "الأهلي": "Al Ahli", "الوصل": "Al Wasl", "الشباب": "Al Shabab", "الاتفاق": "Al Ettifaq",
    "التعاون": "Al Taawoun", "الفتح": "Al Fateh", "الخليج": "Al Khaleej", "الفيحاء": "Al Fayha", "ضمك": "Damac", "الرائد": "Al Raed", "الأخدود": "Al Okhdood",
    "الوحدة": "Al Wehda", "الحزم": "Al Hazm", "القادسية": "Al Qadsiah", "الخلود": "Al Kholood", "الفيصلي": "Al Faisaly", "الطائي": "Al Taee", "الدرعية": "Diriyah",
    "نيوم": "NEOM", "السد": "Al Sadd", "العين": "Al Ain", "الغرافة": "Al Gharafa", "شباب الأهلي": "Shabab Al Ahli", "برشلونة": "Barcelona", "ريال مدريد": "Real Madrid",
    "أتلتيكو مدريد": "Atlético Madrid", "إشبيلية": "Sevilla", "فالنسيا": "Valencia", "فياريال": "Villarreal", "ريال بيتيس": "Real Betis", "ريال سوسيداد": "Real Sociedad",
    "أتلتيك بلباو": "Athletic Club", "جيرونا": "Girona",
    "اللغة": "Language", "دقيقتين و٢٠ ث": "2 min 20 s", "دقيقتين و20 ث": "2 min 20 s", "اضغط للبحث عن إصدار أحدث": "press to check for a newer version", "تطوير وبرمجة: أحمد بن سعيد iaoili@": "Developed by Ahmad bin Saeed @iaoili", "اللغة · Language": "Language", "English · اضغط للعربي": "English · press for Arabic", "سورة": "Surah", "حديث نبوي": "Hadith", "حديث قدسي": "Hadith Qudsi", "حكمة": "Wisdom", "حكمة عربية": "Arabic proverb", "حكمة إسلامية": "Islamic wisdom",
    "دوري روشن السعودي": "Saudi Pro League", "كأس خادم الحرمين الشريفين": "King's Cup", "كأس الخليج العربي": "Arabian Gulf Cup", "دوري أبطال آسيا 2": "AFC Champions League Two",
    "دوري أبطال أفريقيا": "CAF Champions League", "كأس الكونفدرالية الأفريقية": "CAF Confederation Cup", "كأس آسيا": "AFC Asian Cup", "كأس أمم أفريقيا": "Africa Cup of Nations",
    "تصفيات كأس العالم · آسيا": "World Cup qualifiers · Asia", "تصفيات كأس العالم · أفريقيا": "World Cup qualifiers · Africa", "الدوري الإندونيسي": "Indonesian League",
    "الدوري الماليزي": "Malaysian League", "دوري يلو السعودي": "Saudi First Division (Yelo)", "الدوري المصري": "Egyptian League", "الدوري الإماراتي": "UAE Pro League", "دوري نجوم قطر": "Qatar Stars League", "الدوري الكويتي": "Kuwaiti League", "الدوري البحريني": "Bahraini League", "الدوري العماني": "Omani League", "الدوري العراقي": "Iraqi League", "الدوري الأردني": "Jordanian League", "الدوري اللبناني": "Lebanese League", "الدوري السوري": "Syrian League", "الدوري الفلسطيني": "Palestinian League", "الدوري المغربي": "Botola Pro", "الدوري الجزائري": "Algerian Ligue 1", "الدوري التونسي": "Tunisian Ligue 1", "الدوري الليبي": "Libyan League", "الدوري السوداني": "Sudanese League", "الدوري الإيراني": "Iranian Pro League", "الدوري الأوزبكي": "Uzbek Super League", "الدوري الإسباني": "LaLiga", "الدوري الروسي": "Russian League", "الدوري الإنجليزي": "Premier League", "الدوري الإيطالي": "Serie A",
    "الدوري الألماني": "Bundesliga", "الدوري الفرنسي": "Ligue 1", "دوري أبطال أوروبا": "UEFA Champions League", "دوري أبطال آسيا للنخبة": "AFC Champions League Elite",
    "دوري أبطال آسيا": "AFC Champions League", "الدوري الهولندي": "Eredivisie", "الدوري البرتغالي": "Primeira Liga", "الدوري التركي": "Süper Lig", "الدوري البلجيكي": "Belgian League",
    "الدوري الاسكتلندي": "Scottish League", "الدوري اليوناني": "Greek League", "الدوري الأمريكي MLS": "MLS", "الدوري البرازيلي": "Brasileirão", "الدوري الأرجنتيني": "Argentine League",
    "الدوري المكسيكي": "Liga MX", "الدوري الياباني": "J1 League", "الدوري الكوري": "K League", "كأس العالم": "World Cup", "تصفيات كأس العالم": "World Cup qualifiers",
    "الدوري الأوروبي": "Europa League", "دوري المؤتمر الأوروبي": "Conference League", "كأس العالم للأندية": "Club World Cup", "دوري الأمم الأوروبية": "Nations League",
    "كأس السوبر الإسباني": "Spanish Super Cup", "كأس السوبر الإيطالي": "Italian Super Cup", "كأس الاتحاد الإنجليزي": "FA Cup", "كأس الرابطة الإنجليزية": "EFL Cup",
    "كأس ملك إسبانيا": "Copa del Rey", "كأس إيطاليا": "Coppa Italia", "كأس ألمانيا": "DFB-Pokal", "كأس فرنسا": "Coupe de France", "دوري البطولة الإنجليزية": "Championship",
    "كوبا ليبرتادوريس": "Copa Libertadores", "كأس أمم أوروبا": "EURO", "كوبا أمريكا": "Copa América", "مباريات ودية دولية": "International friendlies",
    "الدوري الصيني": "Chinese Super League", "الدوري الأسترالي": "A-League",
    "السعودية": "Saudi Arabia", "الإمارات": "UAE", "البحرين": "Bahrain", "الكويت": "Kuwait", "قطر": "Qatar", "عُمان": "Oman", "اليمن": "Yemen", "العراق": "Iraq",
    "الأردن": "Jordan", "فلسطين": "Palestine", "لبنان": "Lebanon", "سوريا": "Syria", "مصر": "Egypt", "السودان": "Sudan", "ليبيا": "Libya", "تونس": "Tunisia",
    "الجزائر": "Algeria", "المغرب ": "Morocco", "موريتانيا": "Mauritania", "الصومال": "Somalia", "جيبوتي": "Djibouti", "جزر القمر": "Comoros", "تركيا": "Turkey",
    "باكستان": "Pakistan", "أفغانستان": "Afghanistan", "إيران": "Iran", "بنغلاديش": "Bangladesh", "ماليزيا": "Malaysia", "إندونيسيا": "Indonesia",
    "الرياض": "Riyadh", "جدة": "Jeddah", "مكة المكرمة": "Makkah", "المدينة المنورة": "Madinah", "الدمام": "Dammam", "الخبر": "Khobar", "الظهران": "Dhahran",
    "أبها": "Abha", "الطائف": "Taif", "تبوك": "Tabuk", "حائل": "Hail", "جازان": "Jazan", "نجران": "Najran", "بريدة": "Buraidah", "الباحة": "Al Baha",
    "سكاكا": "Sakaka", "الجبيل": "Jubail", "ينبع": "Yanbu", "خميس مشيط": "Khamis Mushait", "دبي": "Dubai", "أبوظبي": "Abu Dhabi", "الشارقة": "Sharjah",
    "الدوحة": "Doha", "المنامة": "Manama", "مسقط": "Muscat", "مدينة الكويت": "Kuwait City", "القاهرة": "Cairo", "عمّان": "Amman", "بيروت": "Beirut",
    "دمشق": "Damascus", "بغداد": "Baghdad", "إسطنبول": "Istanbul", "الرباط": "Rabat", "الدار البيضاء": "Casablanca"
  };
  var W = [
    ["الأحد", "Sunday"], ["الإثنين", "Monday"], ["الاثنين", "Monday"], ["الثلاثاء", "Tuesday"], ["الأربعاء", "Wednesday"], ["الخميس", "Thursday"], ["الجمعة", "Friday"], ["السبت", "Saturday"],
    ["يناير", "January"], ["فبراير", "February"], ["مارس", "March"], ["أبريل", "April"], ["مايو", "May"], ["يونيو", "June"], ["يوليو", "July"], ["أغسطس", "August"],
    ["سبتمبر", "September"], ["أكتوبر", "October"], ["نوفمبر", "November"], ["ديسمبر", "December"],
    ["محرم", "Muharram"], ["ربيع الأول", "Rabi I"], ["ربيع الآخر", "Rabi II"], ["جمادى الأولى", "Jumada I"], ["جمادى الآخرة", "Jumada II"], ["رجب", "Rajab"],
    ["شعبان", "Sha'ban"], ["رمضان", "Ramadan"], ["شوال", "Shawwal"], ["ذو القعدة", "Dhu al-Qadah"], ["ذو الحجة", "Dhu al-Hijjah"],
    ["الفجر", "Fajr"], ["الشروق", "Sunrise"], ["الظهر", "Dhuhr"], ["العصر", "Asr"], ["المغرب", "Maghrib"], ["العشاء", "Isha"],
    ["مواقيت الصلاة", "Prayer times"], ["الصلاة القادمة", "Next prayer"], ["أخبار", "News"], ["بعد", "in"], ["آخر", "Latest"], ["ظاهر", "shown"], ["مخفي", "hidden"], ["مفعّل", "on"], ["ث", "s"], ["و", "&"], ["الطقس", "Weather"], ["المنطقة", "City"], ["الآية", "Ayah"], ["سورة", "Surah"],
    ["دقائق", "min"], ["دقيقتين", "2 min"], ["دقيقة", "min"], ["ساعة", "hour"], ["مطفية", "Off"], ["غدًا", "Tomorrow"], ["الآن", "Now"], ["الإصدار", "Version"], ["نسخة تجريبية", "Test build"]
  ];
  W.sort(function (a, b) { return b[0].length - a[0].length; });
  var AR = /[؀-ۿ]/, DIG = /[٠-٩۰-۹]/g;
  var SKIP = "#daily-quote,#quote-source,#idle-saver-verse,#idle-saver-source,#vn-track,.vf-dh,script,style,textarea,input";
  function latin(s) { return s.replace(DIG, function (c) { var n = c.charCodeAt(0); return String.fromCharCode(48 + (n >= 0x6F0 ? n - 0x6F0 : n - 0x660)); }); }
  var DK = Object.keys(D).filter(function (k) { return k.length >= 4; }).sort(function (a, b) { return b.length - a.length; });
  function esc(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function word(o, a, b) {
    if (o.indexOf(a) < 0) return o;
    return o.replace(new RegExp("(^|[^\u0600-\u06FF])" + esc(a) + "(?=[^\u0600-\u06FF]|$)", "g"), function (m, p) { return p + b; });
  }
  var LRI = "\u2066", PDI = "\u2069";
  function iso(x) { return AR.test(x) ? x : LRI + x + PDI; }
  function tr(s) {
    if (s.indexOf(LRI) >= 0) return s;
    if (!AR.test(s) && !/[\u0660-\u0669\u06F0-\u06F9]/.test(s)) return s;
    var t = s.trim(); if (!t) return s;
    var i0 = s.indexOf(t), lead = s.slice(0, i0), tail = s.slice(i0 + t.length);
    if (D[t]) return lead + iso(D[t]) + tail;
    var o = latin(t);
    if (D[o]) return lead + iso(D[o]) + tail;
    if (o.length > 70) return lead + o + tail;
    o = o.replace(/(\d{1,2}:\d{2})\s*ص/g, "$1 AM").replace(/(\d{1,2}:\d{2})\s*م(?![\u0600-\u06FF])/g, "$1 PM")
         .replace(/(\d+)\s*س\s*و\s*(\d+)\s*د/g, "$1h $2m").replace(/\s*هـ/g, " AH").replace(/،/g, ",").replace(/؟/g, "?");
    for (var i = 0; i < DK.length; i++) o = word(o, DK[i], D[DK[i]]);
    for (var j = 0; j < W.length; j++) o = word(o, W[j][0], W[j][1]);
    return lead + iso(o) + tail;
  }
  function skip(n) { var e = n.parentElement; return !e || (e.closest && e.closest(SKIP)); }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (!skip(root)) { var v = tr(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; } return; }
    if (root.nodeType !== 1 || (root.matches && root.matches(SKIP))) return;
    var it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = it.nextNode())) list.push(n);
    list.forEach(function (x) { if (!skip(x)) { var v = tr(x.nodeValue); if (v !== x.nodeValue) x.nodeValue = v; } });
    if (root.querySelectorAll) [].forEach.call(root.querySelectorAll("[title],[placeholder],[aria-label]"), function (e) {
      ["title", "placeholder", "aria-label"].forEach(function (a) { var v = e.getAttribute(a); if (v && AR.test(v)) e.setAttribute(a, tr(v)); });
    });
  }
  document.documentElement.lang = "en";
  document.documentElement.classList.add("vue-en");
  function boot() {
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === "characterData") walk(m.target);
        else for (var i = 0; i < m.addedNodes.length; i++) walk(m.addedNodes[i]);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    var st = document.createElement("style");
    st.textContent = "html.vue-en body{letter-spacing:0}";
    document.head.appendChild(st);
    document.title = "VUE";
  }
  if (document.body) boot(); else document.addEventListener("DOMContentLoaded", boot);
})();
