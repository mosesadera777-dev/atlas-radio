import type { Continent } from "@/lib/countries";

/** Introductions on the list of countries. */
export const CONTINENT_GUIDES: Readonly<Record<Continent, string>> = {
  Africa:
    "Radio reaches further here than any other medium, because a battery or a small solar panel is enough to run it. Most countries have a public broadcaster in several languages, busy private FM stations in the capital, and community stations kept going by volunteers. Mornings belong to politics, and callers are part of the program. The rest of the day is gospel, rumba, amapiano, Afrobeats and football.",
  Americas:
    "The United States alone has more than fifteen thousand licensed stations, and most of the continent grew up with commercial radio rather than public networks. That makes for loud jingles, famous voices and formats down to the last subgenre. Go south for football commentary that borders on opera, to the Caribbean for call-in shows and dancehall, and to the far north for programs in Inuktitut and Greenlandic.",
  Asia:
    "Asia has the world’s largest audiences and some of its strictest rules. Public radio in India speaks well over a hundred languages and dialects, Japanese stations are often limited to listeners at home, and in several countries the state still decides what goes on air. In between there is film music, poetry, Quran recitation, city pop and late-night advice for the lovesick.",
  Europe:
    "Public broadcasting was largely invented here, and nearly every country still runs several national networks: one for talk, one for culture, one for hits. Regional stations keep dialects and minority languages alive. The technology is changing fast. Norway switched its national networks from FM to digital in 2017, and Switzerland’s public broadcaster followed at the end of 2024.",
  Oceania:
    "Small populations, long distances. A single AM transmitter may serve islands scattered over an area the size of India, and radio does jobs that nothing else can: shipping news, cyclone warnings, church services and funeral notices. Australia and New Zealand add strong public networks and stations run by Aboriginal and Māori broadcasters.",
};
