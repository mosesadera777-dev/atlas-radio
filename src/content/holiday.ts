export const HOLIDAY_UPDATED = "2026-12-25";

export interface HolidayPick {
  id: string; // Radio Browser UUID
  code: string; // ISO country code
  name: string;
  why: string;
}

/** Stations with holiday music, from as many countries as possible. One line each on why. */
export const HOLIDAY_PICKS: HolidayPick[] = [
  {
    id: "c1b571b9-5aee-4ff1-952b-c3159338075a",
    code: "IE",
    name: "Christmas FM",
    why: "Volunteers have put it on the air every Christmas since 2008, and what it earns goes to charity.",
  },
  {
    id: "a16a7f83-054c-43b0-82e9-d82c0511f275",
    code: "FI",
    name: "Jouluradio",
    why: "On the air since 2003 and owned by Finland’s Lutheran parishes. Hymns sit next to Christmas pop.",
  },
  {
    id: "763f9b88-5999-46cc-9c9b-4a9cc0046b36",
    code: "PH",
    name: "OPM Christmas",
    why: "Only Filipino Christmas songs. OPM stands for Original Pilipino Music, and the season starts in September.",
  },
  {
    id: "545c4495-a370-4ed9-8735-03e56b854ae2",
    code: "US",
    name: "SomaFM Department Store Christmas",
    why: "What the ceiling speakers played between perfume and hats: holiday elevator music of the 1950s to the 1970s.",
  },
  {
    id: "ac033a3a-aa45-4745-add2-7469e453c2ee",
    code: "VE",
    name: "Gaitas Zulianas",
    why: "Gaitas are December in Venezuela: fast, sharp-tongued songs from Maracaibo with cuatro, furro and maracas.",
  },
  {
    id: "07007112-e9c8-4107-8723-70696ace6f1d",
    code: "AU",
    name: "Christmas Hope",
    why: "Carols for high summer. Hope 103.2, a Christian station in Sydney, brings the channel back every November.",
  },
  {
    id: "02c969ee-cf60-457f-a472-a398ee6f73cf",
    code: "DE",
    name: "Bayerische Weihnacht",
    why: "The traditional music that Bavarian families put on while the tree is lit. A channel of Antenne Bayern.",
  },
  {
    id: "d1569522-39f9-4e73-8133-1a6a51f95665",
    code: "RO",
    name: "RadioPlay Colinde",
    why: "Colinde are the songs that Romanian carolers sing from door to door. This channel plays nothing else.",
  },
  {
    id: "7ea8bc67-c0b9-4cc6-b1bd-f3e1770fad74",
    code: "JP",
    name: "J-Pop Christmas",
    why: "In Japan Christmas Eve belongs to couples, strawberry cake and fried chicken. This is its pop music.",
  },
  {
    id: "757e18f6-6592-4e99-b616-2ef71f6195c0",
    code: "NL",
    name: "Sky Radio Christmas",
    why: "The sound of December in the Netherlands, where Sky Radio renames itself The Christmas Station.",
  },
  {
    id: "a435331f-39e2-4613-afe2-4a0d05cd37bb",
    code: "FR",
    name: "Radio Neptune Classique de Noël",
    why: "A community station in Brest that plays classical by day and jazz by night. This is its classical Christmas.",
  },
  {
    id: "b4c061d0-fbcc-4734-94ba-0e5b5bba7df8",
    code: "GB",
    name: "Classic FM Christmas",
    why: "Carols, cathedral choirs and orchestras around the clock, from the British classical station.",
  },
  {
    id: "6d811320-a8f9-452d-9844-9305f93b7db9",
    code: "UA",
    name: "Radio Jazz Christmas",
    why: "The old standards as jazz, sent from Kyiv in very good quality. For late evenings.",
  },
  {
    id: "707ef27d-82f5-43ee-ab22-389e8a5d7bdf",
    code: "PL",
    name: "Radio ZET na Święta",
    why: "The holiday channel of one of Poland’s big private networks. Listen for kolędy, the Polish carols.",
  },
  {
    id: "b3fb8f62-8364-4b02-9a37-ab38348bcbef",
    code: "LB",
    name: "Fresh Xmas Lebanon",
    why: "Christmas in Arabic, French and English, as it is in Beirut.",
  },
  {
    id: "d181c551-b869-4cf8-b50c-682c34dc0272",
    code: "DK",
    name: "Julekanalen",
    why: "On Christmas Eve Danes join hands and dance around the tree, singing. Here are the songs to practice.",
  },
  {
    id: "4a84dbc3-3203-4ef4-b5b6-4babd9ce4ae8",
    code: "CZ",
    name: "Rádio Koleda",
    why: "A Czech channel for carols and named after them: koleda is the word for a carol.",
  },
  {
    id: "6675d9a2-382f-46c3-a894-ada62e688ddc",
    code: "US",
    name: "Christmas Vinyl HD",
    why: "Vintage Christmas records and easy listening, played from vinyl.",
  },
  {
    id: "6d3db8de-e677-46e2-9ffd-6b092524953a",
    code: "RU",
    name: "Novogodnee Radio",
    why: "“New Year radio”. In Russia the tree and the presents belong to 31 December, and Christmas follows on 7 January.",
  },
  {
    id: "84dc8663-f2d8-4b64-bed4-ccebe8dfd1d9",
    code: "HR",
    name: "HR Božić",
    why: "Božić means Christmas. This is the seasonal channel of Croatian public radio.",
  },
  {
    id: "69084a62-d6db-4ca7-bcfd-65773e56a366",
    code: "EE",
    name: "Retro FM Jõulud",
    why: "Jõulud, Estonian for Christmas, has the same root as Yule. Expect the holiday hits of earlier decades.",
  },
  {
    id: "39cabfcd-4a82-4b69-ad2f-92d402818975",
    code: "BG",
    name: "Koledno Radio",
    why: "Bulgarians call Christmas Koleda, a name older than the church there. An online channel for the season.",
  },
  {
    id: "132c6691-a7a7-409e-aef2-f9bf7a183599",
    code: "DE",
    name: "Radio BOB! Christmas Rock",
    why: "For people who like their sleigh bells with electric guitars.",
  },
  {
    id: "5749c773-f600-4441-b6dc-ac12c5dbfad2",
    code: "US",
    name: "SomaFM Xmas in Frisko",
    why: "A strange and funny mix from San Francisco for anyone who is tired of carols. Not for the easily offended.",
  },
];

export interface Tradition {
  /** As printed: "24 December", or a longer period. */
  when: string;
  title: string;
  code: string; // ISO country code
  text: string;
}

/** Moments between November and January that are worth setting an alarm for, in calendar order. */
export const TRADITIONS: Tradition[] = [
  {
    when: "From 1 September",
    title: "The longest Christmas in the world",
    code: "PH",
    text: "In the Philippines the season starts with the first month that ends in “-ber”. Stations play Jose Mari Chan’s “Christmas in Our Hearts” on 1 September, half as a joke and half in earnest, and do not stop until Epiphany.",
  },
  {
    when: "From November",
    title: "Parang and paranda",
    code: "TT",
    text: "Trinidad’s Christmas music is sung in Spanish, with cuatro and maracas, a legacy of Venezuelan farm workers. Soca parang adds jokes about ham and rum. Local stations switch over weeks before Christmas.",
  },
  {
    when: "16 to 24 December",
    title: "Nine mornings before dawn",
    code: "VC",
    text: "On Saint Vincent people get up at four for nine days in a row to sing, dance and swim before work. Radio carries the street concerts from Kingstown while it is still dark.",
  },
  {
    when: "22 December",
    title: "Lottery numbers, sung by children",
    code: "ES",
    text: "Pupils of the San Ildefonso school in Madrid sing every winning number of the Christmas lottery. Spanish stations carry the draw live all morning, and everybody recognizes the tune.",
  },
  {
    when: "23 December",
    title: "A nation’s greetings, read aloud",
    code: "IS",
    text: "Icelandic national radio spends hours reading out Christmas wishes that listeners have sent in for relatives and friends. At six the next evening it broadcasts the bells of Reykjavík’s cathedral, and Christmas begins.",
  },
  {
    when: "24 December, noon",
    title: "The Declaration of Christmas Peace",
    code: "FI",
    text: "From a balcony in Turku a city official reads a declaration that wishes everyone a peaceful holiday and warns them to behave. The custom goes back to the Middle Ages, and Finnish radio has carried it since 1935.",
  },
  {
    when: "24 December, 3 pm",
    title: "Carols from King’s",
    code: "GB",
    text: "One boy chorister sings the first verse of “Once in Royal David’s City” alone, and is told only moments before that it will be him. The BBC first broadcast the service from Cambridge in 1928.",
  },
  {
    when: "25 December",
    title: "The royal message",
    code: "GB",
    text: "George V spoke to the Empire by radio on Christmas Day 1932, in words written by Rudyard Kipling. His successors have kept the custom with few gaps, and radio still carries the speech.",
  },
  {
    when: "25 to 31 December",
    title: "Two thousand songs in a week",
    code: "NL",
    text: "Dutch listeners vote for the Top 2000, and NPO Radio 2 plays the whole list day and night until the last minutes of the year. It has done so since 1999, and “Bohemian Rhapsody” usually wins.",
  },
  {
    when: "26 December and 1 January",
    title: "Junkanoo",
    code: "BS",
    text: "Goatskin drums, cowbells and brass rush down Bay Street in Nassau in the small hours. Bahamian stations bring the parade, the judges’ scores and days of argument about them.",
  },
  {
    when: "31 December",
    title: "Red against white",
    code: "JP",
    text: "NHK’s song contest between a red team and a white team began on radio in January 1951. It is still on air every New Year’s Eve, and it ends just before temple bells ring in the year.",
  },
  {
    when: "31 December, midnight",
    title: "A bell and a waltz",
    code: "AT",
    text: "At midnight Austrian radio broadcasts the Pummerin, the great bell of St. Stephen’s in Vienna, followed by the Blue Danube. People dance to it in the street. The New Year’s Concert follows in the morning.",
  },
  {
    when: "Until mid-January",
    title: "Parrandas that will not end",
    code: "PR",
    text: "Puerto Ricans go from house to house at night with guitars and güiros, waking up friends who must then join in. Epiphany on 6 January is the high point, and the radio keeps up the aguinaldos for days after that.",
  },
];

export interface MidnightPlace {
  code: string;
  /** Only where the capital is not the right place to wait for midnight. */
  city?: string;
  timeZone?: string;
}

/** One place for every hour of the longest night, from UTC+14 to UTC−10. */
export const MIDNIGHT_ROUTE: MidnightPlace[] = [
  { code: "KI", city: "Kiritimati", timeZone: "Pacific/Kiritimati" },
  { code: "NZ" },
  { code: "FJ" },
  { code: "AU" },
  { code: "PG" },
  { code: "JP" },
  { code: "PH" },
  { code: "VN" },
  { code: "BD" },
  { code: "PK" },
  { code: "AE" },
  { code: "KE" },
  { code: "ZA" },
  { code: "NG" },
  { code: "GB" },
  { code: "CV" },
  { code: "GL" },
  { code: "BR" },
  { code: "PR" },
  { code: "US" },
  { code: "MX" },
  { code: "US", city: "Denver", timeZone: "America/Denver" },
  { code: "US", city: "Los Angeles", timeZone: "America/Los_Angeles" },
  { code: "US", city: "Anchorage", timeZone: "America/Anchorage" },
  { code: "PF" },
];
