/*
 * Languages of the stations. No imports, so that the sync script can use this
 * file without a bundler.
 */

/** Languages as the site names them, with their ISO 639 codes. */
const CODES: Record<string, string> = {
  afrikaans: "af", akan: "ak", albanian: "sq", amharic: "am", arabic: "ar", armenian: "hy", arrernte: "aer",
  azerbaijani: "az", bambara: "bm", basque: "eu", belarusian: "be", bengali: "bn", bhojpuri: "bho", bislama: "bi",
  bosnian: "bs", breton: "br", bulgarian: "bg", burmese: "my", "cabo verdean creole": "kea", cantonese: "yue",
  catalan: "ca", cebuano: "ceb", chamorro: "ch", chichewa: "ny", chinese: "zh", comorian: "zdj", corsican: "co",
  cree: "cr", creole: "ht", croatian: "hr", czech: "cs", danish: "da", dari: "prs", dhivehi: "dv", dioula: "dyu",
  "dominican creole": "acf", dutch: "nl", dzongkha: "dz", english: "en", esperanto: "eo", estonian: "et", ewe: "ee",
  faroese: "fo", "fiji hindi": "hif", fijian: "fj", filipino: "fil", finnish: "fi", french: "fr", frisian: "fy",
  fula: "ff", galician: "gl", georgian: "ka", german: "de", gilbertese: "gil", greek: "el", greenlandic: "kl",
  "guadeloupean creole": "gcf", guarani: "gn", "guianese creole": "gcr", gujarati: "gu", "haitian creole": "ht",
  hakka: "hak", hausa: "ha", hawaiian: "haw", hebrew: "he", hindi: "hi", hmong: "hmn", hokkien: "nan", hungarian: "hu",
  icelandic: "is", igbo: "ig", indonesian: "id", irish: "ga", italian: "it", "jamaican patois": "jam", japanese: "ja",
  javanese: "jv", kabiyè: "kbp", kabyle: "kab", kannada: "kn", kashmiri: "ks", kazakh: "kk", khmer: "km", khmu: "kjg",
  kikongo: "kg", kikuyu: "ki", kinyarwanda: "rw", kirundi: "rn", konkani: "kok", korean: "ko", kurdish: "ku",
  kyrgyz: "ky", lakota: "lkt", lao: "lo", latin: "la", latvian: "lv", lingala: "ln", lithuanian: "lt",
  "low german": "nds", luganda: "lg", luxembourgish: "lb", macedonian: "mk", malagasy: "mg", malay: "ms",
  malayalam: "ml", maltese: "mt", mandarin: "zh", manx: "gv", maori: "mi", marathi: "mr", "mauritian creole": "mfe",
  mongolian: "mn", montenegrin: "cnr", mooré: "mos", nahuatl: "nah", navajo: "nv", ndebele: "nd", nepali: "ne",
  "northern sámi": "se", norwegian: "no", occitan: "oc", odia: "or", ojibwe: "oj", oromo: "om", papiamento: "pap",
  pashto: "ps", persian: "fa", pitjantjatjara: "pjt", polish: "pl", portuguese: "pt", punjabi: "pa", quechua: "qu",
  "réunion creole": "rcf", romani: "rom", romanian: "ro", romansh: "rm", russian: "ru", samoan: "sm", sango: "sg",
  sanskrit: "sa", "scottish gaelic": "gd", sepedi: "nso", serbian: "sr", sesotho: "st", shona: "sn", sinhala: "si",
  slovak: "sk", slovenian: "sl", somali: "so", spanish: "es", swahili: "sw", swedish: "sv", "swiss german": "gsw",
  tagalog: "tl", tahitian: "ty", tajik: "tg", tamazight: "zgh", tamil: "ta", tatar: "tt", telugu: "te", thai: "th",
  tibetan: "bo", tigrinya: "ti", "tok pisin": "tpi", tongan: "to", tshiluba: "lua", tsonga: "ts", tswana: "tn",
  turkish: "tr", turkmen: "tk", twi: "tw", ukrainian: "uk", urdu: "ur", uyghur: "ug", uzbek: "uz", vietnamese: "vi",
  warlpiri: "wbp", welsh: "cy", wolof: "wo", xhosa: "xh", yiddish: "yi", yoruba: "yo", zulu: "zu",
};

/** What people type instead, most of it seen hundreds of times in the community's data. */
const SPELLINGS: [RegExp, string][] = [
  [/swiss ?german|schwei[sz]er ?deutsch/, "swiss german"],
  [/low german|plattd(eu|ü)tsch/, "low german"],
  [/fiji\w* hindi/, "fiji hindi"],
  [/^(haitian|haitien|krey[oò]l)$/, "haitian creole"],
  [/espa[nñň]ol|espanish|spanish|castellano|castil[il]*ian/, "spanish"],
  [/portug|brazil|brasil|^pt(-br)?$/, "portuguese"],
  [/engl|^ingl[eé]s|anglais/, "english"],
  [/fran[cçz]|french/, "french"],
  [/deut|german|allemand/, "german"],
  [/rom[aâäăã]n[aâäăãi]|moldov/, "romanian"],
  [/t[uü]rk[cçi]|türkisch/, "turkish"],
  [/русск|^russ?i?an?$/, "russian"],
  [/ukra[ni]+an|украї/, "ukrainian"],
  [/arabic|عرب/, "arabic"],
  [/bahasa indonesia/, "indonesian"],
  [/bangla/, "bengali"],
  [/farsi/, "persian"],
  [/kiswahili/, "swahili"],
  [/sinhalese/, "sinhala"],
  [/panjabi/, "punjabi"],
  [/^oriya$/, "odia"],
  [/^(isi)?zulu$/, "zulu"],
  [/setswana/, "tswana"],
  [/^sotho$/, "sesotho"],
  [/flem+ish|nederland/, "dutch"],
  [/norsk/, "norwegian"],
  [/euskera/, "basque"],
  [/^[čc]esk/, "czech"],
  [/slovensk[iy]/, "slovenian"],
  [/catal[aàá]/, "catalan"],
  [/galego/, "galician"],
  [/papiament/, "papiamento"],
  [/kalaallisut/, "greenlandic"],
  [/te reo/, "maori"],
  [/^(berber|amazigh)$/, "tamazight"],
  [/^kurd/, "kurdish"],
  [/fulani|fulfulde|pulaar/, "fula"],
  [/ojibwa/, "ojibwe"],
  [/^greek|greek$/, "greek"],
  [/^italiano$/, "italian"],
  [/^polski$/, "polish"],
  [/^magyar$/, "hungarian"],
  [/^svenska$/, "swedish"],
  [/^suomi$/, "finnish"],
  [/^dansk$/, "danish"],
];

/** Names that people give their own language. */
const OWN_NAMES = new Set(
  ("español espanol castellano inglés ingles deutsch français francais português portugues italiano nederlands nederlandstalig flemish " +
    "türkçe turkce русский polski magyar svenska suomi dansk norsk farsi bangla kiswahili kreyol euskera عربي").split(" ")
);

export const languageCode = (name: string): string | undefined => CODES[name.trim().toLowerCase()];

/** Whether a tag names a language and nothing else. "French pop" is a kind of music. */
export const isLanguage = (tag: string): boolean => languageCode(tag) !== undefined || OWN_NAMES.has(tag.trim().toLowerCase());

const capitals = (name: string) => name.replace(/(^|\s)(\p{L})/gu, (_, gap, letter) => gap + letter.toUpperCase());

/** The site's name for a language, or an empty string for "128", "Rock" or "Africa". */
export function languageName(entered: string): string {
  const typed = entered.trim().toLowerCase().replace(/^[#\s]+|[.\s]+$/g, "").replace(/\s+/g, " ");
  if (typed in CODES) return capitals(typed);
  const known = SPELLINGS.find(([pattern]) => pattern.test(typed))?.[1];
  return known ? capitals(known) : "";
}

/** Languages of a station in the order they were entered, each one once. */
export const stationLanguages = (station: { language?: string }): string[] => [
  ...new Set((station.language ?? "").split(/[,/;|]/).map(languageName).filter(Boolean)),
];

/** Choices for the language filter. */
export const FILTER_LANGUAGES =
  "Afrikaans Albanian Amharic Arabic Armenian Bengali Bosnian Bulgarian Catalan Chinese Croatian Czech Danish Dutch English Estonian Finnish French Georgian German Greek Hausa Hebrew Hindi Hungarian Icelandic Indonesian Irish Italian Japanese Kinyarwanda Korean Kurdish Latvian Lithuanian Macedonian Malay Malayalam Marathi Mongolian Nepali Norwegian Pashto Persian Polish Portuguese Punjabi Romanian Russian Serbian Sinhala Slovak Slovenian Somali Spanish Swahili Swedish Tagalog Tamil Telugu Thai Turkish Ukrainian Urdu Uzbek Vietnamese Welsh Yoruba Zulu".split(
    " "
  );
