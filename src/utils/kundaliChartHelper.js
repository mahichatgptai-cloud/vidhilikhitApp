/**
 * Utilities for normalizing and deduplicating planetary placements inside
 * Vedic Kundali charts across all supported languages (English, Marathi, Hindi, etc.).
 */

const CANONICAL_ALIAS_ENTRIES = [
  [
    'Su',
    [
      'su',
      'sun',
      'surya',
      'ravi',
      'aditya',
      'सूर्य',
      'रवि',
      'रवी',
      'सू',
      'સૂર્ય',
      'সূর্য',
      'সূৰ্য',
      'சூரியன்',
      'సూర్యుడు',
      'సూర్య',
      'ಸೂರ್ಯ',
      'സൂര്യൻ',
      'ਸੂਰਜ',
      'ସୂର୍ଯ୍ୟ',
      'شمس',
      'سورج',
    ],
  ],
  [
    'Mo',
    [
      'mo',
      'moon',
      'chandra',
      'soma',
      'चंद्र',
      'चन्द्र',
      'सोम',
      'चं',
      'ચંદ્ર',
      'চন্দ্র',
      'চন্দ্ৰ',
      'சந்திரன்',
      'చంద్రుడు',
      'చంద్ర',
      'ಚಂದ್ರ',
      'ചന്ദ്രൻ',
      'ਚੰਦਰਮਾ',
      'ଚନ୍ଦ୍ର',
      'قمر',
      'چاند',
    ],
  ],
  [
    'Ma',
    [
      'ma',
      'mars',
      'mangal',
      'mangala',
      'kuja',
      'bhauma',
      'मंगळ',
      'मंगल',
      'कुज',
      'मं',
      'મંગળ',
      'মঙ্গল',
      'মঙল',
      'செவ்வாய்',
      'కుజుడు',
      'కుజ',
      'ಮಂಗಳ',
      'ಕುಜ',
      'ചൊവ്വ',
      'ਮੰਗਲ',
      'ମଙ୍ଗଳ',
      'مریخ',
    ],
  ],
  [
    'Me',
    [
      'me',
      'mercury',
      'budh',
      'budha',
      'बुध',
      'बु',
      'બુધ',
      'বুধ',
      'புதன்',
      'బుధుడు',
      'బుధ',
      'ಬುಧ',
      'ബുധൻ',
      'ਬੁੱਧ',
      'ବୁଧ',
      'عطارد',
    ],
  ],
  [
    'Ju',
    [
      'ju',
      'jupiter',
      'guru',
      'brihaspati',
      'gurudev',
      'गुरु',
      'गुरू',
      'बृहस्पती',
      'बृहस्पति',
      'गु',
      'ગુરુ',
      'বৃহস্পতি',
      'গুরু',
      'வியாழன்',
      'குரு',
      'గురువు',
      'బృహస్పతి',
      'ಗುರು',
      'വ്യാഴം',
      'ഗുരു',
      'ਬ੍ਰਹਸਪਤੀ',
      'ਗੁਰੂ',
      'ବୃହସ୍ପତି',
      'ଗୁରୁ',
      'مشتری',
    ],
  ],
  [
    'Ve',
    [
      've',
      'venus',
      'shukra',
      'sukra',
      'शुक्र',
      'शु',
      'શુક્ર',
      'শুক্র',
      'சுக்கிரன்',
      'శుక్రుడు',
      'శుక్ర',
      'ಶುಕ್ರ',
      'ശുക്രൻ',
      'ਸ਼ੁੱਕਰ',
      'ଶୁକ୍ର',
      'زہرہ',
    ],
  ],
  [
    'Sa',
    [
      'sa',
      'saturn',
      'shani',
      'sani',
      'manda',
      'शनि',
      'शनी',
      'शन',
      'श',
      'શનિ',
      'শনি',
      'சனி',
      'శని',
      'ಶನಿ',
      'ശനി',
      'ਸ਼ਨੀ',
      'ଶନି',
      'زحل',
    ],
  ],
  [
    'Ra',
    [
      'ra',
      'rahu',
      'राहू',
      'राहु',
      'रा',
      'રાહુ',
      'রাহু',
      'ராகு',
      'రాహువు',
      'రాహు',
      'ರಾಹು',
      'രാഹു',
      'ਰਾਹੂ',
      'ରାହୁ',
      'راہو',
    ],
  ],
  [
    'Ke',
    [
      'ke',
      'ketu',
      'केतू',
      'केतु',
      'के',
      'કેતુ',
      'কেতু',
      'கேது',
      'కేతువు',
      'కేతు',
      'ಕೇತು',
      'കേതു',
      'ਕੇਤੂ',
      'କେତୁ',
      'کیتو',
    ],
  ],
  [
    'Asc',
    [
      'asc',
      'ascendant',
      'lagna',
      'लग्न',
      'लग',
      'લગ્ન',
      'লগ্ন',
      'லக்னம்',
      'లగ్నం',
      'లగ్న',
      'ಲಗ್ನ',
      'ലഗ്നം',
      'ਲਗਨ',
      'ଲଗ୍ନ',
      'طالع',
      'لگن',
    ],
  ],
];

const ALIAS_TO_CANONICAL = (() => {
  const map = new Map();
  CANONICAL_ALIAS_ENTRIES.forEach(([canon, aliases]) => {
    aliases.forEach((alias) => {
      map.set(alias.toLowerCase(), canon);
    });
  });
  return map;
})();

const extractRawLabel = (input) => {
  if (input === null || input === undefined) return '';
  if (typeof input === 'object') {
    return (
      input.id ||
      input.key ||
      input.abbr ||
      input.shortName ||
      input.code ||
      input.name ||
      input.title ||
      input.graha ||
      ''
    );
  }
  return String(input);
};

/**
 * Resolves any planet string/object (English, Sanskrit, Marathi, Hindi, parenthesized, or 2-letter abbr)
 * to its canonical short key ('Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke', 'Asc') when known.
 */
export const resolveCanonicalPlanetAbbr = (input, fallbackInput = null) => {
  const candidates = [input, fallbackInput];

  for (const candidate of candidates) {
    if (!candidate) continue;
    if (typeof candidate === 'object') {
      const objFields = [
        candidate.id,
        candidate.key,
        candidate.abbr,
        candidate.shortName,
        candidate.code,
        candidate.name,
        candidate.title,
        candidate.graha,
      ];
      for (const field of objFields) {
        if (!field) continue;
        const resolved = resolveCanonicalPlanetAbbr(field);
        if (ALIAS_TO_CANONICAL.has(resolved.toLowerCase())) {
          return resolved;
        }
      }
      continue;
    }

    const raw = String(candidate).trim();
    if (!raw) continue;

    const lower = raw.toLowerCase();
    if (ALIAS_TO_CANONICAL.has(lower)) {
      return ALIAS_TO_CANONICAL.get(lower);
    }

    // Tokenize words and parenthesized qualifiers like "सूर्य (Sun)" or "Mars-R"
    const tokens = lower
      .replace(/[()[\],/\\-]+/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    for (const token of tokens) {
      const cleaned = token.replace(/^(graha_|planet_)/, '');
      if (ALIAS_TO_CANONICAL.has(cleaned)) {
        return ALIAS_TO_CANONICAL.get(cleaned);
      }
    }
  }

  const fallbackText = String(extractRawLabel(input) || extractRawLabel(fallbackInput) || '').trim();
  if (!fallbackText) return '';
  const firstWord = fallbackText.split(/\s+/)[0];
  return firstWord.slice(0, 2);
};

/**
 * Maps canonical 2-3 letter planet keys ('Su'..'Asc', plus outer planets) to concise
 * localized chart abbreviations for all 13 supported app languages.
 */
const LOCALIZED_PLANET_ABBR = {
  en: { Su: 'Su', Mo: 'Mo', Ma: 'Ma', Me: 'Me', Ju: 'Ju', Ve: 'Ve', Sa: 'Sa', Ra: 'Ra', Ke: 'Ke', Asc: 'Asc', Ur: 'Ur', Ne: 'Ne', Pl: 'Pl' },
  mr: { Su: 'सू', Mo: 'चं', Ma: 'मं', Me: 'बु', Ju: 'गु', Ve: 'शु', Sa: 'श', Ra: 'रा', Ke: 'के', Asc: 'लग्न', Ur: 'अरु', Ne: 'वरु', Pl: 'यम' },
  hi: { Su: 'सू', Mo: 'चं', Ma: 'मं', Me: 'बु', Ju: 'गु', Ve: 'शु', Sa: 'श', Ra: 'रा', Ke: 'के', Asc: 'लग्न', Ur: 'अरु', Ne: 'वरु', Pl: 'यम' },
  gu: { Su: 'સૂ', Mo: 'ચં', Ma: 'મં', Me: 'બુ', Ju: 'ગુ', Ve: 'શુ', Sa: 'શ', Ra: 'રા', Ke: 'કે', Asc: 'લગ્ન', Ur: 'અરુ', Ne: 'વરુ', Pl: 'યમ' },
  bn: { Su: 'সূ', Mo: 'চ', Ma: 'ম', Me: 'বু', Ju: 'বৃ', Ve: 'শু', Sa: 'শ', Ra: 'রা', Ke: 'কে', Asc: 'লগ্ন', Ur: 'ইউ', Ne: 'নে', Pl: 'প্লু' },
  ta: { Su: 'சூ', Mo: 'ச', Ma: 'செ', Me: 'பு', Ju: 'கு', Ve: 'சு', Sa: 'சனி', Ra: 'ரா', Ke: 'கே', Asc: 'லக்', Ur: 'யு', Ne: 'நெ', Pl: 'பு' },
  te: { Su: 'సూ', Mo: 'చం', Ma: 'కు', Me: 'బు', Ju: 'గు', Ve: 'శు', Sa: 'శ', Ra: 'రా', Ke: 'కే', Asc: 'లగ్న', Ur: 'యు', Ne: 'నె', Pl: 'ప్లు' },
  kn: { Su: 'ಸೂ', Mo: 'ಚಂ', Ma: 'ಮಂ', Me: 'ಬು', Ju: 'ಗು', Ve: 'ಶು', Sa: 'ಶ', Ra: 'ರಾ', Ke: 'ಕೇ', Asc: 'ಲಗ್ನ', Ur: 'ಯು', Ne: 'ನೆ', Pl: 'ಪ್ಲು' },
  ml: { Su: 'സൂ', Mo: 'ച', Ma: 'ചൊ', Me: 'ബു', Ju: 'ഗു', Ve: 'ശു', Sa: 'ശ', Ra: 'രാ', Ke: 'കേ', Asc: 'ലഗ്ന', Ur: 'യു', Ne: 'നെ', Pl: 'പ്ലൂ' },
  pa: { Su: 'ਸੂ', Mo: 'ਚੰ', Ma: 'ਮੰ', Me: 'ਬੁੱ', Ju: 'ਗੁ', Ve: 'ਸ਼ੁੱ', Sa: 'ਸ਼', Ra: 'ਰਾ', Ke: 'ਕੇ', Asc: 'ਲਗਨ', Ur: 'ਯੂ', Ne: 'ਨੈ', Pl: 'ਪਲੂ' },
  or: { Su: 'ସୂ', Mo: 'ଚ', Ma: 'ମ', Me: 'ବୁ', Ju: 'ଗୁ', Ve: 'ଶୁ', Sa: 'ଶ', Ra: 'ରା', Ke: 'କେ', Asc: 'ଲଗ୍ନ', Ur: 'ୟୁ', Ne: 'ନେ', Pl: 'ପ୍ଲୁ' },
  as: { Su: 'সূ', Mo: 'চ', Ma: 'ম', Me: 'বু', Ju: 'গু', Ve: 'শু', Sa: 'শ', Ra: 'ৰা', Ke: 'কে', Asc: 'লগ্ন', Ur: 'ইউ', Ne: 'নে', Pl: 'প্লু' },
  ur: { Su: 'ش', Mo: 'ق', Ma: 'مر', Me: 'عط', Ju: 'مش', Ve: 'زہ', Sa: 'زح', Ra: 'را', Ke: 'کی', Asc: 'لگن', Ur: 'یو', Ne: 'نی', Pl: 'پلو' },
};

const LOCALIZED_PLANET_NAMES = {
  en: { Su: 'Sun', Mo: 'Moon', Ma: 'Mars', Me: 'Mercury', Ju: 'Jupiter', Ve: 'Venus', Sa: 'Saturn', Ra: 'Rahu', Ke: 'Ketu', Asc: 'Ascendant', Ur: 'Uranus', Ne: 'Neptune', Pl: 'Pluto' },
  mr: { Su: 'सूर्य', Mo: 'चंद्र', Ma: 'मंगळ', Me: 'बुध', Ju: 'गुरू', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहू', Ke: 'केतू', Asc: 'लग्न', Ur: 'अरुण', Ne: 'वरुण', Pl: 'यम' },
  hi: { Su: 'सूर्य', Mo: 'चंद्र', Ma: 'मंगल', Me: 'बुध', Ju: 'बृहस्पति', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु', Asc: 'लग्न', Ur: 'अरुण', Ne: 'वरुण', Pl: 'यम' },
  gu: { Su: 'સૂર્ય', Mo: 'ચંદ્ર', Ma: 'મંગળ', Me: 'બુધ', Ju: 'ગુરુ', Ve: 'શુક્ર', Sa: 'શનિ', Ra: 'રાહુ', Ke: 'કેતુ', Asc: 'લગ્ન', Ur: 'અરુણ', Ne: 'વરુણ', Pl: 'યમ' },
  bn: { Su: 'সূর্য', Mo: 'চন্দ্র', Ma: 'মঙ্গল', Me: 'বুধ', Ju: 'বৃহস্পতি', Ve: 'শুক্র', Sa: 'শনি', Ra: 'রাহু', Ke: 'কেতু', Asc: 'লগ্ন', Ur: 'ইউরেনাস', Ne: 'নেপচুন', Pl: 'প্লুটো' },
  ta: { Su: 'சூரியன்', Mo: 'சந்திரன்', Ma: 'செவ்வாய்', Me: 'புதன்', Ju: 'குரு', Ve: 'சுக்கிரன்', Sa: 'சனி', Ra: 'ராகு', Ke: 'கேது', Asc: 'லக்னம்', Ur: 'யுரேனஸ்', Ne: 'நெப்டியூன்', Pl: 'புளூட்டோ' },
  te: { Su: 'సూర్యుడు', Mo: 'చంద్రుడు', Ma: 'కుజుడు', Me: 'బుధుడు', Ju: 'గురువు', Ve: 'శుక్రుడు', Sa: 'శని', Ra: 'రాహువు', Ke: 'కేతువు', Asc: 'లగ్నం', Ur: 'యురేనస్', Ne: 'నెప్ట్యూన్', Pl: 'ప్లూటో' },
  kn: { Su: 'ಸೂರ್ಯ', Mo: 'ಚಂದ್ರ', Ma: 'ಮಂಗಳ', Me: 'ಬುಧ', Ju: 'ಗುರು', Ve: 'ಶುಕ್ರ', Sa: 'ಶನಿ', Ra: 'ರಾಹು', Ke: 'ಕೇತು', Asc: 'ಲಗ್ನ', Ur: 'ಯುರೇನಸ್', Ne: 'ನೆಪ್ಚೂನ್', Pl: 'ಪ್ಲೂಟೋ' },
  ml: { Su: 'സൂര്യൻ', Mo: 'ചന്ദ്രൻ', Ma: 'ചൊവ്വ', Me: 'ബുധൻ', Ju: 'വ്യാഴം', Ve: 'ശുക്രൻ', Sa: 'ശനി', Ra: 'രാഹു', Ke: 'കേതു', Asc: 'ലഗ്നം', Ur: 'യുറാനസ്', Ne: 'നെപ്റ്റ്യൂൺ', Pl: 'പ്ലൂട്ടോ' },
  pa: { Su: 'ਸੂਰਜ', Mo: 'ਚੰਦਰਮਾ', Ma: 'ਮੰਗਲ', Me: 'ਬੁੱਧ', Ju: 'ਗੁਰੂ', Ve: 'ਸ਼ੁੱਕਰ', Sa: 'ਸ਼ਨੀ', Ra: 'ਰਾਹੂ', Ke: 'ਕੇਤੂ', Asc: 'ਲਗਨ', Ur: 'ਯੂਰੇਨਸ', Ne: 'ਨੈਪਚੂਨ', Pl: 'ਪਲੂਟੋ' },
  or: { Su: 'ସୂର୍ଯ୍ୟ', Mo: 'ଚନ୍ଦ୍ର', Ma: 'ମଙ୍ଗଳ', Me: 'ବୁଧ', Ju: 'ବୃହସ୍ପତି', Ve: 'ଶୁକ୍ର', Sa: 'ଶନି', Ra: 'ରାହୁ', Ke: 'କେତୁ', Asc: 'ଲଗ୍ନ', Ur: 'ୟୁରେନସ୍', Ne: 'ନେପଚ୍ୟୁନ୍', Pl: 'ପ୍ଲୁଟୋ' },
  as: { Su: 'সূৰ্য', Mo: 'চন্দ্ৰ', Ma: 'মঙল', Me: 'বুধ', Ju: 'গুৰু', Ve: 'শুক্র', Sa: 'শনি', Ra: 'ৰাহু', Ke: 'কেতু', Asc: 'লগ্ন', Ur: 'ইউৰেনাছ', Ne: 'নেপচুন', Pl: 'প্লুটো' },
  ur: { Su: 'شمس', Mo: 'قمر', Ma: 'مریخ', Me: 'عطارد', Ju: 'مشتری', Ve: 'زہرہ', Sa: 'زحل', Ra: 'راہو', Ke: 'کیتو', Asc: 'لگن', Ur: 'یورینس', Ne: 'نیپچون', Pl: 'پلوٹو' },
};

const RASHI_INDEX_MAP = {
  aries: 1, mesha: 1, mesh: 1, 'मेष': 1, 'मेषः': 1, 'મેષ': 1, 'মেষ': 1, 'மேஷம்': 1, 'మేషం': 1, 'ಮೇಷ': 1, 'മേടം': 1, 'ਮੇਖ': 1, 'ମେଷ': 1, 'حمل': 1,
  taurus: 2, vrishabha: 2, vrishabh: 2, 'वृषभ': 2, 'वृष': 2, 'वृषभः': 2, 'વૃષભ': 2, 'বৃষ': 2, 'ரிஷபம்': 2, 'వృషభం': 2, 'ವೃಷಭ': 2, 'ഇടവം': 2, 'ਬ੍ਰਿਖ': 2, 'ବୃଷ': 2, 'ثور': 2,
  gemini: 3, mithuna: 3, mithun: 3, 'मिथुन': 3, 'मिथून': 3, 'मिथुनः': 3, 'મિથુન': 3, 'মিথুন': 3, 'மிதுனம்': 3, 'మిథునం': 3, 'ಮಿಥುನ': 3, 'മിഥുനം': 3, 'ਮਿਥੁਨ': 3, 'ମିଥୁନ': 3, 'جوزا': 3,
  cancer: 4, karka: 4, kark: 4, karkata: 4, 'कर्क': 4, 'कर्कट': 4, 'कॅन्सर': 4, 'કર્ક': 4, 'কর্কট': 4, 'কৰ্কট': 4, 'கடகம்': 4, 'కర్కాటకం': 4, 'ಕರ್ಕಾಟಕ': 4, 'കർക്കടകം': 4, 'ਕਰਕ': 4, 'କର୍କଟ': 4, 'سرطان': 4,
  leo: 5, simha: 5, sinh: 5, 'सिंह': 5, 'सिंहा': 5, 'सिंहः': 5, 'સિંહ': 5, 'সিংহ': 5, 'சிம்மம்': 5, 'సింహం': 5, 'ಸಿಂಹ': 5, 'ചിങ്ങം': 5, 'ਸਿੰਘ': 5, 'ସିଂହ': 5, 'اسد': 5,
  virgo: 6, kanya: 6, 'कन्या': 6, 'કન્યા': 6, 'কন্যা': 6, 'கன்னி': 6, 'కన్య': 6, 'ಕನ್ಯಾ': 6, 'കന്നി': 6, 'ਕੰਨਿਆ': 6, 'କନ্যা': 6, 'سنبلہ': 6,
  libra: 7, tula: 7, 'तुला': 7, 'तूळ': 7, 'तुळा': 7, 'તુલા': 7, 'তুলা': 7, 'துலாம்': 7, 'తుల': 7, 'ತುಲಾ': 7, 'തുലാം': 7, 'ਤੁਲਾ': 7, 'ତୁଳା': 7, 'میزان': 7,
  scorpio: 8, vrishchika: 8, vrishchik: 8, 'वृश्चिक': 8, 'वृश्चिकः': 8, 'વૃશ્ચિક': 8, 'বৃশ্চিক': 8, 'விருச்சிகம்': 8, 'వృశ్చికం': 8, 'ವೃಶ್ಚಿಕ': 8, 'വൃശ്ಚികം': 8, 'ਬ੍ਰਿਸ਼ਚਕ': 8, 'ବିଛା': 8, 'عقرب': 8,
  sagittarius: 9, dhanu: 9, dhanus: 9, 'धनु': 9, 'धनू': 9, 'ધન': 9, 'ধনু': 9, 'தனுசு': 9, 'ధనుస్సు': 9, 'ಧನು': 9, 'ധനു': 9, 'ਧਨੁ': 9, 'ଧନୁ': 9, 'قوس': 9,
  capricorn: 10, makara: 10, makar: 10, 'मकर': 10, 'मकरः': 10, 'મકર': 10, 'মকর': 10, 'মকৰ': 10, 'மகரம்': 10, 'మకరం': 10, 'ಮಕರ': 10, 'മകരം': 10, 'ਮਕਰ': 10, 'ମକର': 10, 'جدی': 10,
  aquarius: 11, kumbha: 11, kumbh: 11, 'कुंभ': 11, 'कुम्भ': 11, 'કુંભ': 11, 'কুম্ভ': 11, 'கும்பம்': 11, 'కుంభం': 11, 'ಕುಂಭ': 11, 'കുംഭം': 11, 'ਕੁੰਭ': 11, 'କୁମ୍ଭ': 11, 'دلو': 11,
  pisces: 12, meena: 12, meen: 12, 'मीन': 12, 'मीनः': 12, 'મીન': 12, 'মীন': 12, 'மீனம்': 12, 'మీనం': 12, 'ಮೀನ': 12, 'മീനം': 12, 'ਮੀਨ': 12, 'ମୀନ': 12, 'حوت': 12,
};

const LOCALIZED_RASHIS = {
  mr: ['', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तूळ', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
  hi: ['', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
  gu: ['', 'મેષ', 'વૃષભ', 'મિથુન', 'કર્ક', 'સિંહ', 'કન્યા', 'તુલા', 'વૃશ્ચિક', 'ધન', 'મકર', 'કુંભ', 'મીન'],
  bn: ['', 'মেষ', 'বৃষ', 'মিথুন', 'কর্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকর', 'কুম্ভ', 'মীন'],
  ta: ['', 'மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்'],
  te: ['', 'మేషం', 'వృషభం', 'మిథునం', 'కర్కాటకం', 'సింహం', 'కన్య', 'తుల', 'వృశ్చికం', 'ధనుస్సు', 'మకరం', 'కుంభం', 'మీనం'],
  kn: ['', 'ಮೇಷ', 'ವೃಷಭ', 'ಮಿಥುನ', 'ಕರ್ಕಾಟಕ', 'ಸಿಂಹ', 'ಕನ್ಯಾ', 'ತುಲಾ', 'ವೃಶ್ಚಿಕ', 'ಧನು', 'ಮಕರ', 'ಕುಂಭ', 'ಮೀನ'],
  ml: ['', 'മേടം', 'ഇടവം', 'മിഥുനം', 'കർക്കടകം', 'ചിങ്ങം', 'കന്നി', 'തുലാം', 'വൃശ്ചികം', 'ധനു', 'മകരം', 'കുംഭം', 'മീനം'],
  pa: ['', 'ਮੇਖ', 'ਬ੍ਰਿਖ', 'ਮਿਥੁਨ', 'ਕਰਕ', 'ਸਿੰਘ', 'ਕੰਨਿਆ', 'ਤੁਲਾ', 'ਬ੍ਰਿਸ਼ਚਕ', 'ਧਨੁ', 'ਮਕਰ', 'ਕੁੰਭ', 'ਮੀਨ'],
  or: ['', 'ମେଷ', 'ବୃଷ', 'ମିଥୁନ', 'କର୍କଟ', 'ସିଂହ', 'କନ্যা', 'ତୁଳା', 'ବିଛା', 'ଧନୁ', 'ମକର', 'କୁମ୍ଭ', 'ମୀନ'],
  as: ['', 'মেষ', 'বৃষ', 'মিথুন', 'কৰ্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকৰ', 'কুম্ভ', 'মীন'],
  ur: ['', 'حمل', 'ثور', 'جوزا', 'سرطان', 'اسد', 'سنبلہ', 'میزان', 'عقرب', 'قوس', 'جدی', 'دلو', 'حوت'],
};

const getRashiIndex = (raw) => {
  if (!raw) return null;
  const cleaned = String(raw).trim();
  const direct = RASHI_INDEX_MAP[cleaned.toLowerCase()] || RASHI_INDEX_MAP[cleaned];
  if (direct) return direct;
  const firstToken = cleaned.split(/[\s(]+/)[0];
  if (!firstToken) return null;
  return RASHI_INDEX_MAP[firstToken.toLowerCase()] || RASHI_INDEX_MAP[firstToken] || null;
};

/**
 * Returns the localized planet chart pill label (e.g. 'सू' for Sun in Marathi).
 */
export const getLocalizedPlanetAbbr = (canonAbbr, language = 'en') => {
  const lang = String(language || 'en').toLowerCase().split(/[-_]/)[0];
  const table = LOCALIZED_PLANET_ABBR[lang] || LOCALIZED_PLANET_ABBR.en;
  return table[canonAbbr] || LOCALIZED_PLANET_ABBR.en[canonAbbr] || canonAbbr;
};

/**
 * Returns the localized full planet name (e.g. 'सूर्य' for Sun in Marathi/Hindi).
 * Checks backend dynamic translations first when tdFn is provided.
 */
export const getLocalizedPlanetName = (input, language = 'en', tdFn = (v) => v) => {
  if (input === null || input === undefined) return '';
  const raw = String(input).trim();
  if (!raw) return '';
  const translated = tdFn(raw, 'grahas');
  if (translated && translated !== raw) {
    return String(translated).trim();
  }
  const lang = String(language || 'en').toLowerCase().split(/[-_]/)[0];
  const rawLower = raw.toLowerCase();
  let canon = resolveCanonicalPlanetAbbr(raw);
  if (rawLower === 'ur' || rawLower === 'uranus') canon = 'Ur';
  if (rawLower === 'ne' || rawLower === 'neptune') canon = 'Ne';
  if (rawLower === 'pl' || rawLower === 'pluto') canon = 'Pl';
  const table = LOCALIZED_PLANET_NAMES[lang] || LOCALIZED_PLANET_NAMES.en;
  if (canon && table[canon]) {
    return table[canon];
  }
  return raw;
};

/**
 * Returns the localized Rashi/Zodiac sign name (e.g. 'मेष' for Aries in Marathi/Hindi).
 * Checks backend dynamic translations first when tdFn is provided.
 */
export const getLocalizedSignName = (input, language = 'en', tdFn = (v) => v) => {
  if (input === null || input === undefined) return '';
  const raw = String(input).trim();
  if (!raw || raw === '—') return raw;
  const translated = tdFn(raw, 'rashis');
  if (translated && translated !== raw) {
    return String(translated).trim();
  }
  const lang = String(language || 'en').toLowerCase().split(/[-_]/)[0];
  const idx = getRashiIndex(raw);
  if (idx) {
    if (lang === 'en') {
      const enSigns = [
        '', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
        'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
      ];
      return enSigns[idx] || raw;
    }
    if (LOCALIZED_RASHIS[lang] && LOCALIZED_RASHIS[lang][idx]) {
      return LOCALIZED_RASHIS[lang][idx];
    }
  }
  return raw;
};

/**
 * Formats summary sign cards (Rashi / Lagna) cleanly across languages:
 * - In non-English locales, returns a single clean localized Rashi/Lagna name
 *   (preventing duplicate primary + secondary/Sanskrit pairs like "मेष\n(मेष)" or "कर्क\n(Karka)").
 * - In English, preserves "English\n(Sanskrit)" when distinct and deduplicates identical values.
 */
export const formatSummarySignLabel = (
  primaryRaw,
  secondaryRaw,
  tdFn = (v) => v,
  language = 'en'
) => {
  const lang = String(language || 'en').toLowerCase().split(/[-_]/)[0];

  const localizeSign = (raw) => {
    if (!raw) return '';
    let trimmed = String(raw).trim();

    // Strip embedded duplicate parentheses like "मेष (मेष)" or "कर्क (Karka)"
    const parenMatch = trimmed.match(/^(.+?)\s*\((.+?)\)\s*$/);
    if (parenMatch) {
      const partA = parenMatch[1].trim();
      const partB = parenMatch[2].trim();
      const idxA = getRashiIndex(partA);
      const idxB = getRashiIndex(partB);
      if (lang !== 'en' || partA.toLowerCase() === partB.toLowerCase() || (idxA && idxA === idxB)) {
        trimmed = partA;
      }
    }

    const translated = tdFn(trimmed, 'rashis');
    if (translated && translated !== trimmed) {
      return String(translated).trim();
    }
    if (lang !== 'en' && LOCALIZED_RASHIS[lang]) {
      const idx = getRashiIndex(trimmed);
      if (idx && LOCALIZED_RASHIS[lang][idx]) {
        return LOCALIZED_RASHIS[lang][idx];
      }
    }
    return trimmed;
  };

  const primary = localizeSign(primaryRaw);
  const secondary = localizeSign(secondaryRaw);

  if (!primary && !secondary) return '—';
  if (!primary) return secondary;

  // In non-English locales, show a single clean localized Rashi/Lagna name
  if (lang !== 'en') {
    return primary;
  }

  if (!secondary) return primary;

  const pNorm = primary.toLowerCase();
  const sNorm = secondary.toLowerCase();
  if (pNorm === sNorm || pNorm.includes(sNorm)) {
    return primary;
  }

  return `${primary}\n(${secondary})`;
};

/**
 * Builds the 12-house map for North Indian Kundali charts, normalizing planet identifiers
 * across languages and deduplicating planets both per-house and across houses so no
 * planet renders twice when switching language or merging houses + grahas API payloads.
 */
export const buildKundaliHouseMap = ({
  houses = [],
  ascendantSign = null,
  grahas = [],
} = {}) => {
  const map = {};
  const house1FromApi = Array.isArray(houses)
    ? houses.find((h) => Number(h.house || h.houseNumber) === 1)
    : null;

  let ascSign = typeof ascendantSign === 'number' ? ascendantSign : Number(ascendantSign);
  if (!ascSign || Number.isNaN(ascSign)) {
    if (house1FromApi && house1FromApi.signNumber) {
      ascSign = Number(house1FromApi.signNumber);
    }
  }
  if (!ascSign || Number.isNaN(ascSign)) {
    ascSign = 1; // Default to Aries (1)
  }

  // Track seen canonical planet keys across the chart so mixed-language payloads never duplicate
  const seenPlanets = new Set();

  for (let h = 1; h <= 12; h += 1) {
    const calculatedSign = ((ascSign - 1 + (h - 1)) % 12) + 1;
    map[h] = {
      house: h,
      signNumber: calculatedSign,
      planets: [],
    };
  }

  const appendUniquePlanet = (houseNum, rawInput, fallbackInput = null) => {
    const canon = resolveCanonicalPlanetAbbr(rawInput, fallbackInput);
    if (!canon) return;
    // House 1 renders a dedicated Ascendant badge, so skip redundant Asc pill in House 1
    if (houseNum === 1 && canon === 'Asc') return;
    if (seenPlanets.has(canon)) return;
    seenPlanets.add(canon);
    map[houseNum].planets.push(canon);
  };

  if (Array.isArray(houses) && houses.length > 0) {
    houses.forEach((h) => {
      const hNum = Number(h.house || h.houseNumber);
      if (hNum >= 1 && hNum <= 12) {
        if (h.signNumber !== undefined && h.signNumber !== null) {
          map[hNum].signNumber = h.signNumber;
        }
        if (Array.isArray(h.planets)) {
          h.planets.forEach((planet) => {
            appendUniquePlanet(hNum, planet);
          });
        }
      }
    });
  }

  if (Array.isArray(grahas) && grahas.length > 0) {
    grahas.forEach((g) => {
      if (!g) return;
      let hNum = Number(g.houseNumber);
      if (!hNum && g.house) {
        const match = String(g.house).match(/\d+/);
        if (match) hNum = parseInt(match[0], 10);
      }
      if (hNum >= 1 && hNum <= 12) {
        appendUniquePlanet(hNum, g.id || g.key || g.name, g.name || g.id);
      }
    });
  }

  return map;
};
