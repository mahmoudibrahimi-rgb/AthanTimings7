/*  build-cities.js  ───────────────────────────────────────────────
    Converts the GeoNames "cities1000.txt" file into a compact
    cities.json that the Athan app loads for offline city search.

    HOW TO USE (one time):
    1. Download the data:
         https://download.geonames.org/export/dump/cities1000.zip
    2. Unzip it — you'll get  cities1000.txt
    3. Put cities1000.txt in the same folder as this script.
    4. Run:   node build-cities.js
    5. It creates  cities.json  — move it into your project's  public/  folder.

    The GeoNames file is tab-separated with these columns (0-indexed):
      0 geonameid      1 name           2 asciiname     3 alternatenames
      4 latitude       5 longitude      6 feature class 7 feature code
      8 country code   9 cc2           10 admin1 code  11 admin2 code
     12 admin3        13 admin4        14 population   15 elevation
     16 dem           17 timezone     18 modification date
─────────────────────────────────────────────────────────────────── */

const fs = require("fs");

// Map ISO country codes to readable names (common ones; others fall back to code)
const COUNTRIES = {
  US:"USA", CA:"Canada", GB:"UK", AE:"UAE", SA:"Saudi Arabia", PK:"Pakistan",
  IN:"India", BD:"Bangladesh", ID:"Indonesia", MY:"Malaysia", TR:"Turkey",
  EG:"Egypt", IR:"Iran", IQ:"Iraq", QA:"Qatar", KW:"Kuwait", BH:"Bahrain",
  OM:"Oman", JO:"Jordan", LB:"Lebanon", SY:"Syria", PS:"Palestine", YE:"Yemen",
  MA:"Morocco", DZ:"Algeria", TN:"Tunisia", LY:"Libya", SD:"Sudan", MR:"Mauritania",
  NG:"Nigeria", NE:"Niger", ML:"Mali", SN:"Senegal", GN:"Guinea", GM:"Gambia",
  SL:"Sierra Leone", BF:"Burkina Faso", TD:"Chad", SO:"Somalia", DJ:"Djibouti",
  KM:"Comoros", KE:"Kenya", TZ:"Tanzania", UG:"Uganda", ET:"Ethiopia", GH:"Ghana",
  FR:"France", DE:"Germany", NL:"Netherlands", BE:"Belgium", IT:"Italy", ES:"Spain",
  SE:"Sweden", DK:"Denmark", NO:"Norway", FI:"Finland", AT:"Austria", CH:"Switzerland",
  GR:"Greece", PT:"Portugal", PL:"Poland", HU:"Hungary", CZ:"Czechia", RU:"Russia",
  UA:"Ukraine", RO:"Romania", BG:"Bulgaria", BA:"Bosnia", AL:"Albania", XK:"Kosovo",
  MK:"North Macedonia", IE:"Ireland", KZ:"Kazakhstan", UZ:"Uzbekistan",
  TM:"Turkmenistan", KG:"Kyrgyzstan", TJ:"Tajikistan", AZ:"Azerbaijan",
  AF:"Afghanistan", SG:"Singapore", LK:"Sri Lanka", PH:"Philippines", TH:"Thailand",
  MM:"Myanmar", VN:"Vietnam", KH:"Cambodia", CN:"China", AU:"Australia",
  NZ:"New Zealand", BR:"Brazil", AR:"Argentina", CO:"Colombia", PE:"Peru",
  VE:"Venezuela", NP:"Nepal", BN:"Brunei", MV:"Maldives",
};

const lines = fs.readFileSync("cities1000.txt", "utf8").split("\n");
const out = [];
for (const line of lines) {
  if (!line.trim()) continue;
  const c = line.split("\t");
  const name = c[1];
  const lat = parseFloat(c[4]);
  const lng = parseFloat(c[5]);
  const cc = c[8];
  const pop = parseInt(c[14], 10) || 0;
  const tz = c[17];
  if (!name || isNaN(lat) || isNaN(lng) || !tz) continue;
  out.push({
    n: name,                                  // name
    c: COUNTRIES[cc] || cc,                    // country (readable)
    a: lat,                                    // latitude
    o: lng,                                    // longitude
    t: tz,                                     // IANA timezone
    p: pop,                                    // population (for sorting)
  });
}

// Sort by population descending so the most relevant matches surface first
out.sort((x, y) => y.p - x.p);

fs.writeFileSync("cities.json", JSON.stringify(out));
console.log(`Done. Wrote ${out.length} cities to cities.json`);
console.log(`File size: ${(fs.statSync("cities.json").size / 1024 / 1024).toFixed(1)} MB`);
