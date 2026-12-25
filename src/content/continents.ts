import type { Continent } from "@/lib/countries";

/** Introductions on the list of countries. */
export const CONTINENT_GUIDES: Readonly<Record<Continent, string>> = {
  Africa:
    "More people here get their news from radio than from any other source, and a battery is enough to run a set. Most countries have a public broadcaster that speaks several languages, private FM stations in the larger cities, and community stations that serve one town or district. Listen for call-in shows, where the callers are part of the program, and for gospel, rumba, amapiano, Afrobeats and football.",
  Americas:
    "The United States alone has more than seventeen thousand licensed stations, and most of the continent grew up with commercial radio rather than public networks. That makes for loud jingles, famous voices and formats down to the last subgenre. Go south for football commentary that borders on opera, to the Caribbean for call-in shows and dancehall, and to the far north for programs in Inuktitut and Greenlandic.",
  Asia:
    "Asia has some of the world’s largest audiences and some of its strictest rules. Public radio in India speaks more than twenty languages and well over a hundred dialects, many Japanese stations can only be heard online inside Japan, and in several countries the state still decides what goes on air. In between there is film music, poetry, Quran recitation, city pop and late-night talk.",
  Europe:
    "Nearly every country here has a public broadcaster with several national networks: one for talk, one for culture, one for hits. Regional stations keep dialects and minority languages alive. The step from FM to digital radio is not a simple one. Norway switched off its national FM networks in 2017. Switzerland’s public stations left FM at the end of 2024, lost many listeners and came back in November 2026.",
  Oceania:
    "Small populations, long distances. In Kiribati one station serves 33 islands spread over 3.5 million square kilometers of ocean. Across the Pacific, radio warns of cyclones and tsunamis, brings the news from the capital and carries church services. Australia and New Zealand add strong public networks and stations run by Aboriginal and Māori broadcasters.",
};
