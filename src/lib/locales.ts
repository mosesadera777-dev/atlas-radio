import type { Station } from "@/types/station";

export interface Locale {
  code: string; // BCP-47, as speech recognition expects
  label: string;
}

export const LOCALES: Locale[] = [
  { code: "en-US", label: "English (US)" },
  { code: "en-GB", label: "English (UK)" },
  { code: "en-AU", label: "English (Australia)" },
  { code: "en-IN", label: "English (India)" },
  { code: "en-KE", label: "English (Kenya)" },
  { code: "en-NG", label: "English (Nigeria)" },
  { code: "en-ZA", label: "English (South Africa)" },
  { code: "sw-KE", label: "Swahili (Kenya)" },
  { code: "sw-TZ", label: "Swahili (Tanzania)" },
  { code: "af-ZA", label: "Afrikaans" },
  { code: "zu-ZA", label: "Zulu" },
  { code: "am-ET", label: "Amharic" },
  { code: "es-ES", label: "Spanish (Spain)" },
  { code: "es-MX", label: "Spanish (Mexico)" },
  { code: "es-AR", label: "Spanish (Argentina)" },
  { code: "es-CO", label: "Spanish (Colombia)" },
  { code: "fr-FR", label: "French (France)" },
  { code: "fr-CA", label: "French (Canada)" },
  { code: "de-DE", label: "German (Germany)" },
  { code: "de-AT", label: "German (Austria)" },
  { code: "de-CH", label: "German (Switzerland)" },
  { code: "it-IT", label: "Italian" },
  { code: "pt-BR", label: "Portuguese (Brazil)" },
  { code: "pt-PT", label: "Portuguese (Portugal)" },
  { code: "nl-NL", label: "Dutch" },
  { code: "pl-PL", label: "Polish" },
  { code: "cs-CZ", label: "Czech" },
  { code: "sk-SK", label: "Slovak" },
  { code: "hu-HU", label: "Hungarian" },
  { code: "ro-RO", label: "Romanian" },
  { code: "bg-BG", label: "Bulgarian" },
  { code: "el-GR", label: "Greek" },
  { code: "tr-TR", label: "Turkish" },
  { code: "ru-RU", label: "Russian" },
  { code: "uk-UA", label: "Ukrainian" },
  { code: "ar-EG", label: "Arabic (Egypt)" },
  { code: "ar-SA", label: "Arabic (Saudi Arabia)" },
  { code: "he-IL", label: "Hebrew" },
  { code: "fa-IR", label: "Persian" },
  { code: "hi-IN", label: "Hindi" },
  { code: "bn-BD", label: "Bengali" },
  { code: "ur-PK", label: "Urdu" },
  { code: "id-ID", label: "Indonesian" },
  { code: "ms-MY", label: "Malay" },
  { code: "th-TH", label: "Thai" },
  { code: "vi-VN", label: "Vietnamese" },
  { code: "zh-CN", label: "Chinese (Mandarin)" },
  { code: "zh-TW", label: "Chinese (Taiwan)" },
  { code: "ja-JP", label: "Japanese" },
  { code: "ko-KR", label: "Korean" },
];

// Radio Browser stores the language as a lower-case English name.
const NAME_TO_ISO: Record<string, string> = {
  english: "en",
  swahili: "sw",
  kiswahili: "sw",
  afrikaans: "af",
  zulu: "zu",
  amharic: "am",
  spanish: "es",
  french: "fr",
  german: "de",
  italian: "it",
  portuguese: "pt",
  dutch: "nl",
  polish: "pl",
  czech: "cs",
  slovak: "sk",
  hungarian: "hu",
  romanian: "ro",
  bulgarian: "bg",
  greek: "el",
  turkish: "tr",
  russian: "ru",
  ukrainian: "uk",
  arabic: "ar",
  hebrew: "he",
  persian: "fa",
  farsi: "fa",
  hindi: "hi",
  bengali: "bn",
  urdu: "ur",
  indonesian: "id",
  malay: "ms",
  thai: "th",
  vietnamese: "vi",
  chinese: "zh",
  mandarin: "zh",
  japanese: "ja",
  korean: "ko",
};

/** Best recognition locale for a station's language field, or null if unknown. */
export function guessLocale(languageField: string, countryCode: string): string | null {
  const region = countryCode.toUpperCase();
  for (const raw of (languageField || "").split(/[,;/]/)) {
    const name = raw.trim().toLowerCase();
    const iso = NAME_TO_ISO[name] ?? (/^[a-z]{2}$/.test(name) ? name : undefined);
    if (!iso) continue;
    const matches = LOCALES.filter((l) => l.code.toLowerCase().startsWith(iso + "-"));
    if (matches.length === 0) continue;
    return (matches.find((l) => l.code.endsWith("-" + region)) ?? matches[0]).code;
  }
  return null;
}

/** The locale to listen in: the user's choice, or a guess from the station. */
export function resolveLocale(choice: string, station: Station | null): string {
  if (choice !== "auto") return choice;
  if (station) {
    const guess = guessLocale(station.language, station.countrycode);
    if (guess) return guess;
  }
  return "en-US";
}

export function localeLabel(code: string): string {
  return LOCALES.find((l) => l.code === code)?.label ?? code;
}
