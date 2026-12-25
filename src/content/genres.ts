/** Hand-written guides for the genre pages, keyed by genre slug. */
export interface GenreGuide {
  /** Under the heading: what this page is about, in one or two sentences. */
  lead: string;
  sections: { title: string; text: string }[];
  /** Countries with a strong scene, and why. ISO codes. */
  places: { code: string; why: string }[];
  faq: { question: string; answer: string }[];
}

export const GENRES_UPDATED = "2026-12-24";

export const GENRE_GUIDES: Readonly<Record<string, GenreGuide>> = {
  news: {
    lead: "Rolling news, hourly bulletins and long interviews from broadcasters around the world, in the words of the people who are there.",
    sections: [
      {
        title: "What a news station sounds like",
        text: "There are two kinds. Rolling news stations repeat a short cycle of headlines, weather and traffic, so that you are up to date after twenty minutes. Speech stations, usually public ones, wrap bulletins around interviews, documentaries and drama. Most put their main news on the hour, and many mark it with a time signal. The BBC has used its six pips since February 1924.",
      },
      {
        title: "How radio became a news medium",
        text: "Early broadcasters were often forbidden to compete with newspapers and had to wait until evening to read agency reports. That changed in the crises of the late 1930s, when reporters began to speak live from Vienna, Prague and London. The first all-news stations appeared in the United States in the 1960s. France followed in 1987 with franceinfo, and the idea has been copied almost everywhere.",
      },
      {
        title: "Getting more out of it",
        text: "For a big story, listen to a station in the country concerned as well as to one from home. The order of the headlines tells you a lot. Remember who pays, too: public broadcasters are funded by license fees or taxes, state broadcasters speak for a government, and commercial stations sell advertising. Speech needs little bandwidth, so even a 48 kbps stream is clear enough for the news.",
      },
    ],
    places: [
      { code: "GB", why: "The BBC World Service has broadcast from London since 1932 and now speaks more than forty languages." },
      { code: "US", why: "Local NPR stations add their own reporters to the national morning and evening programs." },
      { code: "FR", why: "franceinfo repeats the headlines every few minutes, all day and all night." },
      { code: "CL", why: "Private stations such as Cooperativa and Bío-Bío do the work that public radio does elsewhere." },
      { code: "KE", why: "Bulletins in English and Swahili, with sharp studio debates before eight in the morning." },
    ],
    faq: [
      {
        question: "Can I hear news in English from countries where English isn’t spoken?",
        answer: "Often, yes. Many national broadcasters have an international service in English, and tourist regions have English-language commercial stations. Pick the country, then choose English in the language filter.",
      },
      {
        question: "Why does a news station sometimes play music instead?",
        answer: "Stations may not have the online rights for sport or for syndicated programs, so they send a loop of music to the stream while the FM signal carries the program. It normally returns after an hour or two.",
      },
    ],
  },
  talk: {
    lead: "Phone-ins, debates, storytelling and company for sleepless nights: radio where conversation is the program.",
    sections: [
      {
        title: "What counts as talk",
        text: "The format covers a lot of ground, from political argument and legal advice to football gossip, religion, relationships and comedy. What the good stations share is a host with stamina and listeners who can get on air. In much of Africa and the Caribbean the morning call-in program is where government is held to account, because a minister who does not answer the phone is discussed all day.",
      },
      {
        title: "From one-way to two-way",
        text: "For the first decades nobody but the presenter could be heard. In the 1940s a few American hosts held a telephone up to the microphone, and by 1960 a Los Angeles station was broadcasting talk from morning to night. Seven-second delay machines made live callers less of a risk. In 1987 the United States stopped requiring stations to balance opinions, which opened the way for the openly partisan talk shows that followed.",
      },
      {
        title: "Listening tips",
        text: "Talk radio follows the local clock more strictly than music radio. Breakfast, between six and nine, is the best time for politics, and after midnight things become personal and strange. The local time is shown on each country page. If you are learning a language, try phone-ins: people speak at normal speed, repeat themselves and get interrupted, just as in life.",
      },
    ],
    places: [
      { code: "IE", why: "National and county stations alike are built around conversation, and callers rarely need encouragement." },
      { code: "GH", why: "Newspaper reviews in Twi and English turn into debates that set the political day." },
      { code: "BB", why: "The call-in show is treated as an unofficial house of parliament." },
      { code: "US", why: "The home of the format, with stations for every political color, sport and faith." },
      { code: "AU", why: "Talkback hosts in Sydney and Melbourne are powerful enough to worry governments." },
    ],
    faq: [
      {
        question: "What bitrate do I need for talk radio?",
        answer: "Very little. Speech is clear at 32 to 64 kbps in AAC+, which uses 15 to 30 megabytes an hour. If you listen on mobile data, choose the lowest quality on offer.",
      },
      {
        question: "Can the player show captions for talk stations?",
        answer: "Yes, in browsers that support it. The captions button in the player asks for your permission first, because the browser may send the audio to its own speech service. Accuracy depends on the language and on how many people talk at once.",
      },
    ],
  },
  sports: {
    lead: "Commentary, phone-ins and arguments about referees, from football in Buenos Aires to cricket in Bridgetown.",
    sections: [
      {
        title: "Why sport works without pictures",
        text: "A good commentator gives you the score, the position of the ball and the mood of the ground in one breath, and your imagination supplies the rest. Styles differ a great deal. Latin American football is sung, with a goal call that lasts as long as the lungs do. Cricket is a slow conversation with cakes. Baseball leaves long pauses, and hockey and hurling leave none.",
      },
      {
        title: "A hundred years of commentary",
        text: "A station in Pittsburgh described a boxing match live in April 1921. When the BBC covered its first football match in January 1927, Arsenal against Sheffield United, Radio Times printed a plan of the pitch divided into squares, and a second voice called out the number of the square. Italy has been going around the football grounds minute by minute since 1960, and Germany does the same every Saturday afternoon.",
      },
      {
        title: "When the match is missing",
        text: "Broadcasting rights are sold country by country, and often not for the internet. If a station carries a match on FM but not online, the stream switches to music or a repeat for ninety minutes. National broadcasters and the clubs’ own stations are the most reliable choices. On days without a game, sports talk goes on regardless, usually about yesterday’s.",
      },
    ],
    places: [
      { code: "AR", why: "Football commentary as performance art, followed by hours of analysis." },
      { code: "ES", why: "Carousel programs jump between grounds all weekend, and the talk continues past midnight." },
      { code: "US", why: "Almost every big city has at least one all-sports station and a radio voice for each team." },
      { code: "IN", why: "Cricket in Hindi and English, with ball-by-ball commentary on public radio." },
      { code: "BR", why: "The birthplace of the never-ending goal call." },
    ],
    faq: [
      {
        question: "Why is radio commentary ahead of or behind the television picture?",
        answer: "Internet streams run through several buffers and usually arrive 20 to 60 seconds after the action. Television has a delay as well, so the two rarely match. FM and AM are the quickest.",
      },
      {
        question: "How do I find commentary on a particular team?",
        answer: "Look for stations from the team’s home city: open the country and type the city or club into the search box. Local stations often have the rights when national ones do not.",
      },
    ],
  },
  pop: {
    lead: "Hit stations from every continent. The big international songs are the same nearly everywhere, and what fills the space between them is not.",
    sections: [
      {
        title: "How a hit station works",
        text: "Pop stations play a short list of songs very often. The most popular current titles come round every two or three hours, supported by last year’s hits and a few safe classics. This is called rotation, and it is deliberate: most people listen for less than half an hour at a time. The interesting differences are in the local share of the list, and in presenters who know what the city talked about last night.",
      },
      {
        title: "Where the format came from",
        text: "Counting hits is as old as commercial radio. Your Hit Parade began in the United States in 1935, and Radio Luxembourg presented a Top Twenty to British listeners from 1948. In the early 1950s a station owner in Omaha, Todd Storz, noticed that café customers kept choosing the same few songs on the jukebox, and rebuilt his station around that. The Top 40 was born, and with it modern pop radio.",
      },
      {
        title: "Hearing something new",
        text: "Try a country whose language you do not speak. Turkish, Korean, Greek, Hindi and Brazilian pop each have a full system of stars, awards and one-hit wonders that rarely travels. Several countries require stations to play a share of local music, among them France, Canada, the Philippines and Ukraine, which makes their pop stations especially good places to discover it.",
      },
    ],
    places: [
      { code: "GB", why: "National networks and city stations compete for the same songs with very different presenters." },
      { code: "KR", why: "Radio shows with idols as hosts, many of them filmed as they happen." },
      { code: "SE", why: "Home of the songwriters behind a surprising share of American number ones." },
      { code: "TR", why: "A complete pop industry of its own, played end to end by dozens of stations." },
      { code: "PH", why: "Four local songs an hour by rule, and presenters who sing along." },
    ],
    faq: [
      {
        question: "How can I find out which song is playing?",
        answer: "If the station sends titles with its stream, the player shows the artist, the song and usually the cover. You can save the title with one tap or open a search for it on Spotify, YouTube or Shazam.",
      },
      {
        question: "Why do pop stations play the same songs so often?",
        answer: "Because audiences come and go. Someone who tunes in for twenty minutes should hear at least one song that they love. For more variety, look for tags such as “eclectic”, “alternative” or “college”.",
      },
    ],
  },
  rock: {
    lead: "Classic rock, metal, indie and alternative, from city stations with a morning crew to volunteers with very large record collections.",
    sections: [
      {
        title: "Finding your corner",
        text: "“Rock” on its own usually means classic rock: guitar bands from the late 1960s to the early 1990s, chosen for recognition. “Alternative” and “indie” lead to newer bands, “metal” and “punk” to specialists who rarely play a ballad. Many online stations do just one thing, such as stoner rock, progressive epics or eighties hair, and do it all day.",
      },
      {
        title: "Radio made it, twice",
        text: "In 1951 Alan Freed began to play rhythm and blues to a mixed young audience in Cleveland and helped to give the music its name. In 1967 Tom Donahue took over a failing FM station in San Francisco and let presenters play whole album sides, which gave rock its second life on FM. College stations did the same for the bands of the 1980s, and John Peel’s sessions at the BBC did it for four decades.",
      },
      {
        title: "Rock where you may not expect it",
        text: "Finland has more metal bands per person than any other country and plays them at breakfast. Argentina’s rock in Spanish is a literature of its own. Zambia had fuzz guitars in the 1970s, Cambodia surf bands in the 1960s, and Turkey a psychedelic scene that collectors now hunt for. Public youth stations in Australia, Portugal and Spain are reliable sources of new names.",
      },
    ],
    places: [
      { code: "US", why: "Classic rock in every town, and college stations at the lower end of the dial for the rest." },
      { code: "FI", why: "Metal as mainstream music, on commercial and public stations alike." },
      { code: "AR", why: "Rock nacional has filled stadiums since the 1980s and never left the radio." },
      { code: "AU", why: "Pub rock classics on one side, triple j’s unsigned bands on the other." },
      { code: "PL", why: "A demanding audience that has founded its own listener-funded stations." },
    ],
    faq: [
      {
        question: "What is the difference between classic rock and album rock?",
        answer: "Classic rock stations play the best-known songs of a period. Album rock, sometimes tagged AOR, digs deeper into the same records and allows long tracks. Today the second kind survives mostly online and on public radio.",
      },
      {
        question: "Does bitrate matter for rock?",
        answer: "Yes, more than for speech. Cymbals and distorted guitars are the first things to sound watery at low bitrates. Look for 128 kbps MP3 or 64 kbps AAC+ as a minimum, and 192 kbps or more if you listen on good speakers.",
      },
    ],
  },
  "hip-hop": {
    lead: "Rap and the beats behind it, from New York mix shows to stations in Dakar, Paris and Seoul that rhyme in their own languages.",
    sections: [
      {
        title: "What is on air",
        text: "City stations mix current rap with R&B and keep their mix shows, in which a DJ blends live without a break, for the evening and the weekend. Specialist streams narrow things down to boom bap, trap, drill, instrumental beats or a single decade. In many countries rap is simply what pop sounds like, so stations tagged “urban” or “youth” are worth a try as well.",
      },
      {
        title: "How hip hop got on the radio",
        text: "The music is usually dated to a party in the Bronx on 11 August 1973, but radio took years to notice. Mr. Magic’s late-night show in New York was the first with a regular place for it. KDAY in Los Angeles went further in the mid-1980s and made rap its main diet. In the 1990s, unsigned rappers named Nas and the Notorious B.I.G. were heard on a student station, on the Stretch Armstrong and Bobbito Show.",
      },
      {
        title: "Rap in other languages",
        text: "France is often called the second home of rap, helped by a law that obliges stations to play songs in French. Senegalese rappers worked so closely with voters that they helped to unseat a president in 2012. Tanzania’s bongo flava, South Africa’s motswako and Brazil’s funk each began with imported records and local slang. If you follow the rhythm, the words can wait.",
      },
    ],
    places: [
      { code: "US", why: "Where it started, with a different sound in New York, Atlanta, Houston and Los Angeles." },
      { code: "FR", why: "Skyrock bet on rap in French in the 1990s and has kept a young audience since." },
      { code: "SN", why: "Rap in Wolof is part of public debate, down to a television news in rhyme." },
      { code: "GB", why: "Pirate radio in tower blocks raised grime, and drill followed on YouTube and digital radio." },
      { code: "ZA", why: "Setswana, Zulu and English verses over beats that borrow from kwaito and amapiano." },
    ],
    faq: [
      {
        question: "Are the songs censored?",
        answer: "It depends on the country. American FM stations play clean versions during the day, while online-only streams normally play the album version. Stations sometimes say so with a tag such as “explicit” or “uncensored”.",
      },
      {
        question: "Where can I find instrumental hip hop?",
        answer: "Look for the tags “beats”, “instrumental” or “boom bap”, or open the Lo-Fi page, which covers the quieter side of the same family.",
      },
    ],
  },
  afrobeat: {
    lead: "Nigerian and Ghanaian pop that fills dance floors worldwide, the seventies Afrobeat it is named after, and the amapiano that travels with it.",
    sections: [
      {
        title: "Afrobeat or Afrobeats?",
        text: "One letter separates two kinds of music. Afrobeat is what Fela Kuti and the drummer Tony Allen developed in Lagos around 1970: big bands, horns, songs of twenty minutes, and lyrics that got their author arrested again and again. Afrobeats, with an s, is the electronic pop that came out of Nigeria and Ghana in the 2000s, sung in Pidgin, Yoruba, Twi and English. Stations use both words freely, so you will find both here.",
      },
      {
        title: "Made for radio, spread by DJs",
        text: "In Lagos and Accra, FM stations opened in the 1990s and needed something to play besides imports, just as home studios became affordable. London DJs from the same families put the songs on British radio and gave the wave its plural name around 2011. By then Wizkid, Burna Boy, Davido and Tiwa Savage were filling the biggest halls, and collaborations with American stars followed.",
      },
      {
        title: "What to listen for",
        text: "The kick drum does not land on every beat, as in house music, but leaves gaps for a rolling pattern of percussion that is related to West African bell rhythms. Tempo is moderate, around 100 to 115 beats per minute. Amapiano from South Africa, which many of these stations mix in, is slower to arrive and has a deep, knocking log drum in place of the bass line.",
      },
    ],
    places: [
      { code: "NG", why: "The center of the industry, with stations in English, Pidgin, Yoruba, Igbo and Hausa." },
      { code: "GH", why: "Highlife guitars and hiplife rhymes are still audible under the new productions." },
      { code: "GB", why: "London’s Nigerian and Ghanaian families made it a British sound as well." },
      { code: "ZA", why: "The source of amapiano, which now shares nearly every playlist." },
      { code: "KE", why: "Nairobi’s stations mix it with bongo flava, gengetone and dancehall." },
    ],
    faq: [
      {
        question: "Which stations play Fela Kuti rather than current hits?",
        answer: "Try stations tagged “funk”, “world” or “afro funk”, and community radio in general. Commercial stations in Lagos play him mostly in October, around the annual Felabration festival.",
      },
      {
        question: "Why do some Nigerian stations stop at certain hours?",
        answer: "Many smaller stations run on generators and shut down their studio, and sometimes the stream, overnight. If one is silent, look at the local time on its page and try again in the Nigerian morning.",
      },
    ],
  },
  lofi: {
    lead: "Slow beats, soft piano and a bit of tape hiss. Lo-fi stations are made to stay in the background while you read, work or fall asleep.",
    sections: [
      {
        title: "What makes it lo-fi",
        text: "The recipe is simple: a drum loop at 70 to 90 beats per minute, slightly off the grid, a jazz chord on an electric piano, a muffled bass, and noise that other producers would remove, such as vinyl crackle, rain or a creaking chair. There are few vocals and no surprises. That is the point, since anything that catches your attention would take it away from your work.",
      },
      {
        title: "Where it comes from",
        text: "The word is older than the beats. In 1986 a presenter at the New Jersey station WFMU used Lo-Fi as the title of a show for home recordings. The sound itself goes back to two producers, J Dilla in Detroit and Nujabes in Tokyo, who both died young and left behind warm, imperfect beats that others studied closely. From about 2015, round-the-clock streams with a cartoon student at her desk turned it into a habit for millions.",
      },
      {
        title: "Using it well",
        text: "Keep the volume low enough to forget it. For concentration, choose a station without announcements. The player’s sleep timer fades the sound out gently after the time you set, and the ambience mixer adds rain, café murmur or a fireplace under any station if the producers did not add enough of their own.",
      },
    ],
    places: [
      { code: "US", why: "Many of the long-running online streams are run from here." },
      { code: "FR", why: "Home of the best-known study-beats channel and of several labels." },
      { code: "JP", why: "Nujabes, anime soundtracks and city pop supplied half of the genre’s vocabulary." },
      { code: "DE", why: "Berlin and Cologne have beat scenes that treat the style as a craft." },
      { code: "GB", why: "Digital stations mix it with jazz and downtempo late at night." },
    ],
    faq: [
      {
        question: "Does lo-fi music help you concentrate?",
        answer: "It helps some people, mainly by covering up conversation and street noise. Studies of background music give mixed results. What seems to matter is that it has no lyrics, does not change much and is not loud.",
      },
      {
        question: "Is a low bitrate all right for lo-fi?",
        answer: "The music already sounds soft and worn, so 64 kbps AAC+ is fine for background listening. It uses about 30 megabytes an hour, which matters if it runs all day on mobile data.",
      },
    ],
  },
  chillout: {
    lead: "Downtempo, ambient, lounge and other music for the end of the day, mostly without news, chatter or sudden changes.",
    sections: [
      {
        title: "Several rooms in one house",
        text: "Chillout is more a purpose than a style. Ambient stations play slow textures with hardly any rhythm. Downtempo has beats, but they are in no hurry. Lounge stations go for bossa nova, soft house and cover versions, the sort of thing you hear in hotel lobbies. Smooth jazz and new age are the neighbors on either side. If one station is too bland for you, the next is probably too strange, so keep turning.",
      },
      {
        title: "From side room to sunset",
        text: "The word comes from clubs. In 1989 a London night gave its exhausted dancers a separate room with soft records and films on the wall, and the KLF released an album called Chill Out the following year. In Ibiza, José Padilla played to the setting sun at the Café del Mar, and his compilations sold in the millions. American listeners had been drifting to the program Hearts of Space since the 1970s.",
      },
      {
        title: "How to choose",
        text: "For sleep, pick ambient without drums and set the sleep timer. For cooking or guests, lounge or downtempo keeps things moving. Independent, listener-supported stations tend to have the most careful selection, because a person puts it together. Many have no advertising at all and ask for donations instead.",
      },
    ],
    places: [
      { code: "US", why: "Listener-funded internet stations in San Francisco have specialized in it since around 2000." },
      { code: "ES", why: "Ibiza invented the sunset set and still broadcasts it." },
      { code: "DE", why: "A long line from seventies electronic music to Berlin’s Sunday afternoons." },
      { code: "GR", why: "Athens and island stations play lounge through the summer nights." },
      { code: "CH", why: "Public digital channels without presenters, made for quiet listening." },
    ],
    faq: [
      {
        question: "Can I set the radio to stop when I fall asleep?",
        answer: "Yes. Open the sleep timer in the player, choose a time, and the volume fades out before the station stops. The same menu has an alarm that wakes you with a station of your choice, as long as the page stays open.",
      },
      {
        question: "Which stations have no presenters or advertising?",
        answer: "Look for tags such as “commercial-free”, “no ads” or “non-stop”. Public broadcasters’ digital music channels and listener-supported stations are good places to start.",
      },
    ],
  },
  jazz: {
    lead: "Swing, bebop, fusion and what young players in London, Oslo and Johannesburg are doing now, with presenters who usually know who is on drums.",
    sections: [
      {
        title: "Many musics, one tag",
        text: "Mainstream jazz stations play mostly acoustic music from the 1940s to the 1960s, with new recordings in the same spirit. Smooth jazz is a different thing altogether, closer to instrumental soul. Beyond these there are stations for swing, jazz manouche, Latin jazz and free improvisation. Public broadcasters are strong here, because they can afford to play a piece that lasts fifteen minutes and to send a microphone to the festival.",
      },
      {
        title: "Jazz and radio grew up together",
        text: "Radio carried the music out of the clubs. Broadcasts from the Cotton Club made Duke Ellington a national figure in the late 1920s, and live transmissions from hotel ballrooms fed the swing craze. From 1955 to 1996 Willis Conover presented an hour of jazz on the Voice of America in slow, clear English. He was almost unknown at home and a hero to listeners in Warsaw, Moscow and Havana.",
      },
      {
        title: "A way in",
        text: "Start in the evening, when presenters take their time. If a tune catches you, the player shows the title where the station sends it, and you can save it for later. New Orleans has a community station that plays nothing but the music of its own city and is a pleasure at any hour. On Sundays, look for concert recordings from Europe’s public stations.",
      },
    ],
    places: [
      { code: "US", why: "WWOZ in New Orleans, WBGO near New York and stations in Los Angeles and Seattle keep the flame." },
      { code: "FR", why: "Paris took jazz in after the First World War and never gave it back." },
      { code: "NO", why: "A cool, spacious sound of its own, and a public channel for it." },
      { code: "DK", why: "American masters settled in Copenhagen in the 1960s, and national radio still has a jazz channel." },
      { code: "ZA", why: "Marabi, exile and freedom songs gave South African jazz a voice like no other." },
    ],
    faq: [
      {
        question: "What is the difference between jazz and smooth jazz stations?",
        answer: "Jazz stations are built around improvisation. Smooth jazz stations play polished instrumentals and soul-flavored songs with short solos. If the tags say “smooth” or “lounge”, expect saxophones over a steady beat.",
      },
      {
        question: "Which stream quality suits jazz?",
        answer: "Brushes, double bass and room sound benefit from a good stream. Choose 128 kbps AAC or 192 kbps MP3 where you can. The quality of each station is printed on its card.",
      },
    ],
  },
  classical: {
    lead: "Orchestras, opera, chamber music and choirs, live from concert halls or chosen by presenters who can pronounce Dvořák.",
    sections: [
      {
        title: "Two ways of doing it",
        text: "Public stations play complete works, broadcast concerts and talk about what you are hearing. Commercial classical stations play single movements and film music, chosen to relax the listener. Both have their hour. There is also a third kind, the automatic channel without presenters, useful if you want the music and nothing else.",
      },
      {
        title: "Radio as patron",
        text: "Broadcasters needed music and paid for it. In the 1920s and 1930s they founded orchestras in Berlin, London, Stockholm, Tokyo and many other cities, and most of them still exist. New York’s Metropolitan Opera has been on the air on Saturday afternoons since Christmas Day 1931, when it began with Hansel and Gretel. The BBC has broadcast the Proms since 1927 and commissions new pieces every year.",
      },
      {
        title: "When to tune in",
        text: "European evening concerts start around seven or eight local time. In New York that is early afternoon, and in Tokyo the middle of the night. The Bayreuth, Salzburg and Lucerne festivals fill the summer, and the days around Christmas are the richest of the year, with oratorios, carols and the New Year’s Concert from Vienna on 1 January. Radio is still the best seat you can have for nothing.",
      },
    ],
    places: [
      { code: "DE", why: "Nearly every regional public broadcaster has a cultural channel and an orchestra." },
      { code: "GB", why: "BBC Radio 3 for depth, Classic FM for ease, and the Proms from July to September." },
      { code: "AT", why: "Ö1 broadcasts from the State Opera, the Musikverein and Salzburg." },
      { code: "NL", why: "A Sunday-morning concert from the Concertgebouw is a national habit." },
      { code: "US", why: "Public stations in New York, Boston and Minnesota combine local orchestras with the Met." },
    ],
    faq: [
      {
        question: "Why is classical radio sometimes so quiet?",
        answer: "Orchestral music has a wide range between soft and loud, and good stations do not compress it. Turn the volume up a little for a slow movement, and be ready for the finale. In a car, a commercial classical station is easier to hear.",
      },
      {
        question: "Which bitrate should I choose for classical music?",
        answer: "The highest you can get. Long, soft string notes show weaknesses that a rock song hides. Some European stations stream at 256 or 320 kbps, and a few offer lossless FLAC, which uses several hundred megabytes an hour.",
      },
    ],
  },
  electronic: {
    lead: "Techno, house, ambient, drum and bass and everything else that was made with machines, from public radio labs to volunteer stations in record shops.",
    sections: [
      {
        title: "A map in one paragraph",
        text: "House is warm and steady at around 120 beats per minute, techno harder and more abstract, trance builds and releases, and drum and bass runs at 170 with the bass at half speed. Ambient has no beat to count. Many stations here specialize in one of these. Others belong to the new generation of online radios, in which local DJs each get an hour a month and nobody asks for hits.",
      },
      {
        title: "Born in radio studios",
        text: "Electronic music is a child of public broadcasting. In Paris in 1948 the radio engineer Pierre Schaeffer broadcast pieces made from recordings of trains and saucepans. The station in Cologne opened a studio for electronic music in 1951, and the BBC’s Radiophonic Workshop, founded in 1958, gave Doctor Who its theme. In Detroit, a mysterious radio presenter called the Electrifying Mojo played Kraftwerk next to Prince and trained the ears of the first techno producers.",
      },
      {
        title: "Listening tips",
        text: "Weekends are for live club broadcasts, and weekday afternoons for gentler sets. BBC Radio 1’s Essential Mix has presented a two-hour DJ set every week since 1993. Song titles are often missing, because a DJ mix is one long file, so use the station’s own website to find the track list. And bass needs speakers or headphones that can play it.",
      },
    ],
    places: [
      { code: "DE", why: "From Cologne’s studio and Kraftwerk to a hundred clubs in Berlin." },
      { code: "GB", why: "Pirate stations made jungle and garage, and London’s online radios carry on." },
      { code: "NL", why: "Gabber, trance and a festival industry that exports DJs by the dozen." },
      { code: "FR", why: "French touch, and the institute where recorded sound first became music." },
      { code: "GE", why: "Tbilisi’s scene is small, serious and politically awake." },
    ],
    faq: [
      {
        question: "What is the difference between the Electronic and Dance pages?",
        answer: "Dance stations play vocal club hits and remixes with mainstream appeal. The Electronic page covers specialist and experimental stations, including ones you would not dance to.",
      },
      {
        question: "Why does the player often show no song title for these stations?",
        answer: "During a live DJ mix there is no separate title for each record. The station may send the name of the show instead, or nothing at all, and then the player says that the station is on air.",
      },
    ],
  },
  dance: {
    lead: "Club hits, remixes and mix shows at 120 beats per minute and above, for running, cleaning the kitchen and Friday at six.",
    sections: [
      {
        title: "What dance stations play",
        text: "Dance radio sits between pop and the club. Songs have verses and choruses, but they come in versions with a longer beat, so that one runs into the next. During the day you hear current vocal house, EDM and nineties Eurodance, and in the evening guest DJs take over with continuous mixes. In southern Europe and Latin America, the same stations swing between house and reggaeton.",
      },
      {
        title: "Disco sucks, disco wins",
        text: "In the summer of 1978 a struggling station in New York switched to disco, and within months it had overtaken the most powerful Top 40 station in the country. The backlash came quickly, but the idea stayed. From 1981, a team of DJs called the Hot Mix 5 played seamless sets on Chicago radio, and young listeners who taped them went on to make the first house records. European stations turned the result into the sound of the nineties.",
      },
      {
        title: "Good moments to listen",
        text: "Friday and Saturday between eight and midnight, station time, are when the best mix shows run. With listeners spread around the globe, that gives you most of a weekend: begin with Sydney over breakfast in Europe, go through Ibiza and Milan, and end in Miami. The playing station’s local time is shown in the player.",
      },
    ],
    places: [
      { code: "IT", why: "Italo disco, piano house and coastal stations that treat summer as a genre." },
      { code: "ES", why: "Ibiza’s clubs broadcast directly from the decks in season." },
      { code: "FR", why: "National dance networks with a long tradition of evening mixes." },
      { code: "US", why: "Miami, New York and Chicago, where it all began." },
      { code: "RO", why: "Bucharest has produced a run of club singers with hits across Europe." },
    ],
    faq: [
      {
        question: "Which stations are good for running?",
        answer: "Look for house and EDM stations, which stay close to 120 to 130 beats per minute, or trance at about 135 to 140. Stations with few announcements keep the pace steadier.",
      },
      {
        question: "How much data does an hour of dance music use?",
        answer: "At 128 kbps, about 58 megabytes. At 320 kbps it is roughly 144. The bitrate is shown on each station’s card.",
      },
    ],
  },
  reggae: {
    lead: "Roots, dub, lovers rock, ska and dancehall from Jamaica, and from the many places that have adopted the off-beat as their own.",
    sections: [
      {
        title: "The family tree",
        text: "Ska came first, around 1960, fast and full of horns. In the hot summer of 1966 it slowed down into rocksteady, and two years later into reggae, with the guitar on the off-beat and the bass in front. Dub took the songs apart at the mixing desk. Lovers rock made them tender in London. Dancehall, from the 1980s, replaced the band with a drum machine and gave the microphone to the deejay, who in Jamaica is the one who talks.",
      },
      {
        title: "A music that radio resisted",
        text: "Jamaican stations preferred American and British records well into the 1970s. People heard local music from sound systems in the street, and its first big radio champion, Mikey Dread, had to argue with his own station for the right to play it at night. In 1990 IRIE FM became the first station with reggae all day, and it quickly led the ratings. UNESCO added reggae to its list of cultural heritage in 2018.",
      },
      {
        title: "One drop, many countries",
        text: "Bob Marley sang at Zimbabwe’s independence celebrations in April 1980, and the music took root all over Africa, with Alpha Blondy and Lucky Dube as its stars. Poland, Brazil, New Zealand, Hawaii and the Virgin Islands have scenes with characters of their own. Listen for the language: reggae in Māori, Portuguese or Polish keeps the pulse and changes everything else.",
      },
    ],
    places: [
      { code: "JM", why: "Dancehall by day, roots on Sunday, and oldies that everybody knows by heart." },
      { code: "GB", why: "Lovers rock, dub sound systems and presenters who have been at it for forty years." },
      { code: "CI", why: "Abidjan calls itself the third capital of reggae, after Kingston and London." },
      { code: "VI", why: "Saint Croix has a deep, meditative roots style of its own." },
      { code: "NZ", why: "Dub and reggae are close to a national sound, often sung in Māori." },
    ],
    faq: [
      {
        question: "What do “riddim” and “version” mean?",
        answer: "A riddim is an instrumental track that many singers use for their own songs, so you may hear the same music five times in a row with five different tunes. A version is the instrumental, traditionally pressed on the B-side.",
      },
      {
        question: "Which stations play roots rather than dancehall?",
        answer: "Look for the tags “roots”, “dub” or “conscious”. On Jamaican stations, Sundays and late evenings are the time for older and slower music.",
      },
    ],
  },
  latin: {
    lead: "Salsa, bachata, merengue, cumbia, reggaeton and ballads from Latin America, Spain and the cities where their listeners have settled.",
    sections: [
      {
        title: "One word, twenty countries",
        text: "Nobody in Bogotá goes looking for Latin music. The word was made up elsewhere for a whole continent of styles. Tropical stations play salsa, merengue, bachata and cumbia for dancing. “Urbano” is reggaeton and Latin trap. “Romántica” means ballads, and “regional mexicana” is a universe of accordions, tubas and heartbreak. The quickest way to find your favorite is to open the country it comes from.",
      },
      {
        title: "Built by radio",
        text: "From 1930 the station XEW in Mexico City could be heard across Central America and the Caribbean, and it made boleros and rancheras the common property of a continent. Live orchestras in Havana’s studios did the same for son and mambo. Salsa took its name and its modern form among Puerto Ricans and Cubans in New York, whose stations still lead that city’s ratings from time to time.",
      },
      {
        title: "Learning to hear it",
        text: "Find the clave, a pattern of five strokes over two bars that everything else in Cuban-derived music fits around, even when nobody plays it. Bachata has a guitar that seems to cry and a bump on the fourth beat. Reggaeton runs on a rhythm that came from Jamaica by way of Panama. With cumbia, listen to the scraper. After that your feet will know which station you are on.",
      },
    ],
    places: [
      { code: "PR", why: "Salsa’s second home and the workshop of reggaeton." },
      { code: "CO", why: "Cali for salsa, the coast for cumbia and vallenato, Medellín for the charts." },
      { code: "DO", why: "Merengue and bachata at the source, and dembow for the young." },
      { code: "MX", why: "Ballads, cumbia and regional styles on nearly two thousand stations." },
      { code: "CU", why: "Son, bolero and timba on state stations without advertising." },
    ],
    faq: [
      {
        question: "Which countries play the most salsa?",
        answer: "Colombia, Puerto Rico, Venezuela, Panama and Cuba, along with stations in New York and Miami. Search for the tag “salsa” to see them side by side.",
      },
      {
        question: "Is Brazilian music included?",
        answer: "Sometimes, but Brazil sings in Portuguese and has its own genres, from samba and forró to sertanejo. You will find far more by opening the Brazil page.",
      },
    ],
  },
  country: {
    lead: "Nashville hits, honky-tonk, bluegrass and Americana, together with the country stations that Australia, Canada and a good part of Africa run for themselves.",
    sections: [
      {
        title: "Choosing a trail",
        text: "New country is what tops the American charts, with loud guitars and songs about small towns. Classic country goes back to Hank Williams, Patsy Cline, Merle Haggard and Dolly Parton. Bluegrass is acoustic, fast and high-voiced, and Americana is where songwriters go who do not fit anywhere else. Stations rarely mix all four, so look at the tags before you settle in.",
      },
      {
        title: "The barn dance on the air",
        text: "Country is one of the few kinds of music that radio practically created. In the 1920s stations in Atlanta, Fort Worth, Chicago and Nashville invited fiddlers and string bands from the surrounding hills, and the letters poured in. The Nashville show became the Grand Ole Opry, on air every week since November 1925. In the late 1930s, the Carter Family were heard across the continent from a giant transmitter just over the Mexican border.",
      },
      {
        title: "Far from Tennessee",
        text: "Truckers and farmers made it popular in Australia, where Tamworth holds a big festival every January. In Kenya, Nigeria, Zimbabwe and Jamaica, country records arrived with missionaries, soldiers and radio programs, and stayed. Jim Reeves and Kenny Rogers are played there on Sunday mornings to this day. Seafaring families brought it to the Cayman Islands, and Saint Lucians dance to it in couples.",
      },
    ],
    places: [
      { code: "US", why: "More stations carry this format than almost any other, and Nashville’s WSM still has the Opry." },
      { code: "CA", why: "A strong scene in the western provinces, supported by local content rules." },
      { code: "AU", why: "Bush ballads, road songs and the summer festival in Tamworth." },
      { code: "KE", why: "Sunday country shows have a faithful following, hats included." },
      { code: "IE", why: "“Country and Irish” fills dance halls and local stations in the northwest." },
    ],
    faq: [
      {
        question: "Can I listen to the Grand Ole Opry live?",
        answer: "Yes. WSM in Nashville broadcasts the show on the evenings when it is performed, always on Saturday. Nashville is six hours behind London for most of the year, so in Europe it is a late night.",
      },
      {
        question: "Is this the page for stations of a particular country?",
        answer: "No, this one is about country music. To browse stations by nation, open the list of countries.",
      },
    ],
  },
  oldies: {
    lead: "The hits of the fifties to the nineties, played by stations that know exactly which summer each song brings back.",
    sections: [
      {
        title: "Whose old days?",
        text: "“Oldies” is a moving target. It used to mean doo-wop and early rock and roll, and it now often begins with the seventies. Stations tagged “60s”, “70s”, “80s” or “90s” keep to one decade, “gold” and “classic hits” cover several, and “nostalgia” or “evergreen” reach back to dance bands and crooners. Every country has its own. The oldies of Greece, Brazil or Japan are a history lesson that no streaming service will offer you.",
      },
      {
        title: "How yesterday became a format",
        text: "Los Angeles presenter Art Laboe noticed in the 1950s that teenagers kept asking for songs that were only a few years old, and released an album of them under the title Oldies but Goodies. In 1972 New York’s WCBS-FM made old hits its entire program. When it dropped them in 2005, protests did not stop until the format returned two years later. France’s Nostalgie, founded in 1983, has carried the idea to a dozen countries.",
      },
      {
        title: "Small pleasures",
        text: "Listen for the jingles, since many stations sing their names in close harmony, just as they did in 1965. Weekend countdowns replay the chart of the same week in an earlier year. Some presenters have been doing this since the songs were new and have met the singers. And if you wonder what a tune was called, the player shows the title when the station sends it.",
      },
    ],
    places: [
      { code: "US", why: "Classic hits stations in every market, and small-town AM for the really old records." },
      { code: "FR", why: "Nostalgie plays chanson from Aznavour to Goldman between American classics." },
      { code: "NL", why: "The offshore stations of the sixties live on, and December brings the Top 2000." },
      { code: "DE", why: "Public regional stations play Schlager and golden oldies to very loyal audiences." },
      { code: "GB", why: "Decade by decade on digital radio, and Radio Caroline from its ship." },
    ],
    faq: [
      {
        question: "Which stations play fifties and sixties music?",
        answer: "Search for the tags “50s”, “60s”, “doo wop” or “rock and roll”. Mainstream oldies stations have moved on to the seventies and eighties, so specialists online are the better choice.",
      },
      {
        question: "Can I keep a list of the songs I hear?",
        answer: "Yes. Tap the bookmark next to the song title in the player, and it goes to your saved songs with a link to look it up. The list stays in your browser and needs no account.",
      },
    ],
  },
};

export function genreGuide(slug: string): GenreGuide {
  const guide = GENRE_GUIDES[slug];
  if (!guide) throw new Error(`No guide written for genre ${slug}`);
  return guide;
}
