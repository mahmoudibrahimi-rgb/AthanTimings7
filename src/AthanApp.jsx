import { useState, useEffect, useCallback, useRef } from "react";

/* ─── Constants ─────────────────────────────────────────────── */
const PRAYER_KEYS   = ["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
const PRAYER_ARABIC = ["الفجر","الشروق","الظهر","العصر","المغرب","العشاء"];
const PRAYER_ICONS  = ["🌙","🌅","☀️","🌤️","🌇","⭐"];

/* ─── Bilingual UI strings (English / Arabic) ─────────────────── */
const I18N = {
  en: {
    prayerTimes:"PRAYER TIMES", localTime:"LOCAL TIME",
    nextPrayer:"NEXT PRAYER", in:"in", now:"now", remaining:"left",
    tabToday:"Today", tabMonth:"Month", tabTimetable:"Timetable",
    tabHijri:"Hijri", tabQibla:"Qibla", tabAdhan:"Alerts",
    today:"Today", searchCity:"Search any city worldwide…",
    chooseReciter:"CHOOSE RECITER", callToPrayer:"CALL TO PRAYER",
    whenArrives:"WHEN PRAYER TIME ARRIVES", playAdhan:"Play Adhan",
    notifyOnly:"Notify Only", silent:"Silent",
    tapToPlay:"Tap to play the Adhan", playing:"Playing…", loading:"Loading…",
    method:"Method", asr:"Asr", results:"RESULTS",
    qiblaFrom:"QIBLA FROM", fromNorth:"from North", distMecca:"Distance to Mecca",
    todayHijri:"TODAY · HIJRI", chooseRecit:"CHOOSE RECITER",
    wordsOfAdhan:"WORDS OF THE ADHAN", preview:"PREVIEW",
    noResults:"No results — try different spelling", searching:"Searching worldwide…",
    fri:"Fri", newHijri:"New Hijri month", legendToday:"Today", highlighted:"highlighted",
    noticeTitle:"Please note",
    noticeBody:"Prayer and fasting times here are based on astronomical calculations and may differ depending on the calculation method. Please check with your local masjid or city regarding fasting and prayer timings. The Qibla direction relies on your phone's compass, which may be inaccurate — please verify the direction with a reliable source.",
    gotIt:"Got it",
    fineTune:"Fine-tune times", adjusted:"Adjusted",
    adjustNote:"Nudge each prayer by minutes to match your local mosque or preferred source. Saved for this city and applied automatically.",
    resetDefault:"Reset to app default", resetConfirm:"Reset adjustments for this city back to the app's calculated times?",
    cancel:"Cancel", reset:"Reset", done:"Done",
  },
  ar: {
    prayerTimes:"مواقيت الصلاة", localTime:"التوقيت المحلي",
    nextPrayer:"الصلاة القادمة", in:"بعد", now:"الآن", remaining:"متبقٍ",
    tabToday:"اليوم", tabMonth:"الشهر", tabTimetable:"الجدول",
    tabHijri:"هجري", tabQibla:"القبلة", tabAdhan:"التنبيهات",
    today:"اليوم", searchCity:"ابحث عن أي مدينة…",
    chooseReciter:"اختر المؤذن", callToPrayer:"الأذان",
    whenArrives:"عند دخول وقت الصلاة", playAdhan:"تشغيل الأذان",
    notifyOnly:"إشعار فقط", silent:"صامت",
    tapToPlay:"اضغط لتشغيل الأذان", playing:"يُشغّل…", loading:"جارٍ التحميل…",
    method:"الطريقة", asr:"العصر", results:"نتيجة",
    qiblaFrom:"اتجاه القبلة من", fromNorth:"من الشمال", distMecca:"المسافة إلى مكة",
    todayHijri:"اليوم · هجري", chooseRecit:"اختر المؤذن",
    wordsOfAdhan:"كلمات الأذان", preview:"معاينة",
    noResults:"لا نتائج — جرّب تهجئة أخرى", searching:"جارٍ البحث…",
    fri:"الجمعة", newHijri:"بداية شهر هجري", legendToday:"اليوم", highlighted:"مميّز",
    noticeTitle:"تنبيه",
    noticeBody:"المواقيت هنا محسوبة فلكياً وقد تختلف حسب طريقة الحساب. يُرجى التحقق من مسجدك المحلي أو مدينتك بخصوص مواقيت الصيام والصلاة. واتجاه القبلة يعتمد على بوصلة الهاتف وقد لا يكون دقيقاً — يُرجى التأكد من الاتجاه من مصدر موثوق.",
    gotIt:"حسناً",
    fineTune:"ضبط المواقيت", adjusted:"معدّل",
    adjustNote:"عدّل كل صلاة بالدقائق لتطابق مسجدك المحلي أو مصدرك المفضّل. يُحفظ لهذه المدينة ويُطبّق تلقائياً.",
    resetDefault:"إعادة لإعداد التطبيق", resetConfirm:"إعادة تعديلات هذه المدينة إلى المواقيت المحسوبة في التطبيق؟",
    cancel:"إلغاء", reset:"إعادة", done:"تم",
  },
};

const HIJRI_MONTHS = [
  "Muharram","Safar","Rabi' al-Awwal","Rabi' al-Thani",
  "Jumada al-Awwal","Jumada al-Thani","Rajab","Sha'ban",
  "Ramadan","Shawwal","Dhu al-Qi'dah","Dhu al-Hijjah"
];

const CALC_METHODS = [
  { id:"ISNA",   name:"Islamic Society of North America",       fajr:15, isha:15 },
  { id:"MWL",    name:"Muslim World League",                    fajr:18, isha:17 },
  { id:"Karachi",name:"Univ. of Islamic Sciences, Karachi",     fajr:18, isha:18 },
  { id:"Makkah", name:"Umm Al-Qura, Makkah",                   fajr:18.5, isha:90, ishaMin:true },
  { id:"Egypt",  name:"Egyptian General Authority",             fajr:19.5, isha:17.5 },
  { id:"Tehran", name:"Institute of Geophysics, Tehran",        fajr:17.7, isha:14 },
  { id:"Gulf",   name:"Gulf Region",                            fajr:19.5, isha:90, ishaMin:true },
  { id:"Kuwait", name:"Kuwait",                                 fajr:18, isha:17.5 },
  { id:"Qatar",  name:"Qatar",                                  fajr:18, isha:90, ishaMin:true },
  { id:"Singapore",name:"Majlis Ugama Islam Singapura",         fajr:20, isha:18 },
  { id:"France", name:"Union Org. Islamique de France",         fajr:12, isha:12 },
  { id:"Turkey", name:"Diyanet İşleri Başkanlığı",              fajr:18, isha:17 },
  { id:"Russia", name:"Spiritual Admin. Muslims of Russia",     fajr:16, isha:15 },
];

// Comprehensive built-in city list (500+ cities) — also supports live search via Nominatim
const POPULAR_CITIES = [
  // ── Saudi Arabia ──
  { name:"Mecca",          country:"Saudi Arabia", lat:21.3891,  lng:39.8579 , tz:"Asia/Riyadh" },
  { name:"Medina",         country:"Saudi Arabia", lat:24.5247,  lng:39.5692 , tz:"Asia/Riyadh" },
  { name:"Riyadh",         country:"Saudi Arabia", lat:24.7136,  lng:46.6753 , tz:"Asia/Riyadh" },
  { name:"Jeddah",         country:"Saudi Arabia", lat:21.4858,  lng:39.1925 , tz:"Asia/Riyadh" },
  { name:"Dammam",         country:"Saudi Arabia", lat:26.4207,  lng:50.0888 , tz:"Asia/Riyadh" },
  { name:"Taif",           country:"Saudi Arabia", lat:21.2703,  lng:40.4158 , tz:"Asia/Riyadh" },
  { name:"Tabuk",          country:"Saudi Arabia", lat:28.3835,  lng:36.5662 , tz:"Asia/Riyadh" },
  { name:"Abha",           country:"Saudi Arabia", lat:18.2164,  lng:42.5053 , tz:"Asia/Riyadh" },
  // ── UAE ──
  { name:"Dubai",          country:"UAE",          lat:25.2048,  lng:55.2708 , tz:"Asia/Dubai" },
  { name:"Abu Dhabi",      country:"UAE",          lat:24.4539,  lng:54.3773 , tz:"Asia/Dubai" },
  { name:"Sharjah",        country:"UAE",          lat:25.3463,  lng:55.4209 , tz:"Asia/Dubai" },
  { name:"Ajman",          country:"UAE",          lat:25.4052,  lng:55.5136 , tz:"Asia/Dubai" },
  // ── Pakistan ──
  { name:"Karachi",        country:"Pakistan",     lat:24.8607,  lng:67.0011 , tz:"Asia/Karachi" },
  { name:"Lahore",         country:"Pakistan",     lat:31.5204,  lng:74.3587 , tz:"Asia/Karachi" },
  { name:"Islamabad",      country:"Pakistan",     lat:33.6844,  lng:73.0479 , tz:"Asia/Karachi" },
  { name:"Rawalpindi",     country:"Pakistan",     lat:33.5651,  lng:73.0169 , tz:"Asia/Karachi" },
  { name:"Peshawar",       country:"Pakistan",     lat:34.0151,  lng:71.5249 , tz:"Asia/Karachi" },
  { name:"Multan",         country:"Pakistan",     lat:30.1984,  lng:71.4687 , tz:"Asia/Karachi" },
  { name:"Faisalabad",     country:"Pakistan",     lat:31.4180,  lng:73.0790 , tz:"Asia/Karachi" },
  { name:"Quetta",         country:"Pakistan",     lat:30.1798,  lng:66.9750 , tz:"Asia/Karachi" },
  { name:"Sialkot",        country:"Pakistan",     lat:32.4945,  lng:74.5229 , tz:"Asia/Karachi" },
  { name:"Gujranwala",     country:"Pakistan",     lat:32.1877,  lng:74.1945 , tz:"Asia/Karachi" },
  { name:"Hyderabad",      country:"Pakistan",     lat:25.3960,  lng:68.3578 , tz:"Asia/Karachi" },
  { name:"Sukkur",         country:"Pakistan",     lat:27.7052,  lng:68.8574 , tz:"Asia/Karachi" },
  { name:"Larkana",        country:"Pakistan",     lat:27.5570,  lng:68.2247 , tz:"Asia/Karachi" },
  { name:"Bahawalpur",     country:"Pakistan",     lat:29.3956,  lng:71.6836 , tz:"Asia/Karachi" },
  { name:"Sargodha",       country:"Pakistan",     lat:32.0836,  lng:72.6711 , tz:"Asia/Karachi" },
  { name:"Dera Ghazi Khan",country:"Pakistan",     lat:30.0500,  lng:70.6333  },
  { name:"Mirpur",         country:"Pakistan",     lat:33.1483,  lng:73.7517 , tz:"Asia/Karachi" },
  // ── Canada ──
  { name:"Toronto",        country:"Canada",       lat:43.6532,  lng:-79.3832, tz:"America/Toronto" },
  { name:"Mississauga",    country:"Canada",       lat:43.5890,  lng:-79.6441, tz:"America/Toronto" },
  { name:"Brampton",       country:"Canada",       lat:43.7315,  lng:-79.7624, tz:"America/Toronto" },
  { name:"Markham",        country:"Canada",       lat:43.8561,  lng:-79.3370, tz:"America/Toronto" },
  { name:"Scarborough",    country:"Canada",       lat:43.7764,  lng:-79.2318, tz:"America/Toronto" },
  { name:"Etobicoke",      country:"Canada",       lat:43.6205,  lng:-79.5132, tz:"America/Toronto" },
  { name:"North York",     country:"Canada",       lat:43.7615,  lng:-79.4111, tz:"America/Toronto" },
  { name:"Vaughan",        country:"Canada",       lat:43.8361,  lng:-79.4986, tz:"America/Toronto" },
  { name:"Vancouver",      country:"Canada",       lat:49.2827,  lng:-123.120, tz:"America/Vancouver" },
  { name:"Surrey",         country:"Canada",       lat:49.1913,  lng:-122.849, tz:"America/Vancouver" },
  { name:"Calgary",        country:"Canada",       lat:51.0447,  lng:-114.071, tz:"America/Edmonton" },
  { name:"Edmonton",       country:"Canada",       lat:53.5461,  lng:-113.493, tz:"America/Edmonton" },
  { name:"Ottawa",         country:"Canada",       lat:45.4215,  lng:-75.6972, tz:"America/Toronto" },
  { name:"Montreal",       country:"Canada",       lat:45.5017,  lng:-73.5673, tz:"America/Toronto" },
  { name:"Winnipeg",       country:"Canada",       lat:49.8951,  lng:-97.1384, tz:"America/Winnipeg" },
  { name:"Hamilton",       country:"Canada",       lat:43.2557,  lng:-79.8711, tz:"America/Toronto" },
  { name:"London",         country:"Canada",       lat:42.9849,  lng:-81.2453, tz:"America/Toronto" },
  { name:"Kitchener",      country:"Canada",       lat:43.4516,  lng:-80.4925, tz:"America/Toronto" },
  { name:"Halifax",        country:"Canada",       lat:44.6488,  lng:-63.5752, tz:"America/Halifax" },
  { name:"Barrie",         country:"Canada",       lat:44.3894,  lng:-79.6903, tz:"America/Toronto" },
  { name:"Niagara Falls",  country:"Canada",       lat:43.0896,  lng:-79.0849, tz:"America/Toronto" },
  { name:"Niagara-on-the-Lake", country:"Canada",  lat:43.2557,  lng:-79.0716, tz:"America/Toronto" },
  { name:"St. Catharines", country:"Canada",       lat:43.1594,  lng:-79.2469, tz:"America/Toronto" },
  { name:"Welland",        country:"Canada",       lat:42.9922,  lng:-79.2482, tz:"America/Toronto" },
  { name:"Oakville",       country:"Canada",       lat:43.4675,  lng:-79.6877, tz:"America/Toronto" },
  { name:"Burlington",     country:"Canada",       lat:43.3255,  lng:-79.7990, tz:"America/Toronto" },
  { name:"Oshawa",         country:"Canada",       lat:43.8971,  lng:-78.8658, tz:"America/Toronto" },
  { name:"Kingston",       country:"Canada",       lat:44.2312,  lng:-76.4860, tz:"America/Toronto" },
  { name:"Windsor",        country:"Canada",       lat:42.3149,  lng:-83.0364, tz:"America/Toronto" },
  { name:"Waterloo",       country:"Canada",       lat:43.4643,  lng:-80.5204, tz:"America/Toronto" },
  { name:"Guelph",         country:"Canada",       lat:43.5448,  lng:-80.2482, tz:"America/Toronto" },
  { name:"Richmond Hill",  country:"Canada",       lat:43.8828,  lng:-79.4403, tz:"America/Toronto" },
  { name:"Ajax",           country:"Canada",       lat:43.8509,  lng:-79.0204, tz:"America/Toronto" },
  { name:"Pickering",      country:"Canada",       lat:43.8384,  lng:-79.0868, tz:"America/Toronto" },
  { name:"Milton",         country:"Canada",       lat:43.5183,  lng:-79.8774, tz:"America/Toronto" },
  { name:"Cambridge",      country:"Canada",       lat:43.3601,  lng:-80.3127, tz:"America/Toronto" },
  { name:"Quebec City",    country:"Canada",       lat:46.8139,  lng:-71.2080, tz:"America/Toronto" },
  { name:"Laval",          country:"Canada",       lat:45.6066,  lng:-73.7124, tz:"America/Toronto" },
  { name:"Regina",         country:"Canada",       lat:50.4452,  lng:-104.6189,tz:"America/Regina" },
  { name:"Saskatoon",      country:"Canada",       lat:52.1332,  lng:-106.6700,tz:"America/Regina" },
  { name:"Victoria",       country:"Canada",       lat:48.4284,  lng:-123.3656,tz:"America/Vancouver" },
  { name:"Burnaby",        country:"Canada",       lat:49.2488,  lng:-122.9805,tz:"America/Vancouver" },
  { name:"Richmond",       country:"Canada",       lat:49.1666,  lng:-123.1336,tz:"America/Vancouver" },
  { name:"Abbotsford",     country:"Canada",       lat:49.0504,  lng:-122.3045,tz:"America/Vancouver" },
  { name:"Gatineau",       country:"Canada",       lat:45.4765,  lng:-75.7013, tz:"America/Toronto" },
  { name:"Longueuil",      country:"Canada",       lat:45.5312,  lng:-73.5182, tz:"America/Toronto" },
  { name:"Sherbrooke",     country:"Canada",       lat:45.4042,  lng:-71.8929, tz:"America/Toronto" },
  { name:"Saint John",     country:"Canada",       lat:45.2733,  lng:-66.0633, tz:"America/Halifax" },
  { name:"Moncton",        country:"Canada",       lat:46.0878,  lng:-64.7782, tz:"America/Moncton" },
  { name:"St. John's",     country:"Canada",       lat:47.5615,  lng:-52.7126, tz:"America/St_Johns" },
  { name:"Brantford",      country:"Canada",       lat:43.1394,  lng:-80.2644, tz:"America/Toronto" },
  { name:"Thunder Bay",    country:"Canada",       lat:48.3809,  lng:-89.2477, tz:"America/Thunder_Bay" },
  { name:"Sudbury",        country:"Canada",       lat:46.4917,  lng:-80.9930, tz:"America/Toronto" },
  { name:"Kelowna",        country:"Canada",       lat:49.8880,  lng:-119.4960,tz:"America/Vancouver" },
  { name:"Red Deer",       country:"Canada",       lat:52.2681,  lng:-113.8112,tz:"America/Edmonton" },
  { name:"Lethbridge",     country:"Canada",       lat:49.6942,  lng:-112.8328,tz:"America/Edmonton" },
  { name:"Coquitlam",      country:"Canada",       lat:49.2838,  lng:-122.7932,tz:"America/Vancouver" },
  { name:"Langley",        country:"Canada",       lat:49.1044,  lng:-122.6603,tz:"America/Vancouver" },
  { name:"Nanaimo",        country:"Canada",       lat:49.1659,  lng:-123.9401,tz:"America/Vancouver" },
  { name:"Kamloops",       country:"Canada",       lat:50.6745,  lng:-120.3273,tz:"America/Vancouver" },
  { name:"Whitby",         country:"Canada",       lat:43.8975,  lng:-78.9429, tz:"America/Toronto" },
  { name:"Peterborough",   country:"Canada",       lat:44.3091,  lng:-78.3197, tz:"America/Toronto" },
  { name:"Kanata",         country:"Canada",       lat:45.3088,  lng:-75.8987, tz:"America/Toronto" },
  { name:"Brossard",       country:"Canada",       lat:45.4585,  lng:-73.4654, tz:"America/Toronto" },
  { name:"Trois-Rivières", country:"Canada",       lat:46.3432,  lng:-72.5429, tz:"America/Toronto" },
  { name:"Saguenay",       country:"Canada",       lat:48.4279,  lng:-71.0686, tz:"America/Toronto" },
  { name:"Fredericton",    country:"Canada",       lat:45.9636,  lng:-66.6431, tz:"America/Moncton" },
  { name:"Charlottetown",  country:"Canada",       lat:46.2382,  lng:-63.1311, tz:"America/Halifax" },
  { name:"Medicine Hat",   country:"Canada",       lat:50.0405,  lng:-110.6764,tz:"America/Edmonton" },
  { name:"Grande Prairie", country:"Canada",       lat:55.1707,  lng:-118.7947,tz:"America/Edmonton" },
  { name:"Chilliwack",     country:"Canada",       lat:49.1579,  lng:-121.9514,tz:"America/Vancouver" },
  { name:"Sault Ste. Marie",country:"Canada",      lat:46.5218,  lng:-84.3461, tz:"America/Toronto" },
  // ── USA ──
  { name:"New York",       country:"USA",          lat:40.7128,  lng:-74.0060, tz:"America/New_York" },
  { name:"Los Angeles",    country:"USA",          lat:34.0522,  lng:-118.243, tz:"America/Los_Angeles" },
  { name:"Chicago",        country:"USA",          lat:41.8781,  lng:-87.6298, tz:"America/Chicago" },
  { name:"Houston",        country:"USA",          lat:29.7604,  lng:-95.3698, tz:"America/Chicago" },
  { name:"Dearborn",       country:"USA",          lat:42.3223,  lng:-83.1763, tz:"America/Detroit" },
  { name:"Detroit",        country:"USA",          lat:42.3314,  lng:-83.0458, tz:"America/Detroit" },
  { name:"Dallas",         country:"USA",          lat:32.7767,  lng:-96.7970, tz:"America/Chicago" },
  { name:"Phoenix",        country:"USA",          lat:33.4484,  lng:-112.074, tz:"America/Phoenix" },
  { name:"San Antonio",    country:"USA",          lat:29.4241,  lng:-98.4936, tz:"America/Chicago" },
  { name:"San Diego",      country:"USA",          lat:32.7157,  lng:-117.161, tz:"America/Los_Angeles" },
  { name:"Philadelphia",   country:"USA",          lat:39.9526,  lng:-75.1652, tz:"America/New_York" },
  { name:"Jacksonville",   country:"USA",          lat:30.3322,  lng:-81.6557, tz:"America/New_York" },
  { name:"Columbus",       country:"USA",          lat:39.9612,  lng:-82.9988, tz:"America/New_York" },
  { name:"San Jose",       country:"USA",          lat:37.3382,  lng:-121.886, tz:"America/Los_Angeles" },
  { name:"Austin",         country:"USA",          lat:30.2672,  lng:-97.7431, tz:"America/Chicago" },
  { name:"Fort Worth",     country:"USA",          lat:32.7555,  lng:-97.3308, tz:"America/Chicago" },
  { name:"Memphis",        country:"USA",          lat:35.1495,  lng:-90.0490, tz:"America/Chicago" },
  { name:"Seattle",        country:"USA",          lat:47.6062,  lng:-122.332, tz:"America/Los_Angeles" },
  { name:"Denver",         country:"USA",          lat:39.7392,  lng:-104.990, tz:"America/Denver" },
  { name:"Washington DC",  country:"USA",          lat:38.9072,  lng:-77.0369, tz:"America/New_York" },
  { name:"Boston",         country:"USA",          lat:42.3601,  lng:-71.0589, tz:"America/New_York" },
  { name:"Atlanta",        country:"USA",          lat:33.7490,  lng:-84.3880, tz:"America/New_York" },
  { name:"Miami",          country:"USA",          lat:25.7617,  lng:-80.1918, tz:"America/New_York" },
  { name:"Minneapolis",    country:"USA",          lat:44.9778,  lng:-93.2650, tz:"America/Chicago" },
  { name:"Orlando",        country:"USA",          lat:28.5383,  lng:-81.3792, tz:"America/New_York" },
  { name:"Irving",         country:"USA",          lat:32.8141,  lng:-96.9489, tz:"America/Chicago" },
  { name:"Fremont",        country:"USA",          lat:37.5485,  lng:-121.988, tz:"America/Los_Angeles" },
  { name:"Jersey City",    country:"USA",          lat:40.7178,  lng:-74.0431, tz:"America/New_York" },
  { name:"Paterson",       country:"USA",          lat:40.9168,  lng:-74.1718, tz:"America/New_York" },
  { name:"Brooklyn",       country:"USA",          lat:40.6782,  lng:-73.9442, tz:"America/New_York" },
  { name:"Queens",         country:"USA",          lat:40.7282,  lng:-73.7949, tz:"America/New_York" },
  { name:"Newark",         country:"USA",          lat:40.7357,  lng:-74.1724, tz:"America/New_York" },
  { name:"Buffalo",        country:"USA",          lat:42.8864,  lng:-78.8784, tz:"America/New_York" },
  { name:"Pittsburgh",     country:"USA",          lat:40.4406,  lng:-79.9959, tz:"America/New_York" },
  { name:"Cleveland",      country:"USA",          lat:41.4993,  lng:-81.6944, tz:"America/New_York" },
  { name:"Charlotte",      country:"USA",          lat:35.2271,  lng:-80.8431, tz:"America/New_York" },
  { name:"Tampa",          country:"USA",          lat:27.9506,  lng:-82.4572, tz:"America/New_York" },
  { name:"Nashville",      country:"USA",          lat:36.1627,  lng:-86.7816, tz:"America/Chicago" },
  { name:"Milwaukee",      country:"USA",          lat:43.0389,  lng:-87.9065, tz:"America/Chicago" },
  { name:"Kansas City",    country:"USA",          lat:39.0997,  lng:-94.5786, tz:"America/Chicago" },
  { name:"St. Louis",      country:"USA",          lat:38.6270,  lng:-90.1994, tz:"America/Chicago" },
  { name:"New Orleans",    country:"USA",          lat:29.9511,  lng:-90.0715, tz:"America/Chicago" },
  { name:"Oklahoma City",  country:"USA",          lat:35.4676,  lng:-97.5164, tz:"America/Chicago" },
  { name:"San Francisco",  country:"USA",          lat:37.7749,  lng:-122.4194,tz:"America/Los_Angeles" },
  { name:"Sacramento",     country:"USA",          lat:38.5816,  lng:-121.4944,tz:"America/Los_Angeles" },
  { name:"Las Vegas",      country:"USA",          lat:36.1699,  lng:-115.1398,tz:"America/Los_Angeles" },
  { name:"Portland",       country:"USA",          lat:45.5152,  lng:-122.6784,tz:"America/Los_Angeles" },
  { name:"San Bernardino", country:"USA",          lat:34.1083,  lng:-117.2898,tz:"America/Los_Angeles" },
  { name:"Anaheim",        country:"USA",          lat:33.8366,  lng:-117.9143,tz:"America/Los_Angeles" },
  { name:"Salt Lake City", country:"USA",          lat:40.7608,  lng:-111.8910,tz:"America/Denver" },
  { name:"Tucson",         country:"USA",          lat:32.2226,  lng:-110.9747,tz:"America/Phoenix" },
  { name:"Baltimore",      country:"USA",          lat:39.2904,  lng:-76.6122, tz:"America/New_York" },
  { name:"Richmond VA",    country:"USA",          lat:37.5407,  lng:-77.4360, tz:"America/New_York" },
  { name:"Raleigh",        country:"USA",          lat:35.7796,  lng:-78.6382, tz:"America/New_York" },
  { name:"Indianapolis",   country:"USA",          lat:39.7684,  lng:-86.1581, tz:"America/Indiana/Indianapolis" },
  { name:"Cincinnati",     country:"USA",          lat:39.1031,  lng:-84.5120, tz:"America/New_York" },
  { name:"Hartford",       country:"USA",          lat:41.7658,  lng:-72.6734, tz:"America/New_York" },
  { name:"Bridgeport",     country:"USA",          lat:41.1865,  lng:-73.1952, tz:"America/New_York" },
  { name:"Albany",         country:"USA",          lat:42.6526,  lng:-73.7562, tz:"America/New_York" },
  { name:"Rochester",      country:"USA",          lat:43.1566,  lng:-77.6088, tz:"America/New_York" },
  { name:"Syracuse",       country:"USA",          lat:43.0481,  lng:-76.1474, tz:"America/New_York" },
  { name:"Yonkers",        country:"USA",          lat:40.9312,  lng:-73.8988, tz:"America/New_York" },
  { name:"Allentown",      country:"USA",          lat:40.6084,  lng:-75.4902, tz:"America/New_York" },
  { name:"Providence",     country:"USA",          lat:41.8240,  lng:-71.4128, tz:"America/New_York" },
  { name:"Worcester",      country:"USA",          lat:42.2626,  lng:-71.8023, tz:"America/New_York" },
  { name:"Springfield",    country:"USA",          lat:42.1015,  lng:-72.5898, tz:"America/New_York" },
  { name:"Virginia Beach", country:"USA",          lat:36.8529,  lng:-75.9780, tz:"America/New_York" },
  { name:"Norfolk",        country:"USA",          lat:36.8508,  lng:-76.2859, tz:"America/New_York" },
  { name:"Greensboro",     country:"USA",          lat:36.0726,  lng:-79.7920, tz:"America/New_York" },
  { name:"Durham",         country:"USA",          lat:35.9940,  lng:-78.8986, tz:"America/New_York" },
  { name:"Louisville",     country:"USA",          lat:38.2527,  lng:-85.7585, tz:"America/New_York" },
  { name:"Columbia",       country:"USA",          lat:34.0007,  lng:-81.0348, tz:"America/New_York" },
  { name:"Fort Lauderdale",country:"USA",          lat:26.1224,  lng:-80.1373, tz:"America/New_York" },
  { name:"St. Petersburg", country:"USA",          lat:27.7676,  lng:-82.6403, tz:"America/New_York" },
  { name:"Birmingham AL",  country:"USA",          lat:33.5186,  lng:-86.8104, tz:"America/Chicago" },
  { name:"Montgomery",     country:"USA",          lat:32.3668,  lng:-86.3000, tz:"America/Chicago" },
  { name:"Baton Rouge",    country:"USA",          lat:30.4515,  lng:-91.1871, tz:"America/Chicago" },
  { name:"Little Rock",    country:"USA",          lat:34.7465,  lng:-92.2896, tz:"America/Chicago" },
  { name:"Tulsa",          country:"USA",          lat:36.1540,  lng:-95.9928, tz:"America/Chicago" },
  { name:"Wichita",        country:"USA",          lat:37.6872,  lng:-97.3301, tz:"America/Chicago" },
  { name:"Omaha",          country:"USA",          lat:41.2565,  lng:-95.9345, tz:"America/Chicago" },
  { name:"Des Moines",     country:"USA",          lat:41.5868,  lng:-93.6250, tz:"America/Chicago" },
  { name:"Madison",        country:"USA",          lat:43.0731,  lng:-89.4012, tz:"America/Chicago" },
  { name:"Fort Wayne",     country:"USA",          lat:41.0793,  lng:-85.1394, tz:"America/Indiana/Indianapolis" },
  { name:"Grand Rapids",   country:"USA",          lat:42.9634,  lng:-85.6681, tz:"America/Detroit" },
  { name:"Toledo",         country:"USA",          lat:41.6528,  lng:-83.5379, tz:"America/New_York" },
  { name:"Akron",          country:"USA",          lat:41.0814,  lng:-81.5190, tz:"America/New_York" },
  { name:"El Paso",        country:"USA",          lat:31.7619,  lng:-106.4850,tz:"America/Denver" },
  { name:"Albuquerque",    country:"USA",          lat:35.0844,  lng:-106.6504,tz:"America/Denver" },
  { name:"Colorado Springs",country:"USA",         lat:38.8339,  lng:-104.8214,tz:"America/Denver" },
  { name:"Boise",          country:"USA",          lat:43.6150,  lng:-116.2023,tz:"America/Boise" },
  { name:"Reno",           country:"USA",          lat:39.5296,  lng:-119.8138,tz:"America/Los_Angeles" },
  { name:"Fresno",         country:"USA",          lat:36.7378,  lng:-119.7871,tz:"America/Los_Angeles" },
  { name:"Bakersfield",    country:"USA",          lat:35.3733,  lng:-119.0187,tz:"America/Los_Angeles" },
  { name:"Long Beach",     country:"USA",          lat:33.7701,  lng:-118.1937,tz:"America/Los_Angeles" },
  { name:"Oakland",        country:"USA",          lat:37.8044,  lng:-122.2712,tz:"America/Los_Angeles" },
  { name:"Stockton",       country:"USA",          lat:37.9577,  lng:-121.2908,tz:"America/Los_Angeles" },
  { name:"Riverside",      country:"USA",          lat:33.9806,  lng:-117.3755,tz:"America/Los_Angeles" },
  { name:"Spokane",        country:"USA",          lat:47.6588,  lng:-117.4260,tz:"America/Los_Angeles" },
  { name:"Tacoma",         country:"USA",          lat:47.2529,  lng:-122.4443,tz:"America/Los_Angeles" },
  // ── UK ──
  { name:"London",         country:"UK",           lat:51.5074,  lng:-0.1278 , tz:"Europe/London" },
  { name:"Birmingham",     country:"UK",           lat:52.4862,  lng:-1.8904 , tz:"Europe/London" },
  { name:"Manchester",     country:"UK",           lat:53.4808,  lng:-2.2426 , tz:"Europe/London" },
  { name:"Bradford",       country:"UK",           lat:53.7960,  lng:-1.7594 , tz:"Europe/London" },
  { name:"Leeds",          country:"UK",           lat:53.8008,  lng:-1.5491 , tz:"Europe/London" },
  { name:"Sheffield",      country:"UK",           lat:53.3811,  lng:-1.4701 , tz:"Europe/London" },
  { name:"Luton",          country:"UK",           lat:51.8787,  lng:-0.4200 , tz:"Europe/London" },
  { name:"Leicester",      country:"UK",           lat:52.6369,  lng:-1.1398 , tz:"Europe/London" },
  { name:"Glasgow",        country:"UK",           lat:55.8642,  lng:-4.2518 , tz:"Europe/London" },
  { name:"Edinburgh",      country:"UK",           lat:55.9533,  lng:-3.1883 , tz:"Europe/London" },
  { name:"Liverpool",      country:"UK",           lat:53.4084,  lng:-2.9916 , tz:"Europe/London" },
  { name:"Slough",         country:"UK",           lat:51.5105,  lng:-0.5950 , tz:"Europe/London" },
  { name:"Coventry",       country:"UK",           lat:52.4068,  lng:-1.5197 , tz:"Europe/London" },
  { name:"Nottingham",     country:"UK",           lat:52.9548,  lng:-1.1581 , tz:"Europe/London" },
  // ── Turkey ──
  { name:"Istanbul",       country:"Turkey",       lat:41.0082,  lng:28.9784 , tz:"Europe/Istanbul" },
  { name:"Ankara",         country:"Turkey",       lat:39.9334,  lng:32.8597 , tz:"Europe/Istanbul" },
  { name:"Izmir",          country:"Turkey",       lat:38.4192,  lng:27.1287 , tz:"Europe/Istanbul" },
  { name:"Bursa",          country:"Turkey",       lat:40.1885,  lng:29.0610 , tz:"Europe/Istanbul" },
  { name:"Konya",          country:"Turkey",       lat:37.8714,  lng:32.4846 , tz:"Europe/Istanbul" },
  // ── Egypt ──
  { name:"Cairo",          country:"Egypt",        lat:30.0444,  lng:31.2357 , tz:"Africa/Cairo" },
  { name:"Alexandria",     country:"Egypt",        lat:31.2001,  lng:29.9187 , tz:"Africa/Cairo" },
  { name:"Giza",           country:"Egypt",        lat:30.0131,  lng:31.2089 , tz:"Africa/Cairo" },
  { name:"Port Said",      country:"Egypt",        lat:31.2653,  lng:32.3019 , tz:"Africa/Cairo" },
  { name:"Suez",           country:"Egypt",        lat:29.9668,  lng:32.5498 , tz:"Africa/Cairo" },
  { name:"Mansoura",       country:"Egypt",        lat:31.0409,  lng:31.3785 , tz:"Africa/Cairo" },
  { name:"Tanta",          country:"Egypt",        lat:30.7865,  lng:31.0004 , tz:"Africa/Cairo" },
  { name:"Aswan",          country:"Egypt",        lat:24.0889,  lng:32.8998 , tz:"Africa/Cairo" },
  { name:"Luxor",          country:"Egypt",        lat:25.6872,  lng:32.6396 , tz:"Africa/Cairo" },
  { name:"Khobar",         country:"Saudi Arabia", lat:26.2794,  lng:50.2083 , tz:"Asia/Riyadh" },
  { name:"Dhahran",        country:"Saudi Arabia", lat:26.2361,  lng:50.0393 , tz:"Asia/Riyadh" },
  { name:"Buraidah",       country:"Saudi Arabia", lat:26.3260,  lng:43.9750 , tz:"Asia/Riyadh" },
  { name:"Khamis Mushait", country:"Saudi Arabia", lat:18.3060,  lng:42.7290 , tz:"Asia/Riyadh" },
  { name:"Hail",           country:"Saudi Arabia", lat:27.5114,  lng:41.7208 , tz:"Asia/Riyadh" },
  { name:"Al Ain",         country:"UAE",          lat:24.1302,  lng:55.8023 , tz:"Asia/Dubai" },
  { name:"Ras Al Khaimah", country:"UAE",          lat:25.7895,  lng:55.9432 , tz:"Asia/Dubai" },
  { name:"Fujairah",       country:"UAE",          lat:25.1288,  lng:56.3265 , tz:"Asia/Dubai" },
  { name:"Sanaa",          country:"Yemen",        lat:15.3694,  lng:44.1910 , tz:"Asia/Aden" },
  { name:"Aden",           country:"Yemen",        lat:12.7855,  lng:45.0187 , tz:"Asia/Aden" },
  { name:"Taiz",           country:"Yemen",        lat:13.5795,  lng:44.0209 , tz:"Asia/Aden" },
  { name:"Hodeidah",       country:"Yemen",        lat:14.7978,  lng:42.9545 , tz:"Asia/Aden" },
  { name:"Zarqa",          country:"Jordan",       lat:32.0728,  lng:36.0880 , tz:"Asia/Amman" },
  { name:"Aqaba",          country:"Jordan",       lat:29.5267,  lng:35.0078 , tz:"Asia/Amman" },
  { name:"Tripoli LB",     country:"Lebanon",      lat:34.4367,  lng:35.8497 , tz:"Asia/Beirut" },
  { name:"Sidon",          country:"Lebanon",      lat:33.5571,  lng:35.3729 , tz:"Asia/Beirut" },
  { name:"Homs",           country:"Syria",        lat:34.7324,  lng:36.7137 , tz:"Asia/Damascus" },
  { name:"Latakia",        country:"Syria",        lat:35.5196,  lng:35.7915 , tz:"Asia/Damascus" },
  { name:"Hebron",         country:"Palestine",    lat:31.5326,  lng:35.0998 , tz:"Asia/Hebron" },
  { name:"Nablus",         country:"Palestine",    lat:32.2211,  lng:35.2544 , tz:"Asia/Hebron" },
  { name:"Karaj",          country:"Iran",         lat:35.8400,  lng:50.9391 , tz:"Asia/Tehran" },
  { name:"Qom",            country:"Iran",         lat:34.6416,  lng:50.8746 , tz:"Asia/Tehran" },
  { name:"Ahvaz",          country:"Iran",         lat:31.3183,  lng:48.6706 , tz:"Asia/Tehran" },
  { name:"Kirkuk",         country:"Iraq",         lat:35.4681,  lng:44.3922 , tz:"Asia/Baghdad" },
  { name:"Sulaymaniyah",   country:"Iraq",         lat:35.5556,  lng:45.4351 , tz:"Asia/Baghdad" },
  { name:"Antalya",        country:"Turkey",       lat:36.8969,  lng:30.7133 , tz:"Europe/Istanbul" },
  { name:"Adana",          country:"Turkey",       lat:37.0000,  lng:35.3213 , tz:"Europe/Istanbul" },
  { name:"Gaziantep",      country:"Turkey",       lat:37.0662,  lng:37.3833 , tz:"Europe/Istanbul" },
  // ── Indonesia ──
  { name:"Jakarta",        country:"Indonesia",    lat:-6.2088,  lng:106.8456, tz:"Asia/Jakarta" },
  { name:"Surabaya",       country:"Indonesia",    lat:-7.2575,  lng:112.7521, tz:"Asia/Jakarta" },
  { name:"Bandung",        country:"Indonesia",    lat:-6.9175,  lng:107.6191, tz:"Asia/Jakarta" },
  { name:"Medan",          country:"Indonesia",    lat:3.5952,   lng:98.6722 , tz:"Asia/Jakarta" },
  { name:"Semarang",       country:"Indonesia",    lat:-6.9932,  lng:110.4203, tz:"Asia/Jakarta" },
  { name:"Makassar",       country:"Indonesia",    lat:-5.1477,  lng:119.4327, tz:"Asia/Jakarta" },
  { name:"Palembang",      country:"Indonesia",    lat:-2.9761,  lng:104.7754, tz:"Asia/Jakarta" },
  { name:"Tangerang",      country:"Indonesia",    lat:-6.1702,  lng:106.6400, tz:"Asia/Jakarta" },
  { name:"Depok",          country:"Indonesia",    lat:-6.4025,  lng:106.7942, tz:"Asia/Jakarta" },
  // ── Malaysia ──
  { name:"Kuala Lumpur",   country:"Malaysia",     lat:3.1390,   lng:101.6869, tz:"Asia/Kuala_Lumpur" },
  { name:"Johor Bahru",    country:"Malaysia",     lat:1.4927,   lng:103.7414, tz:"Asia/Kuala_Lumpur" },
  { name:"Penang",         country:"Malaysia",     lat:5.4164,   lng:100.3327, tz:"Asia/Kuala_Lumpur" },
  { name:"Kota Kinabalu",  country:"Malaysia",     lat:5.9804,   lng:116.0735, tz:"Asia/Kuala_Lumpur" },
  { name:"Kuching",        country:"Malaysia",     lat:1.5533,   lng:110.3592, tz:"Asia/Kuala_Lumpur" },
  // ── Bangladesh ──
  { name:"Dhaka",          country:"Bangladesh",   lat:23.8103,  lng:90.4125 , tz:"Asia/Dhaka" },
  { name:"Chittagong",     country:"Bangladesh",   lat:22.3569,  lng:91.7832 , tz:"Asia/Dhaka" },
  { name:"Sylhet",         country:"Bangladesh",   lat:24.8949,  lng:91.8687 , tz:"Asia/Dhaka" },
  { name:"Rajshahi",       country:"Bangladesh",   lat:24.3745,  lng:88.6042 , tz:"Asia/Dhaka" },
  { name:"Khulna",         country:"Bangladesh",   lat:22.8456,  lng:89.5403 , tz:"Asia/Dhaka" },
  // ── India ──
  { name:"Delhi",          country:"India",        lat:28.6139,  lng:77.2090 , tz:"Asia/Kolkata" },
  { name:"Mumbai",         country:"India",        lat:19.0760,  lng:72.8777 , tz:"Asia/Kolkata" },
  { name:"Kolkata",        country:"India",        lat:22.5726,  lng:88.3639 , tz:"Asia/Kolkata" },
  { name:"Hyderabad",      country:"India",        lat:17.3850,  lng:78.4867 , tz:"Asia/Kolkata" },
  { name:"Bangalore",      country:"India",        lat:12.9716,  lng:77.5946 , tz:"Asia/Kolkata" },
  { name:"Chennai",        country:"India",        lat:13.0827,  lng:80.2707 , tz:"Asia/Kolkata" },
  { name:"Ahmedabad",      country:"India",        lat:23.0225,  lng:72.5714 , tz:"Asia/Kolkata" },
  { name:"Lucknow",        country:"India",        lat:26.8467,  lng:80.9462 , tz:"Asia/Kolkata" },
  { name:"Patna",          country:"India",        lat:25.5941,  lng:85.1376 , tz:"Asia/Kolkata" },
  { name:"Bhopal",         country:"India",        lat:23.2599,  lng:77.4126 , tz:"Asia/Kolkata" },
  { name:"Srinagar",       country:"India",        lat:34.0837,  lng:74.7973 , tz:"Asia/Kolkata" },
  { name:"Aligarh",        country:"India",        lat:27.8974,  lng:78.0880 , tz:"Asia/Kolkata" },
  { name:"Agra",           country:"India",        lat:27.1767,  lng:78.0081 , tz:"Asia/Kolkata" },
  { name:"Varanasi",       country:"India",        lat:25.3176,  lng:82.9739 , tz:"Asia/Kolkata" },
  { name:"Meerut",         country:"India",        lat:28.9845,  lng:77.7064 , tz:"Asia/Kolkata" },
  { name:"Moradabad",      country:"India",        lat:28.8386,  lng:78.7733 , tz:"Asia/Kolkata" },
  { name:"Jammu",          country:"India",        lat:32.7266,  lng:74.8570 , tz:"Asia/Kolkata" },
  // ── Iran ──
  { name:"Tehran",         country:"Iran",         lat:35.6892,  lng:51.3890 , tz:"Asia/Tehran" },
  { name:"Mashhad",        country:"Iran",         lat:36.2605,  lng:59.6168 , tz:"Asia/Tehran" },
  { name:"Isfahan",        country:"Iran",         lat:32.6546,  lng:51.6680 , tz:"Asia/Tehran" },
  { name:"Tabriz",         country:"Iran",         lat:38.0962,  lng:46.2738 , tz:"Asia/Tehran" },
  { name:"Shiraz",         country:"Iran",         lat:29.5918,  lng:52.5837 , tz:"Asia/Tehran" },
  // ── Iraq ──
  { name:"Baghdad",        country:"Iraq",         lat:33.3152,  lng:44.3661 , tz:"Asia/Baghdad" },
  { name:"Mosul",          country:"Iraq",         lat:36.3350,  lng:43.1189 , tz:"Asia/Baghdad" },
  { name:"Basra",          country:"Iraq",         lat:30.5085,  lng:47.7804 , tz:"Asia/Baghdad" },
  { name:"Erbil",          country:"Iraq",         lat:36.1911,  lng:44.0092 , tz:"Asia/Baghdad" },
  { name:"Najaf",          country:"Iraq",         lat:31.9966,  lng:44.3227 , tz:"Asia/Baghdad" },
  { name:"Karbala",        country:"Iraq",         lat:32.6158,  lng:44.0244 , tz:"Asia/Baghdad" },
  // ── Qatar / Kuwait / Bahrain / Oman ──
  { name:"Doha",           country:"Qatar",        lat:25.2854,  lng:51.5310 , tz:"Asia/Qatar" },
  { name:"Kuwait City",    country:"Kuwait",       lat:29.3759,  lng:47.9774 , tz:"Asia/Kuwait" },
  { name:"Manama",         country:"Bahrain",      lat:26.2235,  lng:50.5876 , tz:"Asia/Bahrain" },
  { name:"Muscat",         country:"Oman",         lat:23.5880,  lng:58.3829 , tz:"Asia/Muscat" },
  { name:"Salalah",        country:"Oman",         lat:17.0151,  lng:54.0924 , tz:"Asia/Muscat" },
  // ── Levant ──
  { name:"Amman",          country:"Jordan",       lat:31.9454,  lng:35.9284 , tz:"Asia/Amman" },
  { name:"Irbid",          country:"Jordan",       lat:32.5556,  lng:35.8500 , tz:"Asia/Amman" },
  { name:"Beirut",         country:"Lebanon",      lat:33.8938,  lng:35.5018 , tz:"Asia/Beirut" },
  { name:"Damascus",       country:"Syria",        lat:33.5138,  lng:36.2765 , tz:"Asia/Damascus" },
  { name:"Aleppo",         country:"Syria",        lat:36.2021,  lng:37.1343 , tz:"Asia/Damascus" },
  { name:"Jerusalem",      country:"Palestine",    lat:31.7683,  lng:35.2137 , tz:"Asia/Hebron" },
  { name:"Gaza",           country:"Palestine",    lat:31.5017,  lng:34.4668 , tz:"Asia/Hebron" },
  { name:"Ramallah",       country:"Palestine",    lat:31.9038,  lng:35.2034 , tz:"Asia/Hebron" },
  // ── North Africa ──
  { name:"Casablanca",     country:"Morocco",      lat:33.5731,  lng:-7.5898 , tz:"Africa/Casablanca" },
  { name:"Rabat",          country:"Morocco",      lat:34.0209,  lng:-6.8416 , tz:"Africa/Casablanca" },
  { name:"Marrakech",      country:"Morocco",      lat:31.6295,  lng:-7.9811 , tz:"Africa/Casablanca" },
  { name:"Fes",            country:"Morocco",      lat:34.0181,  lng:-5.0078 , tz:"Africa/Casablanca" },
  { name:"Tangier",        country:"Morocco",      lat:35.7595,  lng:-5.8340 , tz:"Africa/Casablanca" },
  { name:"Algiers",        country:"Algeria",      lat:36.7372,  lng:3.0865  , tz:"Africa/Algiers" },
  { name:"Oran",           country:"Algeria",      lat:35.6911,  lng:-0.6417 , tz:"Africa/Algiers" },
  { name:"Constantine",    country:"Algeria",      lat:36.3650,  lng:6.6147  , tz:"Africa/Algiers" },
  { name:"Tunis",          country:"Tunisia",      lat:36.8065,  lng:10.1815 , tz:"Africa/Tunis" },
  { name:"Sfax",           country:"Tunisia",      lat:34.7406,  lng:10.7603 , tz:"Africa/Tunis" },
  { name:"Tripoli",        country:"Libya",        lat:32.8872,  lng:13.1913 , tz:"Africa/Tripoli" },
  { name:"Benghazi",       country:"Libya",        lat:32.1155,  lng:20.0868 , tz:"Africa/Tripoli" },
  { name:"Khartoum",       country:"Sudan",        lat:15.5007,  lng:32.5599 , tz:"Africa/Khartoum" },
  { name:"Omdurman",       country:"Sudan",        lat:15.6449,  lng:32.4777 , tz:"Africa/Khartoum" },
  // ── Sub-Saharan Africa ──
  { name:"Lagos",          country:"Nigeria",      lat:6.5244,   lng:3.3792  , tz:"Africa/Lagos" },
  { name:"Kano",           country:"Nigeria",      lat:11.9964,  lng:8.5167  , tz:"Africa/Lagos" },
  { name:"Abuja",          country:"Nigeria",      lat:9.0765,   lng:7.3986  , tz:"Africa/Lagos" },
  { name:"Nairobi",        country:"Kenya",        lat:-1.2921,  lng:36.8219 , tz:"Africa/Nairobi" },
  { name:"Mombasa",        country:"Kenya",        lat:-4.0435,  lng:39.6682 , tz:"Africa/Nairobi" },
  { name:"Accra",          country:"Ghana",        lat:5.6037,   lng:-0.1870 , tz:"Africa/Accra" },
  { name:"Addis Ababa",    country:"Ethiopia",     lat:9.0320,   lng:38.7469 , tz:"Africa/Addis_Ababa" },
  { name:"Dakar",          country:"Senegal",      lat:14.7167,  lng:-17.4677, tz:"Africa/Dakar" },
  { name:"Dar es Salaam",  country:"Tanzania",     lat:-6.7924,  lng:39.2083 , tz:"Africa/Dar_es_Salaam" },
  { name:"Kampala",        country:"Uganda",       lat:0.3476,   lng:32.5825 , tz:"Africa/Kampala" },
  { name:"Mogadishu",      country:"Somalia",      lat:2.0469,   lng:45.3182 , tz:"Africa/Mogadishu" },
  { name:"Bamako",         country:"Mali",         lat:12.6392,  lng:-8.0029 , tz:"Africa/Bamako" },
  { name:"Conakry",        country:"Guinea",       lat:9.6412,   lng:-13.5784, tz:"Africa/Conakry" },
  { name:"Nouakchott",     country:"Mauritania",   lat:18.0735,  lng:-15.9582, tz:"Africa/Nouakchott" },
  { name:"Meknes",         country:"Morocco",      lat:33.8731,  lng:-5.5407 , tz:"Africa/Casablanca" },
  { name:"Agadir",         country:"Morocco",      lat:30.4278,  lng:-9.5981 , tz:"Africa/Casablanca" },
  { name:"Oujda",          country:"Morocco",      lat:34.6814,  lng:-1.9086 , tz:"Africa/Casablanca" },
  { name:"Kenitra",        country:"Morocco",      lat:34.2610,  lng:-6.5802 , tz:"Africa/Casablanca" },
  { name:"Tetouan",        country:"Morocco",      lat:35.5785,  lng:-5.3684 , tz:"Africa/Casablanca" },
  { name:"Annaba",         country:"Algeria",      lat:36.9000,  lng:7.7667  , tz:"Africa/Algiers" },
  { name:"Blida",          country:"Algeria",      lat:36.4703,  lng:2.8277  , tz:"Africa/Algiers" },
  { name:"Batna",          country:"Algeria",      lat:35.5559,  lng:6.1741  , tz:"Africa/Algiers" },
  { name:"Setif",          country:"Algeria",      lat:36.1898,  lng:5.4108  , tz:"Africa/Algiers" },
  { name:"Sousse",         country:"Tunisia",      lat:35.8256,  lng:10.6369 , tz:"Africa/Tunis" },
  { name:"Kairouan",       country:"Tunisia",      lat:35.6781,  lng:10.0963 , tz:"Africa/Tunis" },
  { name:"Misrata",        country:"Libya",        lat:32.3754,  lng:15.0925 , tz:"Africa/Tripoli" },
  // ── Europe ──
  { name:"Paris",          country:"France",       lat:48.8566,  lng:2.3522  , tz:"Europe/Paris" },
  { name:"Lyon",           country:"France",       lat:45.7640,  lng:4.8357  , tz:"Europe/Paris" },
  { name:"Marseille",      country:"France",       lat:43.2965,  lng:5.3698  , tz:"Europe/Paris" },
  { name:"Berlin",         country:"Germany",      lat:52.5200,  lng:13.4050 , tz:"Europe/Berlin" },
  { name:"Hamburg",        country:"Germany",      lat:53.5753,  lng:10.0153 , tz:"Europe/Berlin" },
  { name:"Munich",         country:"Germany",      lat:48.1351,  lng:11.5820 , tz:"Europe/Berlin" },
  { name:"Cologne",        country:"Germany",      lat:50.9333,  lng:6.9500  , tz:"Europe/Berlin" },
  { name:"Frankfurt",      country:"Germany",      lat:50.1109,  lng:8.6821  , tz:"Europe/Berlin" },
  { name:"Amsterdam",      country:"Netherlands",  lat:52.3676,  lng:4.9041  , tz:"Europe/Amsterdam" },
  { name:"Rotterdam",      country:"Netherlands",  lat:51.9244,  lng:4.4777  , tz:"Europe/Amsterdam" },
  { name:"Brussels",       country:"Belgium",      lat:50.8503,  lng:4.3517  , tz:"Europe/Brussels" },
  { name:"Rome",           country:"Italy",        lat:41.9028,  lng:12.4964 , tz:"Europe/Rome" },
  { name:"Milan",          country:"Italy",        lat:45.4654,  lng:9.1859  , tz:"Europe/Rome" },
  { name:"Madrid",         country:"Spain",        lat:40.4168,  lng:-3.7038 , tz:"Europe/Madrid" },
  { name:"Barcelona",      country:"Spain",        lat:41.3851,  lng:2.1734  , tz:"Europe/Madrid" },
  { name:"Stockholm",      country:"Sweden",       lat:59.3293,  lng:18.0686 , tz:"Europe/Stockholm" },
  { name:"Gothenburg",     country:"Sweden",       lat:57.7089,  lng:11.9746 , tz:"Europe/Stockholm" },
  { name:"Malmö",          country:"Sweden",       lat:55.6050,  lng:13.0038 , tz:"Europe/Stockholm" },
  { name:"Copenhagen",     country:"Denmark",      lat:55.6761,  lng:12.5683 , tz:"Europe/Copenhagen" },
  { name:"Oslo",           country:"Norway",       lat:59.9139,  lng:10.7522 , tz:"Europe/Oslo" },
  { name:"Helsinki",       country:"Finland",      lat:60.1699,  lng:24.9384 , tz:"Europe/Helsinki" },
  { name:"Vienna",         country:"Austria",      lat:48.2082,  lng:16.3738 , tz:"Europe/Vienna" },
  { name:"Zurich",         country:"Switzerland",  lat:47.3769,  lng:8.5417  , tz:"Europe/Zurich" },
  { name:"Athens",         country:"Greece",       lat:37.9838,  lng:23.7275 , tz:"Europe/Athens" },
  { name:"Lisbon",         country:"Portugal",     lat:38.7223,  lng:-9.1393 , tz:"Europe/Lisbon" },
  { name:"Warsaw",         country:"Poland",       lat:52.2297,  lng:21.0122 , tz:"Europe/Warsaw" },
  { name:"Kraków",         country:"Poland",       lat:50.0647,  lng:19.9450 , tz:"Europe/Warsaw" },
  { name:"Budapest",       country:"Hungary",      lat:47.4979,  lng:19.0402 , tz:"Europe/Budapest" },
  { name:"Prague",         country:"Czechia",      lat:50.0755,  lng:14.4378 , tz:"Europe/Prague" },
  { name:"Moscow",         country:"Russia",       lat:55.7558,  lng:37.6173 , tz:"Europe/Moscow" },
  { name:"Kazan",          country:"Russia",       lat:55.8304,  lng:49.0661 , tz:"Europe/Moscow" },
  { name:"Bristol",        country:"UK",           lat:51.4545,  lng:-2.5879 , tz:"Europe/London" },
  { name:"Cardiff",        country:"UK",           lat:51.4816,  lng:-3.1791 , tz:"Europe/London" },
  { name:"Newcastle",      country:"UK",           lat:54.9783,  lng:-1.6178 , tz:"Europe/London" },
  { name:"Blackburn",      country:"UK",           lat:53.7486,  lng:-2.4823 , tz:"Europe/London" },
  { name:"Dewsbury",       country:"UK",           lat:53.6912,  lng:-1.6299 , tz:"Europe/London" },
  { name:"Nice",           country:"France",       lat:43.7102,  lng:7.2620  , tz:"Europe/Paris" },
  { name:"Toulouse",       country:"France",       lat:43.6047,  lng:1.4442  , tz:"Europe/Paris" },
  { name:"Strasbourg",     country:"France",       lat:48.5734,  lng:7.7521  , tz:"Europe/Paris" },
  { name:"Lille",          country:"France",       lat:50.6292,  lng:3.0573  , tz:"Europe/Paris" },
  { name:"Bordeaux",       country:"France",       lat:44.8378,  lng:-0.5792 , tz:"Europe/Paris" },
  { name:"Stuttgart",      country:"Germany",      lat:48.7758,  lng:9.1829  , tz:"Europe/Berlin" },
  { name:"Düsseldorf",     country:"Germany",      lat:51.2277,  lng:6.7735  , tz:"Europe/Berlin" },
  { name:"Dortmund",       country:"Germany",      lat:51.5136,  lng:7.4653  , tz:"Europe/Berlin" },
  { name:"Essen",          country:"Germany",      lat:51.4556,  lng:7.0116  , tz:"Europe/Berlin" },
  { name:"Bremen",         country:"Germany",      lat:53.0793,  lng:8.8017  , tz:"Europe/Berlin" },
  { name:"The Hague",      country:"Netherlands",  lat:52.0705,  lng:4.3007  , tz:"Europe/Amsterdam" },
  { name:"Utrecht",        country:"Netherlands",  lat:52.0907,  lng:5.1214  , tz:"Europe/Amsterdam" },
  { name:"Antwerp",        country:"Belgium",      lat:51.2194,  lng:4.4025  , tz:"Europe/Brussels" },
  { name:"Naples",         country:"Italy",        lat:40.8518,  lng:14.2681 , tz:"Europe/Rome" },
  { name:"Turin",          country:"Italy",        lat:45.0703,  lng:7.6869  , tz:"Europe/Rome" },
  { name:"Valencia",       country:"Spain",        lat:39.4699,  lng:-0.3763 , tz:"Europe/Madrid" },
  { name:"Málaga",         country:"Spain",        lat:36.7213,  lng:-4.4214 , tz:"Europe/Madrid" },
  { name:"Sarajevo",       country:"Bosnia",       lat:43.8563,  lng:18.4131 , tz:"Europe/Sarajevo" },
  { name:"Pristina",       country:"Kosovo",       lat:42.6629,  lng:21.1655 , tz:"Europe/Belgrade" },
  { name:"Tirana",         country:"Albania",      lat:41.3275,  lng:19.8187 , tz:"Europe/Tirane" },
  { name:"Skopje",         country:"North Macedonia",lat:41.9981,lng:21.4254 , tz:"Europe/Skopje" },
  { name:"Sofia",          country:"Bulgaria",     lat:42.6977,  lng:23.3219 , tz:"Europe/Sofia" },
  { name:"Bucharest",      country:"Romania",      lat:44.4268,  lng:26.1025 , tz:"Europe/Bucharest" },
  { name:"Kyiv",           country:"Ukraine",      lat:50.4501,  lng:30.5234 , tz:"Europe/Kyiv" },
  { name:"Dublin",         country:"Ireland",      lat:53.3498,  lng:-6.2603 , tz:"Europe/Dublin" },
  { name:"Geneva",         country:"Switzerland",  lat:46.2044,  lng:6.1432  , tz:"Europe/Zurich" },
  { name:"St. Petersburg", country:"Russia",       lat:59.9343,  lng:30.3351 , tz:"Europe/Moscow" },
  // ── Central Asia ──
  { name:"Tashkent",       country:"Uzbekistan",   lat:41.2995,  lng:69.2401 , tz:"Asia/Tashkent" },
  { name:"Samarkand",      country:"Uzbekistan",   lat:39.6542,  lng:66.9597 , tz:"Asia/Tashkent" },
  { name:"Almaty",         country:"Kazakhstan",   lat:43.2220,  lng:76.8512 , tz:"Asia/Almaty" },
  { name:"Nur-Sultan",     country:"Kazakhstan",   lat:51.1801,  lng:71.4460 , tz:"Asia/Almaty" },
  { name:"Bishkek",        country:"Kyrgyzstan",   lat:42.8746,  lng:74.5698 , tz:"Asia/Bishkek" },
  { name:"Dushanbe",       country:"Tajikistan",   lat:38.5598,  lng:68.7870 , tz:"Asia/Dushanbe" },
  { name:"Ashgabat",       country:"Turkmenistan", lat:37.9601,  lng:58.3261 , tz:"Asia/Ashgabat" },
  { name:"Baku",           country:"Azerbaijan",   lat:40.4093,  lng:49.8671 , tz:"Asia/Baku" },
  // ── Afghanistan ──
  { name:"Kabul",          country:"Afghanistan",  lat:34.5553,  lng:69.2075 , tz:"Asia/Kabul" },
  { name:"Kandahar",       country:"Afghanistan",  lat:31.6289,  lng:65.7372 , tz:"Asia/Kabul" },
  { name:"Herat",          country:"Afghanistan",  lat:34.3482,  lng:62.2040 , tz:"Asia/Kabul" },
  { name:"Mazar-i-Sharif", country:"Afghanistan",  lat:36.7069,  lng:67.1107 , tz:"Asia/Kabul" },
  // ── Southeast Asia ──
  { name:"Singapore",      country:"Singapore",    lat:1.3521,   lng:103.8198, tz:"Asia/Singapore" },
  { name:"Colombo",        country:"Sri Lanka",    lat:6.9271,   lng:79.8612 , tz:"Asia/Colombo" },
  { name:"Manila",         country:"Philippines",  lat:14.5995,  lng:120.9842, tz:"Asia/Manila" },
  { name:"Cotabato",       country:"Philippines",  lat:7.2236,   lng:124.2456, tz:"Asia/Manila" },
  { name:"Bangkok",        country:"Thailand",     lat:13.7563,  lng:100.5018, tz:"Asia/Bangkok" },
  { name:"Pattani",        country:"Thailand",     lat:6.8697,   lng:101.2505, tz:"Asia/Bangkok" },
  { name:"Yangon",         country:"Myanmar",      lat:16.8661,  lng:96.1951 , tz:"Asia/Yangon" },
  { name:"Ho Chi Minh",    country:"Vietnam",      lat:10.8231,  lng:106.6297, tz:"Asia/Ho_Chi_Minh" },
  { name:"Phnom Penh",     country:"Cambodia",     lat:11.5564,  lng:104.9282, tz:"Asia/Phnom_Penh" },
  // ── East Asia ──
  { name:"Beijing",        country:"China",        lat:39.9042,  lng:116.4074, tz:"Asia/Shanghai" },
  { name:"Urumqi",         country:"China",        lat:43.8256,  lng:87.6168 , tz:"Asia/Urumqi" },
  { name:"Kashgar",        country:"China",        lat:39.4704,  lng:75.9895 , tz:"Asia/Urumqi" },
  // ── Australia / NZ ──
  { name:"Sydney",         country:"Australia",    lat:-33.8688, lng:151.2093, tz:"Australia/Sydney" },
  { name:"Melbourne",      country:"Australia",    lat:-37.8136, lng:144.9631, tz:"Australia/Melbourne" },
  { name:"Brisbane",       country:"Australia",    lat:-27.4698, lng:153.0251, tz:"Australia/Brisbane" },
  { name:"Perth",          country:"Australia",    lat:-31.9505, lng:115.8605, tz:"Australia/Perth" },
  { name:"Adelaide",       country:"Australia",    lat:-34.9285, lng:138.6007, tz:"Australia/Adelaide" },
  { name:"Auckland",       country:"New Zealand",  lat:-36.8485, lng:174.7633, tz:"Pacific/Auckland" },
  // ── South America ──
  { name:"São Paulo",      country:"Brazil",       lat:-23.5505, lng:-46.6333, tz:"America/Sao_Paulo" },
  { name:"Buenos Aires",   country:"Argentina",    lat:-34.6037, lng:-58.3816, tz:"America/Argentina/Buenos_Aires" },
  { name:"Bogotá",         country:"Colombia",     lat:4.7110,   lng:-74.0721, tz:"America/Bogota" },
  { name:"Lima",           country:"Peru",         lat:-12.0464, lng:-77.0428, tz:"America/Lima" },
  { name:"Caracas",        country:"Venezuela",    lat:10.4806,  lng:-66.9036, tz:"America/Caracas" },
  // ── Others ──
  { name:"Kathmandu",      country:"Nepal",        lat:27.7172,  lng:85.3240 , tz:"Asia/Kathmandu" },

  // ── Central Asia ──
  { name:"Shymkent",       country:"Kazakhstan",   lat:42.3417,  lng:69.5901 , tz:"Asia/Almaty" },
  { name:"Bukhara",        country:"Uzbekistan",   lat:39.7747,  lng:64.4286 , tz:"Asia/Samarkand" },
  { name:"Osh",            country:"Kyrgyzstan",   lat:40.5283,  lng:72.7985 , tz:"Asia/Bishkek" },
  { name:"Ganja",          country:"Azerbaijan",   lat:40.6828,  lng:46.3606 , tz:"Asia/Baku" },

  // ── Afghanistan (more) ──
  { name:"Jalalabad",      country:"Afghanistan",  lat:34.4265,  lng:70.4515 , tz:"Asia/Kabul" },

  // ── West Africa ──
  { name:"Kaduna",         country:"Nigeria",      lat:10.5222,  lng:7.4383  , tz:"Africa/Lagos" },
  { name:"Sokoto",         country:"Nigeria",      lat:13.0059,  lng:5.2476  , tz:"Africa/Lagos" },
  { name:"Maiduguri",      country:"Nigeria",      lat:11.8333,  lng:13.1500 , tz:"Africa/Lagos" },
  { name:"Niamey",         country:"Niger",        lat:13.5128,  lng:2.1128  , tz:"Africa/Niamey" },
  { name:"Zinder",         country:"Niger",        lat:13.8053,  lng:8.9881  , tz:"Africa/Niamey" },
  { name:"Touba",          country:"Senegal",      lat:14.8500,  lng:-15.8833, tz:"Africa/Dakar" },
  { name:"Banjul",         country:"Gambia",       lat:13.4549,  lng:-16.5790, tz:"Africa/Banjul" },
  { name:"Freetown",       country:"Sierra Leone", lat:8.4657,   lng:-13.2317, tz:"Africa/Freetown" },
  { name:"Ouagadougou",    country:"Burkina Faso", lat:12.3714,  lng:-1.5197 , tz:"Africa/Ouagadougou" },
  { name:"N'Djamena",      country:"Chad",         lat:12.1348,  lng:15.0557 , tz:"Africa/Ndjamena" },

  // ── East Africa / Horn ──
  { name:"Hargeisa",       country:"Somalia",      lat:9.5600,   lng:44.0650 , tz:"Africa/Mogadishu" },
  { name:"Djibouti",       country:"Djibouti",     lat:11.5721,  lng:43.1456 , tz:"Africa/Djibouti" },
  { name:"Moroni",         country:"Comoros",      lat:-11.7172, lng:43.2473 , tz:"Indian/Comoro" },
  { name:"Zanzibar",       country:"Tanzania",     lat:-6.1659,  lng:39.2026 , tz:"Africa/Dar_es_Salaam" },

  // ── Southeast Asia (more) ──
  { name:"Bandar Seri Begawan", country:"Brunei",  lat:4.9031,   lng:114.9398, tz:"Asia/Brunei" },
  { name:"Malé",           country:"Maldives",     lat:4.1755,   lng:73.5093 , tz:"Indian/Maldives" },
  { name:"Padang",         country:"Indonesia",    lat:-0.9471,  lng:100.4172, tz:"Asia/Jakarta" },
  { name:"Banda Aceh",     country:"Indonesia",    lat:5.5483,   lng:95.3238 , tz:"Asia/Jakarta" },
  { name:"Pekanbaru",      country:"Indonesia",    lat:0.5071,   lng:101.4478, tz:"Asia/Jakarta" },
  { name:"Ipoh",           country:"Malaysia",     lat:4.5975,   lng:101.0901, tz:"Asia/Kuala_Lumpur" },
  { name:"Shah Alam",      country:"Malaysia",     lat:3.0733,   lng:101.5185, tz:"Asia/Kuala_Lumpur" },

  // ── South Asia (more) ──
  { name:"Chattogram",     country:"Bangladesh",   lat:22.3569,  lng:91.7832 , tz:"Asia/Dhaka" },

  // ── Others ──
];

const MONTH_NAMES = ["January","February","March","April","May","June",
                     "July","August","September","October","November","December"];

/* ─── Math helpers ───────────────────────────────────────────── */
const toRad = d => d * Math.PI / 180;
const toDeg = r => r * 180 / Math.PI;
const fixAngle = a => a - 360 * Math.floor(a / 360);
const fixHour  = a => a - 24  * Math.floor(a / 24);

/* ─── Core Prayer Time Calculator (PrayTimes algorithm) ─────── */
function calcPrayerTimes(date, lat, lng, methodId = "ISNA", asrShadow = 1, tzOffset = null, highLat = "angle") {
  const method = CALC_METHODS.find(m => m.id === methodId) || CALC_METHODS[0];

  const year  = date.getFullYear();
  const month = date.getMonth() + 1;
  const day   = date.getDate();
  // Use the city's UTC offset (hours). If not given, estimate from longitude.
  const tz    = tzOffset !== null ? tzOffset : Math.round(lng / 15);

  // Julian date
  let Y = year, M = month, D = day + 0.5; // midday
  if (M <= 2) { Y--; M += 12; }
  const A = Math.floor(Y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const JD = Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + D + B - 1524.5;

  // Sun position
  const T  = (JD - 2451545.0) / 36525;
  const L0 = fixAngle(280.46646 + 36000.76983 * T);
  const M0 = toRad(fixAngle(357.52911 + 35999.05029 * T));
  const C  = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M0)
           + (0.019993 - 0.000101 * T) * Math.sin(2 * M0)
           + 0.000289 * Math.sin(3 * M0);
  const sunLon  = toRad(L0 + C);
  const obliq   = toRad(23.439291 - 0.013004 * T);
  const ra      = toDeg(Math.atan2(Math.cos(obliq) * Math.sin(sunLon), Math.cos(sunLon))) / 15;
  const decl    = toDeg(Math.asin(Math.sin(obliq) * Math.sin(sunLon)));
  const eqTime  = (ra - L0 / 15) * 60; // minutes

  // Solar noon (local time)
  const noon = 12 - lng / 15 - eqTime / 60 + tz;

  // Hour angle helper
  const hourAngle = (angle) => {
    const latR  = toRad(lat);
    const declR = toRad(decl);
    const cosH  = (Math.sin(toRad(angle)) - Math.sin(latR) * Math.sin(declR))
                / (Math.cos(latR) * Math.cos(declR));
    if (Math.abs(cosH) > 1) return null;
    return toDeg(Math.acos(cosH)) / 15;
  };

  // Asr hour angle
  const asrAngle = () => {
    const latR  = toRad(lat);
    const declR = toRad(decl);
    const angle = toDeg(Math.atan(1 / (asrShadow + Math.tan(Math.abs(latR - declR)))));
    const cosH  = (Math.sin(toRad(angle)) - Math.sin(latR) * Math.sin(declR))
                / (Math.cos(latR) * Math.cos(declR));
    if (Math.abs(cosH) > 1) return null;
    return toDeg(Math.acos(cosH)) / 15;
  };

  const fmt = (h) => {
    if (h === null || h === undefined || isNaN(h)) return "N/A";
    const total = ((h % 24) + 24) % 24;
    const hh = Math.floor(total);
    const mm = Math.round((total - hh) * 60);
    const mmSafe = mm >= 60 ? 59 : mm;
    return `${String(hh).padStart(2,"0")}:${String(mmSafe).padStart(2,"0")}`;
  };

  const sunriseH = hourAngle(-0.833);
  const asrH     = asrAngle();

  // Base (unadjusted) times as fractional hours
  const sunriseTime = noon - (sunriseH !== null ? sunriseH : 0);
  const sunsetTime  = noon + (sunriseH !== null ? sunriseH : 0); // = Maghrib

  const fajrH = hourAngle(-method.fajr);
  let fajrTime = (fajrH !== null) ? noon - fajrH : null;

  let ishaTime;
  if (method.ishaMin) {
    ishaTime = sunsetTime + method.isha / 60; // fixed minutes after Maghrib
  } else {
    const ishaH = hourAngle(-method.isha);
    ishaTime = (ishaH !== null) ? noon + ishaH : null;
  }

  // ── High-latitude adjustment ──
  // At far-north/south latitudes the sun may not reach the twilight angle,
  // or does so at extreme hours. We cap Fajr/Isha relative to night length.
  // "angle" (Angle-Based, used by IslamicFinder): portion = angle / 60.
  // "night1_2" (Middle of Night): portion = 1/2.  "night1_7": portion = 1/7.
  if (highLat && highLat !== "none") {
    const nightLen = (24 - (sunsetTime - sunriseTime)); // hours of night
    const portion = (frac) => frac * nightLen;
    const fajrPortion = highLat === "night1_2" ? portion(1/2)
                      : highLat === "night1_7" ? portion(1/7)
                      : portion(method.fajr / 60); // angle-based
    const ishaPortion = highLat === "night1_2" ? portion(1/2)
                      : highLat === "night1_7" ? portion(1/7)
                      : portion((method.ishaMin ? 18 : method.isha) / 60);
    // Fajr must not be earlier than (sunrise - allowed portion)
    const fajrMin = sunriseTime - fajrPortion;
    if (fajrTime === null || fajrTime < fajrMin) fajrTime = fajrMin;
    // Isha must not be later than (sunset + allowed portion)
    const ishaMax = sunsetTime + ishaPortion;
    if (ishaTime === null || ishaTime > ishaMax) ishaTime = ishaMax;
  } else {
    if (fajrTime === null) fajrTime = sunriseTime; // fallbacks if no twilight
    if (ishaTime === null) ishaTime = sunsetTime;
  }

  return {
    Fajr:    fmt(fajrTime),
    Sunrise: fmt(sunriseTime),
    Dhuhr:   fmt(noon),
    Asr:     fmt(noon + (asrH !== null ? asrH : 0)),
    Maghrib: fmt(sunsetTime),
    Isha:    fmt(ishaTime),
  };
}

/* ─── Timezone helpers ───────────────────────────────────────── */
// Get a city's real UTC offset (in hours) for a given date, DST-aware, via IANA tz.
function getCityOffset(date, ianaTz, lng) {
  if (ianaTz) {
    try {
      const dtf = new Intl.DateTimeFormat("en-US", {
        timeZone: ianaTz, timeZoneName: "shortOffset",
      });
      const parts = dtf.formatToParts(date);
      const tzPart = parts.find(p => p.type === "timeZoneName")?.value || "";
      const m = tzPart.match(/GMT([+-]\d{1,2})(?::(\d{2}))?/);
      if (m) {
        const h = parseInt(m[1], 10);
        const min = m[2] ? parseInt(m[2], 10) : 0;
        return h + (h < 0 ? -min/60 : min/60);
      }
    } catch { /* fall through */ }
  }
  // Fallback: estimate from longitude
  return Math.round((lng || 0) / 15);
}

// Get the current local time string in a city's timezone
function getCityNow(date, ianaTz) {
  if (!ianaTz) return null;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: ianaTz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).format(date);
  } catch { return null; }
}

const calcPrayerTimesTz = (date, city, methodId, asrShadow, highLat="angle") =>
  calcPrayerTimes(date, city.lat, city.lng, methodId, asrShadow,
    getCityOffset(date, city.tz, city.lng), highLat);


function toHijri(date) {
  // Use the browser's Umm al-Qura Islamic calendar (accurate & standard).
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric", month: "numeric", year: "numeric",
    }).formatToParts(date);
    const get = t => parts.find(p => p.type === t)?.value;
    const day = parseInt(get("day"), 10);
    const month = parseInt(get("month"), 10) - 1; // 0-indexed
    const year = parseInt(get("year"), 10);
    if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
      return { day, month, year };
    }
  } catch { /* fall back below */ }

  // Fallback: arithmetic conversion (approximate)
  const y = date.getFullYear(), m = date.getMonth()+1, d = date.getDate();
  let jd = Math.floor((14+m)/12);
  let yy = y+4800-jd, mm = m+12*jd-3;
  let jdn = d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045;
  const l = jdn-1948440+10632, n = Math.floor((l-1)/10631), ll = l-10631*n+354;
  const j = Math.floor((10985-ll)/5316)*Math.floor((50*ll)/17719)+Math.floor(ll/5670)*Math.floor((43*ll)/15238);
  const lll = ll-Math.floor((30-j)/15)*Math.floor((17719*j)/50)-Math.floor(j/16)*Math.floor((15238*j)/43)+29;
  let hm = Math.ceil(lll/29.5);
  let hyear = 30*n+j-30;
  if (hm > 12) { hm = 1; hyear += 1; }
  return { day: Math.max(1, Math.floor(lll - 29.5*Math.floor(hm-1))), month: hm-1, year: hyear };
}

/* ─── Qibla ──────────────────────────────────────────────────── */
function getQibla(lat, lng) {
  const mLat=21.3891, mLng=39.8579;
  const dLng = toRad(mLng - lng);
  const y = Math.sin(dLng) * Math.cos(toRad(mLat));
  const x = Math.cos(toRad(lat))*Math.sin(toRad(mLat)) - Math.sin(toRad(lat))*Math.cos(toRad(mLat))*Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function haversine(lat1,lng1,lat2,lng2) {
  const R=6371, dL=toRad(lat2-lat1), dG=toRad(lng2-lng1);
  const a = Math.sin(dL/2)**2 + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dG/2)**2;
  return Math.round(R*2*Math.asin(Math.sqrt(a)));
}

/* ─── Formatting ─────────────────────────────────────────────── */
function fmt12(t) {
  if (!t || t === "N/A") return "—";
  const [h, m] = t.split(":").map(Number);
  return `${h%12||12}:${String(m).padStart(2,"0")} ${h>=12?"PM":"AM"}`;
}
function timeToMin(t) {
  if (!t || t === "N/A") return -1;
  const [h,m] = t.split(":").map(Number);
  return h*60+m;
}

/* ─── Generate full month data ───────────────────────────────── */
function getMonthTimings(year, month, city, methodId, asrShadow, highLat="angle") {
  const days = new Date(year, month, 0).getDate();
  return Array.from({length: days}, (_, i) => {
    const d = new Date(year, month-1, i+1, 12);
    return { day: i+1, hijri: toHijri(d), timings: calcPrayerTimesTz(d, city, methodId, asrShadow, highLat) };
  });
}

/* ─── Generate full year data ────────────────────────────────── */
function getYearTimings(year, city, methodId, asrShadow, highLat="angle") {
  return MONTH_NAMES.map((mName, mIdx) => ({
    month: mName,
    monthNum: mIdx+1,
    days: getMonthTimings(year, mIdx+1, city, methodId, asrShadow, highLat),
  }));
}

/* ══════════════════════════════════════════════════════════════ */
/*  MAIN COMPONENT                                                */
/* ══════════════════════════════════════════════════════════════ */
export default function AthanApp() {
  // ── Load saved preferences (works in the deployed app; ignored if unavailable) ──
  const loadPref = (key, fallback) => {
    try {
      const v = localStorage.getItem("athan_" + key);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  };

  const [tab, setTab]           = useState("today");
  const [showInfo, setShowInfo] = useState(false);
  const [theme, setTheme]       = useState(() => loadPref("theme", "dark")); // dark | light
  const [lang, setLang]         = useState(() => loadPref("lang", "en"));   // en | ar
  const [city, setCity]         = useState(() => loadPref("city", POPULAR_CITIES[0]));
  const [methodId, setMethodId] = useState(() => loadPref("methodId", "ISNA"));
  const [asrMadh, setAsrMadh]   = useState(() => loadPref("asrMadh", 1)); // 1=Shafi, 2=Hanafi
  // Per-city manual adjustments: { "City|Country": {Fajr,Dhuhr,Asr,Maghrib,Isha} in minutes }
  const [adjustments, setAdjustments] = useState(() => loadPref("adjustments", {}));
  const [showAdjust, setShowAdjust]   = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [search, setSearch]         = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showMethod, setShowMethod] = useState(false);
  const [liveResults, setLiveResults] = useState([]);
  const [cityDB, setCityDB] = useState(null);       // loaded offline dataset
  const [dbStatus, setDbStatus] = useState("idle"); // idle | loading | ready | error
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");
  const searchTimerRef = useRef(null);

  const [now, setNow]               = useState(new Date());
  const [selDate, setSelDate]       = useState(new Date());
  const [selMonth, setSelMonth]     = useState(new Date().getMonth()+1);
  const [selYear, setSelYear]       = useState(new Date().getFullYear());
  const [timetableYear, setTimetableYear] = useState(new Date().getFullYear());

  const [timings, setTimings]     = useState(null);
  const [monthData, setMonthData] = useState(null);
  const [yearData, setYearData]   = useState(null);

  const [compassHeading, setCompassHeading] = useState(0);
  const [playMode, setPlayMode] = useState(() => {
    const v = loadPref("playMode", "notify"); // notify | silent
    return v === "silent" ? "silent" : "notify"; // migrate old "sound" -> notify
  });
  const searchRef = useRef(null);
  const lastFiredRef = useRef("");

  // Save preferences whenever they change (no-op if storage unavailable)
  useEffect(() => {
    const save = (k, v) => { try { localStorage.setItem("athan_"+k, JSON.stringify(v)); } catch {} };
    save("theme", theme);
    save("lang", lang);
    save("city", city);
    save("methodId", methodId);
    save("asrMadh", asrMadh);
    save("playMode", playMode);
    save("adjustments", adjustments);
  }, [theme, lang, city, methodId, asrMadh, playMode, adjustments]);

  // clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Prayer-time trigger: fires a notification when a prayer arrives (city local time)
  useEffect(() => {
    if (!timings) return;
    const cNow = getCityNow(now, city.tz);
    const cMin = cNow ? (()=>{const[h,m]=cNow.split(":").map(Number);return h*60+m;})() : now.getHours()*60+now.getMinutes();
    const cSec = cNow ? parseInt(cNow.split(":")[2],10) : now.getSeconds();
    let cDateStr;
    try { cDateStr = city.tz ? new Intl.DateTimeFormat("en-CA",{timeZone:city.tz}).format(now) : now.toLocaleDateString("en-CA"); }
    catch { cDateStr = now.toLocaleDateString("en-CA"); }
    for (const p of ["Fajr","Dhuhr","Asr","Maghrib","Isha"]) {
      if (timeToMin(timings[p]) === cMin && cSec === 0) {
        const key = `${cDateStr}-${p}`;
        if (lastFiredRef.current === key) return;
        lastFiredRef.current = key;

        if (playMode === "notify") {
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(`${p} prayer time`, {
              body: `It is now ${fmt12(timings[p])} — time for ${p} in ${city.name}.`,
            });
          }
        }
      }
    }
  }, [now, timings, playMode, city]);

  // device orientation
  useEffect(() => {
    const h = e => setCompassHeading(e.alpha || 0);
    window.addEventListener("deviceorientation", h);
    return () => window.removeEventListener("deviceorientation", h);
  }, []);

  // close dropdowns
  useEffect(() => {
    const h = e => {
      if (!e.target.closest(".search-box")) { setShowSearch(false); setLiveResults([]); setSearch(""); }
      if (!e.target.closest(".method-box")) setShowMethod(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  // Load the offline city database once, when the user first opens the search
  useEffect(() => {
    if (!showSearch || cityDB || dbStatus === "loading") return;
    setDbStatus("loading");
    fetch("cities.json")
      .then(r => { if (!r.ok) throw new Error("not found"); return r.json(); })
      .then(data => { setCityDB(data); setDbStatus("ready"); })
      .catch(() => setDbStatus("error"));
  }, [showSearch, cityDB, dbStatus]);

  // Local search over the offline dataset (debounced, fast)
  useEffect(() => {
    clearTimeout(searchTimerRef.current);
    if (search.length < 2 || !cityDB) { setLiveResults([]); return; }
    searchTimerRef.current = setTimeout(() => {
      const q = search.toLowerCase();
      const starts = [];
      const contains = [];
      for (let i = 0; i < cityDB.length; i++) {
        const c = cityDB[i];
        const nl = c.n.toLowerCase();
        if (nl === q || nl.startsWith(q)) starts.push(c);
        else if (nl.includes(q)) contains.push(c);
        if (starts.length >= 30) break; // enough strong matches
      }
      // Prefer name-starts-with matches (already population-sorted in the file),
      // then fall back to contains matches. Cap the list for performance.
      const picked = [...starts, ...contains].slice(0, 25).map(c => ({
        name: c.n, country: c.c, region: "", lat: c.a, lng: c.o, tz: c.t, live: true,
      }));
      setLiveResults(picked);
    }, 150);
  }, [search, cityDB]);

  // TODAY timings
  useEffect(() => {
    const t = calcPrayerTimesTz(selDate, effCity, methodId, asrMadh);
    setTimings(applyAdj(t));
  }, [city, methodId, asrMadh, selDate, adjustments]);

  // MONTHLY
  useEffect(() => {
    if (tab === "monthly") {
      const data = getMonthTimings(selYear, selMonth, effCity, methodId, asrMadh);
      setMonthData(data.map(d => ({ ...d, timings: applyAdj(d.timings) })));
    }
  }, [city, methodId, asrMadh, selMonth, selYear, tab, adjustments]);

  // YEARLY
  useEffect(() => {
    if (tab === "yearly") {
      const data = getYearTimings(timetableYear, effCity, methodId, asrMadh);
      setYearData(data.map(mo => ({ ...mo, days: mo.days.map(d => ({ ...d, timings: applyAdj(d.timings) })) })));
    }
  }, [city, methodId, asrMadh, timetableYear, tab, adjustments]);

  const localMatches = search.length > 0
    ? POPULAR_CITIES.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.country.toLowerCase().includes(search.toLowerCase()))
    : POPULAR_CITIES;

  // Merge local + live results, deduplicate by name+country
  const seenKeys = new Set(localMatches.map(c => c.name.toLowerCase()+c.country.toLowerCase()));
  const mergedLive = liveResults.filter(c => !seenKeys.has(c.name.toLowerCase()+c.country.toLowerCase()));
  const filteredCities = search.length > 0 ? [...localMatches, ...mergedLive] : POPULAR_CITIES;

  const hijri      = toHijri(now);
  const qiblaAngle = getQibla(city.lat, city.lng);
  const distMecca  = haversine(city.lat, city.lng, 21.3891, 39.8579);

  // City's local clock string + minutes-since-midnight (DST aware)
  const cityClock = getCityNow(now, city.tz); // "HH:MM:SS" or null
  const cityMin = cityClock
    ? (() => { const [h,m] = cityClock.split(":").map(Number); return h*60+m; })()
    : now.getHours()*60 + now.getMinutes();
  const citySec = cityClock ? parseInt(cityClock.split(":")[2],10) : now.getSeconds();
  // Is the selected date the city's "today"?
  const cityToday = (() => {
    if (!city.tz) return selDate.toLocaleDateString("en-CA")===now.toLocaleDateString("en-CA");
    try {
      const cityDateStr = new Intl.DateTimeFormat("en-CA",{timeZone:city.tz}).format(now);
      return selDate.toLocaleDateString("en-CA")===cityDateStr;
    } catch { return selDate.toLocaleDateString("en-CA")===now.toLocaleDateString("en-CA"); }
  })();

  const nextPrayer = useCallback(() => {
    if (!timings) return null;
    const nowMin = cityMin;
    for (const p of ["Fajr","Dhuhr","Asr","Maghrib","Isha"]) {
      if (timeToMin(timings[p]) > nowMin) return {name:p, time:timings[p]};
    }
    return {name:"Fajr", time:timings["Fajr"]};
  }, [timings, cityMin]);

  const countdown = useCallback(() => {
    const np = nextPrayer(); if (!np) return "";
    let diffSec = (timeToMin(np.time) - cityMin) * 60 - citySec;
    if (diffSec < 0) diffSec += 1440 * 60;
    const h = Math.floor(diffSec / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    const s = diffSec % 60;
    const pad = n => String(n).padStart(2, "0");
    return h > 0 ? `${h}h ${pad(m)}m ${pad(s)}s` : m > 0 ? `${m}m ${pad(s)}s` : `${s}s`;
  }, [nextPrayer, cityMin, citySec]);

  const isActivePrayer = (name) => {
    if (!timings) return false;
    const nowMin = cityMin;
    let last = null;
    for (const p of ["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"]) {
      if (timeToMin(timings[p]) <= nowMin) last = p;
    }
    return last === name;
  };

  const np = nextPrayer();
  const todayStr = now.toISOString().split("T")[0];

  /* ── Design tokens (theme-aware) ── */
  const isLight = theme === "light";
  const G = isLight ? {
    gold:"#a67c34", goldDim:"rgba(166,124,52,0.12)", goldBorder:"rgba(166,124,52,0.30)",
    text:"#3a2f1c", textDim:"#7a6a4e", textFaint:"#b3a280",
    cardBg:"rgba(166,124,52,0.04)", cardBorder:"rgba(166,124,52,0.20)",
    pageBg:"linear-gradient(160deg,#fdfbf5 0%,#f6f0e2 50%,#f3ecdb 100%)",
    menuBg:"#fffdf7", selectBg:"#fffdf7", selectText:"#3a2f1c",
    inputBg:"rgba(166,124,52,0.06)", starColor:"#c9a96e", starOpacity:0.10,
  } : {
    gold:"#c9a96e", goldDim:"rgba(201,169,110,0.13)", goldBorder:"rgba(201,169,110,0.22)",
    text:"#e2d5be", textDim:"#8a7a60", textFaint:"#3e3628",
    cardBg:"rgba(255,255,255,0.025)", cardBorder:"rgba(201,169,110,0.12)",
    pageBg:"linear-gradient(160deg,#07080f 0%,#0c0e1a 50%,#060810 100%)",
    menuBg:"#0c0e1a", selectBg:"#0c0e1a", selectText:"#e2d5be",
    inputBg:"rgba(255,255,255,0.04)", starColor:"#c9a96e", starOpacity:0.35,
  };

  /* ── Resolve a real IANA timezone for a city that has none (live-search) ── */
  const resolveCityTz = async (c) => {
    if (c.tz) return c; // already has a timezone
    // Try a free timezone-by-coordinates service
    try {
      const r = await fetch(
        `https://timeapi.io/api/timezone/coordinate?latitude=${c.lat}&longitude=${c.lng}`
      );
      if (r.ok) {
        const d = await r.json();
        if (d && d.timeZone) return { ...c, tz: d.timeZone };
      }
    } catch { /* fall through to estimate */ }
    // Fallback: keep it tz-less (calc will estimate from longitude)
    return c;
  };

  const chooseCity = async (c) => {
    setShowSearch(false); setSearch(""); setLiveResults([]);
    setCity(c); // set immediately so UI responds
    if (!c.tz) {
      const resolved = await resolveCityTz(c);
      if (resolved.tz) setCity(resolved); // upgrade once timezone is known
    }
  };

  /* ── Detect city from device location ── */
  const detectLocation = () => {
    setGeoError("");
    if (!("geolocation" in navigator)) {
      setGeoError(isAr ? "تحديد الموقع غير مدعوم" : "Location not supported");
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        let name = "", country = "", tz = "";
        // Try to resolve a place name via Nominatim (works online)
        try {
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=10`,
            { headers: { "Accept-Language": isAr ? "ar" : "en" } }
          );
          const d = await r.json();
          name = d.address?.city || d.address?.town || d.address?.village ||
                 d.address?.county || d.address?.state || (isAr ? "موقعي" : "My Location");
          country = d.address?.country || "";
        } catch {
          name = isAr ? "موقعي" : "My Location";
        }
        // Resolve timezone from the device itself (most reliable)
        try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
        setCity({ name, country, lat, lng, tz });
        setGeoLoading(false);
        setShowSearch(false);
      },
      (err) => {
        setGeoLoading(false);
        setGeoError(
          err.code === 1
            ? (isAr ? "تم رفض إذن الموقع" : "Location permission denied")
            : (isAr ? "تعذر تحديد الموقع" : "Couldn't get location")
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
  };

  /* ── Per-city adjustment helpers ── */
  const cityKey = (c) => `${c.name}|${c.country||""}`;
  const curAdj = adjustments[cityKey(city)] || {};
  const hasAdj = ["Fajr","Dhuhr","Asr","Maghrib","Isha"].some(p => curAdj[p] && curAdj[p] !== 0)
    || (curAdj._lat != null) || (curAdj._lng != null);
  // Effective city with any coordinate override applied
  const effCity = (curAdj._lat != null && curAdj._lng != null)
    ? { ...city, lat: curAdj._lat, lng: curAdj._lng }
    : city;
  // Apply minute offsets to a computed timings object
  const applyAdj = (t) => {
    if (!hasAdj || !t) return t;
    const shift = (hhmm, mins) => {
      if (!hhmm || !mins) return hhmm;
      const [h,m] = hhmm.split(":").map(Number);
      let total = h*60 + m + mins;
      total = ((total % 1440) + 1440) % 1440;
      return `${String(Math.floor(total/60)).padStart(2,"0")}:${String(total%60).padStart(2,"0")}`;
    };
    return {
      Fajr: shift(t.Fajr, curAdj.Fajr), Sunrise: t.Sunrise,
      Dhuhr: shift(t.Dhuhr, curAdj.Dhuhr), Asr: shift(t.Asr, curAdj.Asr),
      Maghrib: shift(t.Maghrib, curAdj.Maghrib), Isha: shift(t.Isha, curAdj.Isha),
    };
  };
  const setCityAdj = (prayer, mins) => {
    setAdjustments(prev => {
      const key = cityKey(city);
      const next = { ...(prev[key] || {}) };
      next[prayer] = mins;
      // drop zero entries to keep it clean
      Object.keys(next).forEach(k => { if (!next[k]) delete next[k]; });
      const out = { ...prev };
      if (Object.keys(next).length) out[key] = next; else delete out[key];
      return out;
    });
  };
  const setCityCoords = (lat, lng) => {
    setAdjustments(prev => {
      const key = cityKey(city);
      const next = { ...(prev[key] || {}) };
      if (lat == null || lng == null || isNaN(lat) || isNaN(lng)) { delete next._lat; delete next._lng; }
      else { next._lat = lat; next._lng = lng; }
      const out = { ...prev };
      if (Object.keys(next).length) out[key] = next; else delete out[key];
      return out;
    });
  };
  const resetCityAdj = () => {
    setAdjustments(prev => { const out = { ...prev }; delete out[cityKey(city)]; return out; });
    setConfirmReset(false);
  };

  /* ── i18n helpers ── */
  const isAr = lang === "ar";
  const T = I18N[lang];
  const prayerName = (key) => isAr ? PRAYER_ARABIC[PRAYER_KEYS.indexOf(key)] : key;

  /* ─────────────────────────────────────── */
  return (
    <div dir={isAr?"rtl":"ltr"} style={{minHeight:"100vh",background:G.pageBg,
      color:G.text,fontFamily:isAr?"'Segoe UI','Tahoma',sans-serif":"'Palatino Linotype','Book Antiqua',Palatino,serif",overflowX:"hidden"}}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&display=swap');
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-thumb{background:${G.goldBorder};border-radius:2px}
        ::-webkit-scrollbar-track{background:transparent}
        input[type=date]::-webkit-calendar-picker-indicator{filter:invert(${isLight?0:.5}) sepia(1) saturate(2) hue-rotate(5deg)}
        @keyframes twinkle{0%,100%{opacity:.12}50%{opacity:.65}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 ${G.goldDim}}70%{box-shadow:0 0 0 7px rgba(201,169,110,0)}}
        @keyframes wave{0%{height:5px}100%{height:28px}}
        @keyframes glow{0%,100%{text-shadow:0 0 20px rgba(201,169,110,.2)}50%{text-shadow:0 0 40px rgba(201,169,110,.5)}}
        .hov-row{transition:all .18s;cursor:default}
        .hov-row:hover{background:${G.goldDim}!important;padding-left:22px!important}
        .tab-btn{transition:all .18s}
        .tab-btn:hover{color:${G.gold}!important}
        .city-opt{transition:background .12s}
        .city-opt:hover{background:${G.goldDim}!important}
        .gbtn{transition:all .18s;cursor:pointer}
        .gbtn:hover{background:${G.goldDim}!important}
        select option{background:${G.selectBg};color:${G.selectText}}
      `}</style>

      {/* Stars (dark theme only) */}
      {!isLight && (
      <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:0,overflow:"hidden"}}>
        {[...Array(65)].map((_,i)=>(
          <div key={i} style={{position:"absolute",left:`${(i*137.508)%100}%`,top:`${(i*97.31)%100}%`,
            width:i%7===0?2:1,height:i%7===0?2:1,borderRadius:"50%",background:G.starColor,
            opacity:.08+Math.random()*.35,
            animation:`twinkle ${2+Math.random()*4}s ease-in-out infinite`,
            animationDelay:`${Math.random()*4}s`}}/>
        ))}
      </div>
      )}

      <div style={{position:"relative",zIndex:1,maxWidth:560,margin:"0 auto",paddingBottom:80}}>

        {/* ── INFO / DISCLAIMER MODAL ── */}
        {showInfo && (
          <div onClick={()=>setShowInfo(false)} style={{position:"fixed",inset:0,zIndex:300,
            background:"rgba(0,0,0,0.55)",backdropFilter:"blur(3px)",
            display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
            <div onClick={e=>e.stopPropagation()} style={{maxWidth:360,width:"100%",
              background:G.menuBg,border:`1px solid ${G.goldBorder}`,borderRadius:18,
              padding:"24px 22px",textAlign:"center",boxShadow:"0 20px 60px rgba(0,0,0,.6)"}}>
              <div style={{width:48,height:48,margin:"0 auto 14px",borderRadius:"50%",
                border:`2px solid ${G.goldBorder}`,background:G.goldDim,
                display:"flex",alignItems:"center",justifyContent:"center",
                color:G.gold,fontSize:26,fontWeight:"bold"}}>!</div>
              <div style={{fontSize:16,color:G.gold,fontFamily:"'Cinzel',serif",letterSpacing:1,marginBottom:10}}>
                {T.noticeTitle}
              </div>
              <div style={{fontSize:14,color:G.text,lineHeight:1.65,marginBottom:20}}>
                {T.noticeBody}
              </div>
              <button onClick={()=>setShowInfo(false)} className="gbtn" style={{
                background:G.goldDim,border:`1px solid ${G.goldBorder}`,borderRadius:10,
                color:G.gold,padding:"10px 28px",cursor:"pointer",fontSize:14,
                fontFamily:"'Cinzel',serif",letterSpacing:1}}>
                {T.gotIt}
              </button>
            </div>
          </div>
        )}

        {/* ── HEADER ── */}
        <div style={{textAlign:"center",padding:"26px 20px 10px",position:"relative"}}>
          <div style={{position:"absolute",insetInlineStart:14,top:22}}>
            <button onClick={()=>setShowInfo(true)} className="gbtn" style={{
              background:G.cardBg,border:`1.5px solid ${G.goldBorder}`,borderRadius:"50%",
              width:32,height:32,cursor:"pointer",color:G.gold,lineHeight:1,
              fontSize:16,fontWeight:"bold",fontFamily:"'Cinzel',serif",
              display:"flex",alignItems:"center",justifyContent:"center"}}
              title={T.noticeTitle} aria-label={T.noticeTitle}>
              !
            </button>
          </div>
          <div style={{position:"absolute",insetInlineEnd:14,top:22,display:"flex",gap:6}}>
            <button onClick={()=>setLang(isAr?"en":"ar")} className="gbtn" style={{
              background:G.cardBg,border:`1px solid ${G.cardBorder}`,borderRadius:20,
              padding:"6px 10px",fontSize:12,cursor:"pointer",color:G.gold,lineHeight:1,fontWeight:"bold"}}
              title="Language / اللغة">
              {isAr?"EN":"عربي"}
            </button>
            <button onClick={()=>setTheme(isLight?"dark":"light")} className="gbtn" style={{
              background:G.cardBg,border:`1px solid ${G.cardBorder}`,borderRadius:20,
              padding:"6px 10px",fontSize:14,cursor:"pointer",color:G.gold,lineHeight:1}}
              title={isLight?"Switch to dark":"Switch to light"}>
              {isLight?"🌙":"☀️"}
            </button>
          </div>
          <div style={{fontFamily:"'Cinzel',serif",fontSize:10,letterSpacing:isAr?2:6,color:G.textDim,marginBottom:6}}>
            {T.prayerTimes}
          </div>
          <div style={{fontSize:30,color:G.gold,letterSpacing:6,animation:isLight?"none":"glow 4s ease-in-out infinite"}}>
            ☽ آذان ☽
          </div>
          <div style={{fontSize:11,color:G.textFaint,letterSpacing:2,marginTop:4,fontFamily:"'Cinzel',serif"}}>
            {hijri.day} {HIJRI_MONTHS[hijri.month]} {hijri.year} AH
          </div>
        </div>

        {/* ── CITY SELECTOR ── */}
        <div style={{display:"flex",gap:8,padding:"0 14px",marginBottom:10}}>
          {/* City */}
          <div className="search-box" style={{flex:1,position:"relative"}}>
            <button onClick={()=>{setShowSearch(s=>!s);setShowMethod(false);}} className="gbtn" style={{
              width:"100%",background:G.cardBg,border:`1px solid ${G.cardBorder}`,borderRadius:10,
              color:G.text,padding:"9px 14px",textAlign:"left",display:"flex",
              alignItems:"center",justifyContent:"space-between",fontSize:13}}>
              <span>📍 {city.name}, {city.country}</span>
              <span style={{color:G.textDim,fontSize:10}}>▼</span>
            </button>
            {showSearch&&(
              <div style={{position:"absolute",top:"calc(100% + 5px)",left:0,right:0,zIndex:200,
                background:G.menuBg,border:`1px solid ${G.goldBorder}`,borderRadius:12,
                boxShadow:"0 20px 60px rgba(0,0,0,.8)",overflow:"hidden"}}>
                <div style={{padding:8,borderBottom:`1px solid ${G.cardBorder}`,position:"relative"}}>
                  <input ref={searchRef} autoFocus value={search} onChange={e=>setSearch(e.target.value)}
                    placeholder={T.searchCity}
                    style={{width:"100%",background:G.inputBg,border:`1px solid ${G.goldBorder}`,
                      borderRadius:8,padding:"7px 36px 7px 12px",color:G.text,fontSize:13,outline:"none"}}/>
                  {dbStatus==="loading" && (
                    <div style={{position:"absolute",right:16,top:"50%",transform:"translateY(-50%)",
                      fontSize:12,color:G.gold,animation:"glow 1s ease-in-out infinite"}}>⏳</div>
                  )}
                </div>
                <div style={{padding:"8px",borderBottom:`1px solid ${G.cardBorder}`}}>
                  <button onClick={detectLocation} disabled={geoLoading} className="gbtn" style={{
                    width:"100%",background:G.goldDim,border:`1px solid ${G.goldBorder}`,borderRadius:8,
                    color:G.gold,padding:"8px 12px",cursor:"pointer",fontSize:12,
                    display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                    {geoLoading
                      ? (isAr ? "📡 جارٍ تحديد موقعك…" : "📡 Detecting your location…")
                      : (isAr ? "📍 استخدم موقعي الحالي" : "📍 Use my current location")}
                  </button>
                  {geoError && (
                    <div style={{fontSize:10,color:"#d08770",textAlign:"center",marginTop:6}}>{geoError}</div>
                  )}
                  <div style={{fontSize:14,color:G.textDim,textAlign:"center",marginTop:8,lineHeight:1.5}}>
                    {isAr
                      ? "استخدام موقعك عبر GPS قد يعطي توقيتاً أدق من اختيار المدينة من القائمة لبعض المدن والبلدات، لأن المدن المحفوظة تستخدم إحداثيات تقريبية لنقطة واحدة. ويُفضّل مراجعة مسجدك المحلي للحصول على أدق المواقيت."
                      : "Using your GPS location can give more precise timings than picking a saved city, for some towns and cities, since saved cities use a single approximate set of coordinates. It is best to check with your local mosque for the most accurate timings."}
                  </div>
                </div>
                {dbStatus==="loading" && search.length>0 && (
                  <div style={{padding:"8px 14px",fontSize:11,color:G.textDim,textAlign:"center"}}>
                    {isAr?"جارٍ تحميل قاعدة بيانات المدن…":"Loading city database…"}
                  </div>
                )}
                {dbStatus==="error" && (
                  <div style={{padding:"8px 14px",fontSize:11,color:"#d08770",textAlign:"center",lineHeight:1.4}}>
                    {isAr?"تعذّر تحميل قائمة المدن. استخدم \"موقعي\" أو اختر من القائمة.":
                      "Couldn't load the city list. Use \"my location\" or pick from the list."}
                  </div>
                )}
                {search.length > 0 && dbStatus!=="loading" && (
                  <div style={{padding:"5px 14px 4px",fontSize:9,color:G.textFaint,letterSpacing:1,
                    borderBottom:`1px solid rgba(201,169,110,.04)`,fontFamily:"'Cinzel',serif"}}>
                    {filteredCities.length} {T.results}
                  </div>
                )}
                <div style={{maxHeight:260,overflowY:"auto"}}>
                  {filteredCities.map((c,idx)=>(
                    <div key={c.name+c.country+idx} className="city-opt" onClick={()=>chooseCity(c)}
                      style={{padding:"9px 16px",cursor:"pointer",display:"flex",justifyContent:"space-between",
                        alignItems:"center",borderBottom:`1px solid rgba(201,169,110,.04)`}}>
                      <div style={{minWidth:0,flex:1}}>
                        <div style={{fontSize:13,color:G.text}}>{c.name}</div>
                        {c.region && <div style={{fontSize:10,color:G.textFaint,marginTop:1,
                          overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.region}</div>}
                      </div>
                      <span style={{fontSize:11,color:G.textDim,flexShrink:0}}>{c.country}</span>
                    </div>
                  ))}
                  {filteredCities.length===0 && search.length>=2 && dbStatus!=="loading" &&
                    <div style={{padding:"14px 16px",color:G.textDim,fontSize:12}}>
                      {isAr?"لا نتائج — جرّب تهجئة أخرى":"No results — try a different spelling"}
                    </div>}
                  {search.length<2 &&
                    <div style={{padding:"14px 16px",color:G.textDim,fontSize:12}}>
                      {isAr?"اكتب اسم أي مدينة":"Type any city name"}
                    </div>}
                </div>
              </div>
            )}
          </div>

          {/* Method */}
          <div className="method-box" style={{position:"relative"}}>
            <button onClick={()=>{setShowMethod(s=>!s);setShowSearch(false);}} className="gbtn" style={{
              background:G.cardBg,border:`1px solid ${G.cardBorder}`,borderRadius:10,
              color:G.textDim,padding:"9px 11px",fontSize:11,whiteSpace:"nowrap"}}>
              ⚙️ {methodId}
            </button>
            {showMethod&&(
              <div style={{position:"absolute",top:"calc(100% + 5px)",right:0,zIndex:200,width:290,
                background:G.menuBg,border:`1px solid ${G.goldBorder}`,borderRadius:12,
                boxShadow:"0 20px 60px rgba(0,0,0,.8)",overflow:"hidden"}}>
                <div style={{padding:"8px 14px",fontSize:9,letterSpacing:2,color:G.textDim,
                  borderBottom:`1px solid ${G.cardBorder}`,fontFamily:"'Cinzel',serif"}}>
                  CALCULATION METHOD
                </div>
                <div style={{maxHeight:260,overflowY:"auto"}}>
                  {CALC_METHODS.map(m=>(
                    <div key={m.id} className="city-opt" onClick={()=>{setMethodId(m.id);setShowMethod(false);}}
                      style={{padding:"9px 14px",cursor:"pointer",display:"flex",alignItems:"center",gap:10,
                        borderBottom:`1px solid rgba(201,169,110,.04)`,
                        background:methodId===m.id?"rgba(201,169,110,.07)":"transparent"}}>
                      {methodId===m.id&&<div style={{width:5,height:5,borderRadius:"50%",background:G.gold,flexShrink:0}}/>}
                      <div>
                        <div style={{fontSize:12,color:methodId===m.id?G.gold:G.text}}>{m.id}</div>
                        <div style={{fontSize:10,color:G.textDim,marginTop:1}}>{m.name}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{padding:"8px 14px",borderTop:`1px solid ${G.cardBorder}`,
                  display:"flex",gap:8,alignItems:"center"}}>
                  <span style={{fontSize:10,color:G.textDim,fontFamily:"'Cinzel',serif",letterSpacing:1}}>ASR:</span>
                  {[{v:1,l:"Shafi'i"},{v:2,l:"Hanafi"}].map(o=>(
                    <button key={o.v} onClick={()=>setAsrMadh(o.v)} className="gbtn" style={{
                      flex:1,padding:"5px 0",borderRadius:7,fontSize:11,
                      background:asrMadh===o.v?G.goldDim:"transparent",
                      border:`1px solid ${asrMadh===o.v?G.goldBorder:G.cardBorder}`,
                      color:asrMadh===o.v?G.gold:G.textDim}}>
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── TABS ── */}
        <div style={{display:"flex",gap:3,margin:"0 14px 14px",background:G.cardBg,
          borderRadius:12,padding:4,border:`1px solid ${G.cardBorder}`}}>
          {[{id:"today",icon:"🕌",label:T.tabToday},{id:"monthly",icon:"📆",label:T.tabMonth},
            {id:"yearly",icon:"📋",label:T.tabTimetable},{id:"hijri",icon:"🌙",label:T.tabHijri},
            {id:"qibla",icon:"🧭",label:T.tabQibla},
            {id:"adhan",icon:"🔔",label:T.tabAdhan}].map(t=>(
            <button key={t.id} className="tab-btn" onClick={()=>setTab(t.id)} style={{
              flex:1,background:tab===t.id?"rgba(201,169,110,.14)":"transparent",
              border:tab===t.id?`1px solid rgba(201,169,110,.3)`:"1px solid transparent",
              borderRadius:9,color:tab===t.id?G.gold:G.textDim,
              padding:"7px 2px",fontSize:10,letterSpacing:.5,
              fontFamily:"'Cinzel',serif",cursor:"pointer"}}>
              <div style={{fontSize:15,marginBottom:2}}>{t.icon}</div>{t.label}
            </button>
          ))}
        </div>

        {/* ══ TODAY ══ */}
        {tab==="today"&&(
          <div style={{animation:"fadeUp .25s ease"}}>
            {/* Date picker row */}
            <div style={{margin:"0 14px 12px",display:"flex",gap:8,alignItems:"center"}}>
              <input type="date" value={selDate.toLocaleDateString("en-CA")}
                onChange={e=>{
                  const [y,m,d]=e.target.value.split("-").map(Number);
                  setSelDate(new Date(y,m-1,d,12,0,0));
                }}
                style={{flex:1,background:G.cardBg,border:`1px solid ${G.cardBorder}`,borderRadius:10,
                  padding:"9px 14px",color:G.text,fontSize:13,outline:"none",cursor:"pointer"}}/>
              <button onClick={()=>setSelDate(new Date())} className="gbtn" style={{
                background:G.goldDim,border:`1px solid ${G.goldBorder}`,borderRadius:10,
                padding:"9px 14px",color:G.gold,fontSize:12,whiteSpace:"nowrap"}}>
                {T.today}
              </button>
            </div>

            {/* Clock */}
            <div style={{textAlign:"center",marginBottom:14}}>
              <div style={{fontSize:48,letterSpacing:2,color:G.text,fontVariantNumeric:"tabular-nums",
                textShadow:"0 0 30px rgba(201,169,110,.18)"}}>
                {cityClock
                  ? (()=>{ const[h,m,s]=cityClock.split(":"); const hh=+h; const ap=hh>=12?"PM":"AM"; return `${hh%12||12}:${m}:${s} ${ap}`; })()
                  : now.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"})}
              </div>
              <div style={{fontSize:12,color:G.textDim,letterSpacing:1,marginTop:2}}>
                {selDate.toLocaleDateString([],{weekday:"long",year:"numeric",month:"long",day:"numeric"})}
              </div>
              <div style={{fontSize:10,color:G.textDim,letterSpacing:1,marginTop:3,fontFamily:"'Cinzel',serif"}}>
                {city.name.toUpperCase()} {T.localTime} {city.tz
                  ? `· UTC${getCityOffset(now,city.tz,city.lng)>=0?"+":""}${getCityOffset(now,city.tz,city.lng)}`
                  : (isAr ? "· (تقدير المنطقة الزمنية)" : "· (estimating timezone…)")}
              </div>
            </div>

            {/* Prayer list */}
            {timings&&(
              <div style={{margin:"0 14px",border:`1px solid ${G.cardBorder}`,borderRadius:14,overflow:"hidden"}}>
                {/* Compact next-prayer header line on top of the times */}
                {np&&(
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",
                    padding:"11px 18px",background:"linear-gradient(90deg,rgba(201,169,110,.16),rgba(201,169,110,.04))",
                    borderBottom:`1px solid ${G.goldBorder}`,flexWrap:"wrap",gap:4}}>
                    <div style={{fontSize:12,color:G.gold,letterSpacing:.5}}>
                      ⏳ {T.nextPrayer}: <b>{prayerName(np.name)}</b>
                    </div>
                    <div style={{fontSize:12,color:G.gold,fontVariantNumeric:"tabular-nums"}}>
                      {countdown()} {T.remaining}
                    </div>
                  </div>
                )}
                {PRAYER_KEYS.map((name,i)=>{
                  const active = isActivePrayer(name) && cityToday;
                  return(
                    <div key={name} className="hov-row" style={{
                      display:"flex",alignItems:"center",padding:"13px 18px",
                      borderBottom:i<5?`1px solid rgba(201,169,110,.05)`:"none",
                      background:active?"linear-gradient(90deg,rgba(201,169,110,.11),rgba(201,169,110,.02))":"transparent",
                    }}>
                      <div style={{fontSize:20,marginInlineEnd:13,width:26,textAlign:"center"}}>{PRAYER_ICONS[i]}</div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:14,color:active?G.gold:G.text,letterSpacing:.5}}>{isAr?PRAYER_ARABIC[i]:name}</div>
                        <div style={{fontSize:11,color:G.textFaint}}>{isAr?name:PRAYER_ARABIC[i]}</div>
                      </div>
                      <div style={{fontSize:16,color:active?G.gold:G.textDim,fontVariantNumeric:"tabular-nums",letterSpacing:1}}>
                        {fmt12(timings[name])}
                      </div>
                      {active&&<div style={{marginInlineStart:9,width:7,height:7,borderRadius:"50%",
                        background:G.gold,boxShadow:`0 0 8px ${G.gold}`,animation:"pulse 2s infinite",flexShrink:0}}/>}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Method note */}
            <div style={{margin:"10px 14px 0",fontSize:10,color:G.textFaint,textAlign:"center",letterSpacing:.5}}>
              {T.method}: {CALC_METHODS.find(m=>m.id===methodId)?.name} · {T.asr}: {asrMadh===1?"Shafi'i":"Hanafi"}
              {hasAdj && <span style={{color:G.gold}}> · {T.adjusted}</span>}
            </div>

            {/* Fine-tune button */}
            <div style={{margin:"10px 14px 0",textAlign:"center"}}>
              <button onClick={()=>setShowAdjust(s=>!s)} className="gbtn" style={{
                background:hasAdj?G.goldDim:"transparent",border:`1px solid ${G.cardBorder}`,
                borderRadius:10,color:G.gold,padding:"7px 16px",cursor:"pointer",fontSize:12}}>
                ⚙ {T.fineTune}{hasAdj?` · ${T.adjusted}`:""}
              </button>
            </div>

            {/* Adjustment panel */}
            {showAdjust && (
              <div style={{margin:"10px 14px 0",border:`1px solid ${G.goldBorder}`,borderRadius:14,
                padding:"14px",background:G.cardBg}}>
                <div style={{fontSize:11,color:G.textDim,lineHeight:1.5,marginBottom:12,textAlign:"center"}}>
                  {T.adjustNote}
                </div>
                <div style={{fontSize:11,color:G.gold,textAlign:"center",marginBottom:10,fontFamily:"'Cinzel',serif"}}>
                  {city.name}
                </div>

                {/* Coordinate override */}
                <div style={{border:`1px solid ${G.cardBorder}`,borderRadius:10,padding:"10px 12px",marginBottom:12}}>
                  <div style={{fontSize:10,color:G.textDim,letterSpacing:1,fontFamily:"'Cinzel',serif",marginBottom:8}}>
                    {isAr?"الإحداثيات":"COORDINATES"}
                  </div>
                  <div style={{display:"flex",gap:8}}>
                    <div style={{flex:1}}>
                      <div style={{fontSize:10,color:G.textFaint,marginBottom:3}}>{isAr?"خط العرض":"Latitude"}</div>
                      <input type="number" step="0.0001"
                        defaultValue={(curAdj._lat!=null?curAdj._lat:city.lat).toFixed(4)}
                        key={cityKey(city)+"-lat-"+(curAdj._lat??"d")}
                        onBlur={e=>{const v=parseFloat(e.target.value);const lng=curAdj._lng!=null?curAdj._lng:city.lng;
                          if(!isNaN(v)) setCityCoords(v,lng);}}
                        style={{width:"100%",background:G.inputBg,border:`1px solid ${G.goldBorder}`,
                          borderRadius:8,padding:"7px 9px",color:G.text,fontSize:13,outline:"none"}}/>
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:10,color:G.textFaint,marginBottom:3}}>{isAr?"خط الطول":"Longitude"}</div>
                      <input type="number" step="0.0001"
                        defaultValue={(curAdj._lng!=null?curAdj._lng:city.lng).toFixed(4)}
                        key={cityKey(city)+"-lng-"+(curAdj._lng??"d")}
                        onBlur={e=>{const v=parseFloat(e.target.value);const lat=curAdj._lat!=null?curAdj._lat:city.lat;
                          if(!isNaN(v)) setCityCoords(lat,v);}}
                        style={{width:"100%",background:G.inputBg,border:`1px solid ${G.goldBorder}`,
                          borderRadius:8,padding:"7px 9px",color:G.text,fontSize:13,outline:"none"}}/>
                    </div>
                  </div>
                  <div style={{fontSize:9,color:G.textFaint,marginTop:6,lineHeight:1.4}}>
                    {isAr?"تُملأ تلقائياً من المدينة المختارة، ويمكنك تعديلها."
                          :"Pre-filled from the selected city — edit to fine-tune the exact point."}
                  </div>
                </div>

                <div style={{fontSize:10,color:G.textDim,letterSpacing:1,fontFamily:"'Cinzel',serif",marginBottom:4}}>
                  {isAr?"تعديل الدقائق":"MINUTE OFFSETS"}
                </div>
                {["Fajr","Dhuhr","Asr","Maghrib","Isha"].map(p=>{
                  const val = curAdj[p] || 0;
                  return (
                    <div key={p} style={{display:"flex",alignItems:"center",justifyContent:"space-between",
                      padding:"8px 0",borderBottom:`1px solid rgba(201,169,110,.06)`}}>
                      <span style={{fontSize:13,color:G.text}}>{isAr?PRAYER_ARABIC[PRAYER_KEYS.indexOf(p)]:p}</span>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <button onClick={()=>setCityAdj(p, val-1)} className="gbtn" style={{
                          width:30,height:30,borderRadius:8,border:`1px solid ${G.goldBorder}`,
                          background:G.goldDim,color:G.gold,fontSize:18,cursor:"pointer",lineHeight:1}}>−</button>
                        <span style={{minWidth:54,textAlign:"center",fontSize:13,
                          color:val?G.gold:G.textDim,fontVariantNumeric:"tabular-nums"}}>
                          {val>0?"+":""}{val} min
                        </span>
                        <button onClick={()=>setCityAdj(p, val+1)} className="gbtn" style={{
                          width:30,height:30,borderRadius:8,border:`1px solid ${G.goldBorder}`,
                          background:G.goldDim,color:G.gold,fontSize:18,cursor:"pointer",lineHeight:1}}>+</button>
                      </div>
                    </div>
                  );
                })}
                <div style={{display:"flex",gap:8,marginTop:14}}>
                  <button onClick={()=>{ hasAdj ? setConfirmReset(true) : setShowAdjust(false); }}
                    className="gbtn" style={{flex:1,background:"transparent",
                    border:`1px solid ${G.cardBorder}`,borderRadius:10,color:hasAdj?"#d08770":G.textDim,
                    padding:"9px",cursor:"pointer",fontSize:12}}>
                    {hasAdj ? T.resetDefault : T.cancel}
                  </button>
                  <button onClick={()=>setShowAdjust(false)} className="gbtn" style={{flex:1,
                    background:G.goldDim,border:`1px solid ${G.goldBorder}`,borderRadius:10,
                    color:G.gold,padding:"9px",cursor:"pointer",fontSize:12}}>
                    {T.done}
                  </button>
                </div>
              </div>
            )}

            {/* Reset confirmation */}
            {confirmReset && (
              <div onClick={()=>setConfirmReset(false)} style={{position:"fixed",inset:0,zIndex:320,
                background:"rgba(0,0,0,0.55)",backdropFilter:"blur(3px)",
                display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
                <div onClick={e=>e.stopPropagation()} style={{maxWidth:340,width:"100%",
                  background:G.menuBg,border:`1px solid ${G.goldBorder}`,borderRadius:16,
                  padding:"22px 20px",textAlign:"center"}}>
                  <div style={{fontSize:14,color:G.text,lineHeight:1.6,marginBottom:18}}>
                    {T.resetConfirm}
                  </div>
                  <div style={{display:"flex",gap:8}}>
                    <button onClick={()=>setConfirmReset(false)} className="gbtn" style={{flex:1,
                      background:"transparent",border:`1px solid ${G.cardBorder}`,borderRadius:10,
                      color:G.textDim,padding:"10px",cursor:"pointer",fontSize:13}}>
                      {T.cancel}
                    </button>
                    <button onClick={resetCityAdj} className="gbtn" style={{flex:1,
                      background:"rgba(208,135,112,.15)",border:`1px solid #d08770`,borderRadius:10,
                      color:"#d08770",padding:"10px",cursor:"pointer",fontSize:13}}>
                      {T.reset}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══ MONTHLY ══ */}
        {tab==="monthly"&&(
          <div style={{animation:"fadeUp .25s ease"}}>
            <div style={{margin:"0 14px 12px",display:"flex",gap:8}}>
              <select value={selMonth} onChange={e=>setSelMonth(+e.target.value)}
                style={{flex:1,background:G.selectBg,border:`1px solid ${G.cardBorder}`,borderRadius:10,
                  padding:"9px 12px",color:G.text,fontSize:13,outline:"none",cursor:"pointer"}}>
                {MONTH_NAMES.map((m,i)=><option key={m} value={i+1}>{m}</option>)}
              </select>
              <select value={selYear} onChange={e=>setSelYear(+e.target.value)}
                style={{width:100,background:G.selectBg,border:`1px solid ${G.cardBorder}`,borderRadius:10,
                  padding:"9px 12px",color:G.text,fontSize:13,outline:"none",cursor:"pointer"}}>
                {Array.from({length:21},(_,i)=>2020+i).map(y=><option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            {monthData&&(
              <div style={{margin:"0 14px",overflowX:"auto",border:`1px solid ${G.cardBorder}`,borderRadius:14}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:11,minWidth:440}}>
                  <thead>
                    <tr style={{background:"rgba(201,169,110,.07)"}}>
                      {["Date","Hijri","Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"].map(h=>(
                        <th key={h} style={{padding:"9px 6px",color:G.gold,fontFamily:"'Cinzel',serif",
                          letterSpacing:.5,fontWeight:600,borderBottom:`1px solid ${G.cardBorder}`,textAlign:"center",
                          fontSize:10}}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {monthData.map(({day,hijri:hd,timings:t})=>{
                      const isToday = day===now.getDate() && selMonth===now.getMonth()+1 && selYear===now.getFullYear();
                      // show short Hijri month label when the Hijri month changes (day 1) or first row
                      return(
                        <tr key={day} className="hov-row" style={{
                          background:isToday?"rgba(201,169,110,.08)":"transparent",
                          borderBottom:`1px solid rgba(201,169,110,.04)`}}>
                          <td style={{padding:"7px 6px",textAlign:"center",
                            color:isToday?G.gold:G.textDim,fontWeight:isToday?"bold":"normal",fontSize:11}}>
                            {day}{isToday?" ●":""}
                          </td>
                          <td style={{padding:"7px 5px",textAlign:"center",
                            color:isToday?G.gold:G.textDim,fontSize:10,whiteSpace:"nowrap"}}>
                            {hd.day}{hd.day===1?` ${HIJRI_MONTHS[hd.month].split(" ")[0].slice(0,5)}`:""}
                          </td>
                          {["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"].map(p=>(
                            <td key={p} style={{padding:"7px 5px",textAlign:"center",
                              color:isToday?G.gold:G.text,fontVariantNumeric:"tabular-nums",fontSize:11}}>
                              {t[p]||"—"}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ══ YEARLY TIMETABLE ══ */}
        {tab==="yearly"&&(
          <div style={{animation:"fadeUp .25s ease"}}>
            <div style={{margin:"0 14px 12px",display:"flex",alignItems:"center",gap:8}}>
              <div style={{flex:1,fontSize:12,color:G.textDim,padding:"0 2px"}}>
                Timetable for <span style={{color:G.gold}}>{city.name}</span>
              </div>
              <select value={timetableYear} onChange={e=>setTimetableYear(+e.target.value)}
                style={{width:100,background:G.selectBg,border:`1px solid ${G.cardBorder}`,borderRadius:10,
                  padding:"9px 12px",color:G.text,fontSize:13,outline:"none",cursor:"pointer"}}>
                {Array.from({length:21},(_,i)=>2020+i).map(y=><option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            {yearData&&(
              <div style={{margin:"0 14px"}}>
                {yearData.map(({month:mName,monthNum,days})=>(
                  <div key={mName} style={{marginBottom:18}}>
                    <div style={{padding:"7px 2px",color:G.gold,fontSize:11,
                      fontFamily:"'Cinzel',serif",letterSpacing:2,
                      borderBottom:`1px solid ${G.cardBorder}`,marginBottom:4}}>
                      {mName} {timetableYear}
                    </div>
                    <div style={{overflowX:"auto"}}>
                      <table style={{width:"100%",borderCollapse:"collapse",fontSize:10,minWidth:360}}>
                        <thead>
                          <tr>
                            {["D","Fajr","Dhuhr","Asr","Mghrb","Isha"].map(h=>(
                              <th key={h} style={{padding:"4px",color:G.textDim,fontWeight:400,
                                borderBottom:`1px solid rgba(201,169,110,.06)`,textAlign:"center",
                                fontFamily:"'Cinzel',serif",letterSpacing:.5}}>
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {days.map(({day:d,timings:t})=>{
                            const isToday = d===now.getDate() && monthNum===now.getMonth()+1 && timetableYear===now.getFullYear();
                            return(
                              <tr key={d} style={{
                                background:isToday?"rgba(201,169,110,.09)":"transparent",
                                borderBottom:`1px solid rgba(201,169,110,.025)`}}>
                                <td style={{padding:"4px",textAlign:"center",
                                  color:isToday?G.gold:G.textDim,fontWeight:isToday?"bold":"normal"}}>
                                  {d}{isToday?"●":""}
                                </td>
                                {["Fajr","Dhuhr","Asr","Maghrib","Isha"].map(p=>(
                                  <td key={p} style={{padding:"4px",textAlign:"center",
                                    color:isToday?G.gold:G.text,fontVariantNumeric:"tabular-nums"}}>
                                    {t[p]||"—"}
                                  </td>
                                ))}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══ HIJRI CALENDAR ══ */}
        {tab==="hijri"&&(()=>{
          // Build a Gregorian-month grid for selYear/selMonth, annotated with Hijri.
          const first = new Date(selYear, selMonth-1, 1);
          const startDow = first.getDay(); // 0=Sun
          const daysInMonth = new Date(selYear, selMonth, 0).getDate();
          const cells = [];
          for (let i=0;i<startDow;i++) cells.push(null);
          for (let d=1; d<=daysInMonth; d++) cells.push(d);
          const todayH = toHijri(now);
          // Hijri range across this Gregorian month (first & last day)
          const hFirst = toHijri(new Date(selYear, selMonth-1, 1));
          const hLast  = toHijri(new Date(selYear, selMonth-1, daysInMonth));
          const hijriLabel = hFirst.month===hLast.month
            ? `${HIJRI_MONTHS[hFirst.month]} ${hFirst.year}`
            : `${HIJRI_MONTHS[hFirst.month]} – ${HIJRI_MONTHS[hLast.month]} ${hLast.year}`;
          const prevMonth = ()=>{ if(selMonth===1){setSelMonth(12);setSelYear(y=>y-1);}else setSelMonth(m=>m-1); };
          const nextMonth = ()=>{ if(selMonth===12){setSelMonth(1);setSelYear(y=>y+1);}else setSelMonth(m=>m+1); };
          return (
          <div style={{margin:"0 14px",animation:"fadeUp .25s ease"}}>
            {/* Big current Hijri date */}
            <div style={{border:`1px solid ${G.goldBorder}`,borderRadius:18,padding:"22px 18px",
              background:`linear-gradient(135deg,${G.goldDim},transparent)`,textAlign:"center",marginBottom:14}}>
              <div style={{fontSize:10,letterSpacing:4,color:G.textDim,fontFamily:"'Cinzel',serif",marginBottom:8}}>
                {T.todayHijri}
              </div>
              <div style={{fontSize:34,color:G.gold,letterSpacing:1}}>
                {todayH.day} {HIJRI_MONTHS[todayH.month]}
              </div>
              <div style={{fontSize:15,color:G.text,marginTop:2}}>{todayH.year} AH</div>
              <div style={{fontSize:12,color:G.textDim,marginTop:6}}>
                {now.toLocaleDateString([],{weekday:"long",year:"numeric",month:"long",day:"numeric"})}
              </div>
            </div>

            {/* Month navigator */}
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
              <button onClick={prevMonth} className="gbtn" style={{background:G.cardBg,
                border:`1px solid ${G.cardBorder}`,borderRadius:10,color:G.gold,
                padding:"7px 14px",cursor:"pointer",fontSize:16}}>‹</button>
              <div style={{textAlign:"center"}}>
                <div style={{fontSize:15,color:G.text,fontFamily:"'Cinzel',serif",letterSpacing:1}}>
                  {MONTH_NAMES[selMonth-1]} {selYear}
                </div>
                <div style={{fontSize:11,color:G.gold,marginTop:2}}>{hijriLabel} AH</div>
              </div>
              <button onClick={nextMonth} className="gbtn" style={{background:G.cardBg,
                border:`1px solid ${G.cardBorder}`,borderRadius:10,color:G.gold,
                padding:"7px 14px",cursor:"pointer",fontSize:16}}>›</button>
            </div>

            {/* Calendar grid */}
            <div style={{border:`1px solid ${G.cardBorder}`,borderRadius:14,overflow:"hidden",padding:8}}>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3,marginBottom:4}}>
                {["S","M","T","W","T","F","S"].map((d,i)=>(
                  <div key={i} style={{textAlign:"center",fontSize:10,color:i===5?G.gold:G.textDim,
                    fontFamily:"'Cinzel',serif",padding:"4px 0"}}>{d}</div>
                ))}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
                {cells.map((d,i)=>{
                  if(d===null) return <div key={i}/>;
                  const h = toHijri(new Date(selYear, selMonth-1, d));
                  const isToday = d===now.getDate() && selMonth===now.getMonth()+1 && selYear===now.getFullYear();
                  const isFriday = ((startDow+d-1)%7)===5;
                  const isHMonthStart = h.day===1;
                  return (
                    <div key={i} style={{
                      aspectRatio:"1", borderRadius:9, padding:"4px 2px",
                      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
                      background:isToday?G.gold:isHMonthStart?G.goldDim:"transparent",
                      border:`1px solid ${isToday?G.gold:isHMonthStart?G.goldBorder:"transparent"}`,
                    }}>
                      <div style={{fontSize:14,lineHeight:1.1,
                        color:isToday?(isLight?"#fffdf7":"#0c0e1a"):isFriday?G.gold:G.text,
                        fontWeight:isToday?"bold":"normal"}}>{d}</div>
                      <div style={{fontSize:9,lineHeight:1.1,marginTop:1,
                        color:isToday?(isLight?"#fffdf7":"#0c0e1a"):G.textDim}}>{h.day}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div style={{display:"flex",gap:16,justifyContent:"center",marginTop:12,fontSize:10,color:G.textDim}}>
              <span><span style={{color:G.gold}}>●</span> Today</span>
              <span><span style={{color:G.gold}}>Fri</span> highlighted</span>
              <span style={{display:"flex",alignItems:"center",gap:4}}>
                <span style={{display:"inline-block",width:9,height:9,borderRadius:3,
                  background:G.goldDim,border:`1px solid ${G.goldBorder}`}}/> New Hijri month
              </span>
            </div>
            <div style={{textAlign:"center",fontSize:9,color:G.textFaint,marginTop:10,lineHeight:1.5}}>
              Each cell shows the Gregorian date (large) and the Hijri date (small).
              Hijri dates are calculated; actual month start may shift ±1 day by local moon sighting.
            </div>
          </div>
          );
        })()}

        {/* ══ QIBLA ══ */}
        {tab==="qibla"&&(
          <div style={{margin:"0 14px",animation:"fadeUp .25s ease",textAlign:"center"}}>
            <div style={{border:`1px solid ${G.cardBorder}`,borderRadius:18,padding:"28px 20px",background:G.cardBg}}>
              <div style={{fontSize:10,letterSpacing:4,color:G.textDim,fontFamily:"'Cinzel',serif",marginBottom:18}}>
                {T.qiblaFrom} {city.name.toUpperCase()}
              </div>
              {/* Compass */}
              <div style={{position:"relative",width:220,height:220,margin:"0 auto 18px"}}>
                <div style={{position:"absolute",inset:0,borderRadius:"50%",
                  border:"2px solid rgba(201,169,110,.18)",
                  boxShadow:"0 0 40px rgba(201,169,110,.05),inset 0 0 40px rgba(0,0,0,.5)"}}/>
                <div style={{position:"absolute",inset:10,borderRadius:"50%",border:"1px solid rgba(201,169,110,.07)"}}/>
                {[...Array(72)].map((_,i)=>(
                  <div key={i} style={{position:"absolute",left:"50%",top:"50%",
                    width:1,height:i%9===0?14:i%3===0?7:4,
                    background:i%9===0?"rgba(201,169,110,.35)":"rgba(201,169,110,.1)",
                    transform:`rotate(${i*5}deg) translateY(-106px) translateX(-50%)`,transformOrigin:"50% 0"}}/>
                ))}
                {[["N",0,G.gold],["E",90,G.textDim],["S",180,G.textDim],["W",270,G.textDim]].map(([d,deg,col])=>(
                  <div key={d} style={{position:"absolute",left:"50%",top:"50%",fontSize:11,
                    fontFamily:"'Cinzel',serif",color:col,fontWeight:d==="N"?"bold":"normal",
                    transform:`rotate(${deg}deg) translateY(-87px) rotate(-${deg}deg) translate(-50%,-50%)`}}>
                    {d}
                  </div>
                ))}
                {/* needle */}
                <div style={{position:"absolute",left:"50%",top:"50%",
                  transform:`translate(-50%,-50%) rotate(${(qiblaAngle-compassHeading+360)%360}deg)`,
                  transition:"transform .5s ease"}}>
                  <div style={{position:"absolute",left:-1.5,bottom:0,width:3,height:88,
                    background:`linear-gradient(to top,rgba(201,169,110,.2),${G.gold})`,borderRadius:2}}/>
                  <div style={{position:"absolute",left:-6,bottom:85,width:0,height:0,
                    borderLeft:"6px solid transparent",borderRight:"6px solid transparent",
                    borderBottom:`14px solid ${G.gold}`}}/>
                  <div style={{position:"absolute",left:-8,bottom:99,fontSize:14}}>🕋</div>
                  <div style={{position:"absolute",left:-1.5,top:0,width:3,height:55,
                    background:"rgba(201,169,110,.15)",borderRadius:2}}/>
                </div>
                <div style={{position:"absolute",left:"50%",top:"50%",transform:"translate(-50%,-50%)",
                  width:12,height:12,borderRadius:"50%",background:G.gold,boxShadow:`0 0 12px ${G.gold}`}}/>
              </div>
              <div style={{fontSize:36,color:G.gold,fontVariantNumeric:"tabular-nums"}}>{Math.round(qiblaAngle)}°</div>
              <div style={{fontSize:12,color:G.textDim,marginTop:4,letterSpacing:1}}>{T.fromNorth}</div>
              <div style={{marginTop:14,fontSize:12,color:G.textFaint}}>
                {T.distMecca}: <span style={{color:G.textDim}}>{distMecca.toLocaleString()} km</span>
              </div>
              <div style={{marginTop:16,padding:"10px 14px",background:G.goldDim,
                border:`1px solid ${G.goldBorder}`,borderRadius:10,
                fontSize:11,color:G.textDim,lineHeight:1.5,textAlign:"center"}}>
                ⚠️ {isAr
                  ? "يعتمد هذا الاتجاه على بوصلة الهاتف وقد لا يكون دقيقاً. يُرجى التأكد من اتجاه القبلة من مصدر موثوق."
                  : "This direction relies on your phone's compass, which may be inaccurate. Please confirm the Qibla direction with a reliable source."}
              </div>
            </div>
          </div>
        )}

        {/* ══ ADHAN ══ */}
        {tab==="adhan"&&(
          <div style={{margin:"0 14px",animation:"fadeUp .25s ease"}}>

            {/* Notification mode selector */}
            <div style={{border:`1px solid ${G.cardBorder}`,borderRadius:14,padding:"14px",
              background:G.cardBg,marginBottom:12}}>
              <div style={{fontSize:9,letterSpacing:3,color:G.textDim,fontFamily:"'Cinzel',serif",marginBottom:10}}>
                {T.whenArrives}
              </div>
              <div style={{display:"flex",gap:6}}>
                {[
                  {id:"notify",icon:"🔔", label:T.notifyOnly},
                  {id:"silent",icon:"🔕", label:T.silent},
                ].map(m=>(
                  <button key={m.id} onClick={()=>{
                    setPlayMode(m.id);
                    if(m.id==="notify" && "Notification" in window && Notification.permission==="default"){
                      Notification.requestPermission();
                    }
                  }} className="gbtn" style={{
                    flex:1,padding:"14px 4px",borderRadius:10,
                    background:playMode===m.id?G.goldDim:"transparent",
                    border:`1px solid ${playMode===m.id?G.goldBorder:G.cardBorder}`,
                    color:playMode===m.id?G.gold:G.textDim,cursor:"pointer"}}>
                    <div style={{fontSize:22,marginBottom:5}}>{m.icon}</div>
                    <div style={{fontSize:11,letterSpacing:.5}}>{m.label}</div>
                  </button>
                ))}
              </div>
              <div style={{fontSize:10,color:G.textFaint,marginTop:10,lineHeight:1.5,textAlign:"center"}}>
                {playMode==="notify" && (isAr
                  ? "ستصلك إشعار عند دخول وقت كل صلاة."
                  : "You'll get a notification at each prayer time.")}
                {playMode!=="notify" && (isAr
                  ? "لا إشعار — تُعرض المواقيت داخل التطبيق فقط."
                  : "No notification — view times in the app only.")}
              </div>
            </div>

            {/* Words of the Adhan (Arabic + English) */}
            <div style={{border:`1px solid ${G.cardBorder}`,borderRadius:14,overflow:"hidden"}}>
              <div style={{padding:"11px 14px",fontSize:10,letterSpacing:3,color:G.gold,
                fontFamily:"'Cinzel',serif",borderBottom:`1px solid ${G.cardBorder}`,
                background:"rgba(201,169,110,.04)",textAlign:"center"}}>
                {T.wordsOfAdhan}
              </div>
              {[
                ["الله أكبر","Allāhu Akbar","Allah is the Greatest","×4"],
                ["أشهد أن لا إله إلا الله","Ash-hadu an lā ilāha illallāh","I bear witness that there is no god but Allah","×2"],
                ["أشهد أن محمداً رسول الله","Ash-hadu anna Muḥammadan rasūlullāh","I bear witness that Muhammad is the Messenger of Allah","×2"],
                ["حي على الصلاة","Ḥayya ʿalaṣ-ṣalāh","Come to prayer","×2"],
                ["حي على الفلاح","Ḥayya ʿalal-falāḥ","Come to success","×2"],
                ["الله أكبر","Allāhu Akbar","Allah is the Greatest","×2"],
                ["لا إله إلا الله","Lā ilāha illallāh","There is no god but Allah","×1"],
              ].map(([ar,tr,en,rep],i,arr)=>(
                <div key={i} style={{padding:"13px 14px",borderBottom:i<arr.length-1?`1px solid rgba(201,169,110,.05)`:"none"}}>
                  <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:10}}>
                    <div style={{fontSize:20,color:G.gold,direction:"rtl",flex:1,lineHeight:1.5}}>{ar}</div>
                    <div style={{fontSize:10,color:G.textFaint,flexShrink:0,
                      fontFamily:"'Cinzel',serif",paddingTop:6}}>{rep}</div>
                  </div>
                  <div style={{fontSize:12,color:G.textDim,letterSpacing:.3,marginTop:4,fontStyle:"italic"}}>{tr}</div>
                  <div style={{fontSize:12,color:G.text,marginTop:2}}>{en}</div>
                </div>
              ))}
              {/* Note for Fajr */}
              <div style={{padding:"11px 14px",borderTop:`1px solid ${G.cardBorder}`,
                background:"rgba(201,169,110,.03)",fontSize:11,color:G.textDim,lineHeight:1.5}}>
                <span style={{color:G.gold}}>{isAr?"في أذان الفجر:":"In the Fajr adhan:"}</span>{" "}
                {isAr
                  ? "تُضاف بعد \"حي على الفلاح\" عبارة: الصلاة خير من النوم (مرتين)."
                  : "after “Come to success,” the phrase “Aṣ-ṣalātu khayrun min an-nawm” (Prayer is better than sleep) is said twice."}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
