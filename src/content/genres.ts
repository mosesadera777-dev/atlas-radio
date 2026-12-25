/** The guides for the genre pages, keyed by genre slug. */
export interface GenreGuide {
  /** Under the heading: what this page is about, in one or two sentences. */
  lead: string;
  sections: { title: string; text: string }[];
  /** Countries with a strong scene, and why. ISO codes. */
  places: { code: string; why: string }[];
  faq: { question: string; answer: string }[];
}

export const GENRES_UPDATED = "2026-12-25";

export const GENRE_GUIDES: Readonly<Record<string, GenreGuide>> = {
  news: {
    lead: "Rolling news, hourly bulletins and long interviews from broadcasters around the world, in the words of the people who are there.",
    sections: [
      {
        title: "What a news station sounds like",
        text: "There are two kinds. Rolling news stations repeat a short cycle of headlines, weather and traffic, often every fifteen or twenty minutes, so that you are soon up to date. Speech stations, usually public ones, wrap bulletins around interviews, documentaries and drama. Most put their main news on the hour, and many mark it with a time signal. The BBC has used its six pips since February 1924.",
      },
      {
        title: "How radio became a news medium",
        text: "Newspapers saw a rival coming. In Britain, publishers persuaded the government to keep the BBC’s first bulletins off the air until seven in the evening and to make it use copy from the news agencies. What radio could do became clear in March 1938, when German troops had marched into Austria and the American network CBS joined reporters in London, Paris and Vienna in one live program. The first all-news stations opened in the United States in the 1960s. France Info followed in June 1987, the first in Europe to broadcast news around the clock.",
      },
      {
        title: "Getting more out of it",
        text: "For a big story, listen to a station in the country concerned as well as to one from home. The order of the headlines tells you a lot. Remember who pays, too: public broadcasters live on license fees, taxes or donations, state broadcasters speak for a government, and commercial stations sell advertising. Speech needs little bandwidth, so even a 48 kbps stream is clear enough for the news.",
      },
    ],
    places: [
      { code: "GB", why: "The BBC World Service has broadcast from London since 1932 and now speaks more than forty languages." },
      { code: "US", why: "Most public stations carry NPR’s two big news programs, Morning Edition and All Things Considered, and add local news of their own." },
      { code: "FR", why: "franceinfo has done nothing but news since 1987, in short items and very clear French." },
      { code: "CL", why: "Private stations such as Cooperativa and Bío-Bío set the tone, and a drumroll on Cooperativa means breaking news." },
      { code: "KE", why: "News in English, Swahili and the regional languages, and breakfast phone-ins that set the talk of the day." },
    ],
    faq: [
      {
        question: "Can I hear news in English from countries where English isn’t spoken?",
        answer: "Often, yes. Many national broadcasters have a service in English, and some tourist regions have commercial stations in English. Pick the country, then choose English in the language filter.",
      },
      {
        question: "Why does a news station sometimes play music instead?",
        answer: "Stations do not always have the online rights for sports or for programs they buy in, so they send a loop of music to the stream while the FM signal carries the program. The usual sound comes back when the program is over.",
      },
    ],
  },
  talk: {
    lead: "Phone-ins, debates, storytelling and company for sleepless nights: radio where conversation is the program.",
    sections: [
      {
        title: "What counts as talk",
        text: "The format covers a lot of ground, from political argument and legal advice to football gossip, religion, relationships and comedy. What the good stations share is a host with stamina and listeners who can get on air. In parts of Africa and the Caribbean the call-in program is where government is held to account: ministers are put on the phone, and what they say there is argued over all day.",
      },
      {
        title: "From one-way to two-way",
        text: "For the first decades nobody but the people in the studio could be heard. In 1945 Barry Gray, a disc jockey in New York, held a telephone receiver up to his microphone so that listeners could hear the bandleader Woody Herman, and in September 1960 KABC in Los Angeles became one of the first stations with nothing but talk. A delay of seven seconds, an idea that goes back to 1952, made live callers less of a risk. In 1987 the United States abolished the rule that stations had to give room to differing views, which opened the way for the openly partisan talk shows that followed.",
      },
      {
        title: "Listening tips",
        text: "Talk radio follows the local clock more strictly than music radio. Breakfast is the time for politics, and late at night things become personal and strange. The local time is shown on each country page. If you are learning a language, try phone-ins: people speak at normal speed, repeat themselves and get interrupted, just as in life.",
      },
    ],
    places: [
      { code: "IE", why: "National and local stations alike are built around conversation, and callers rarely need encouragement." },
      { code: "GH", why: "Newspaper reviews in Twi and English turn into debates that set the political day." },
      { code: "BB", why: "The call-in program is treated as a branch of parliament." },
      { code: "US", why: "The home of the format, with stations for every political color, sport and faith." },
      { code: "AU", why: "Talkback, as it is called here, has been an important political forum since 1967." },
    ],
    faq: [
      {
        question: "What bitrate do I need for talk radio?",
        answer: "Very little. Speech is clear at 32 to 64 kbps in AAC+, which uses 15 to 30 megabytes an hour. If you listen on mobile data, choose the lowest quality on offer.",
      },
      {
        question: "Can the player show captions for talk stations?",
        answer: "Yes, in Chrome, Edge and Opera on a computer. The captions button in the player asks for your permission first, because the browser may send the audio to its own speech service. Not every station allows it. Accuracy depends on the language and on how many people talk at once.",
      },
    ],
  },
  sports: {
    lead: "Commentary, phone-ins and arguments about referees, from football in Buenos Aires to cricket in Bridgetown.",
    sections: [
      {
        title: "Why sport works without pictures",
        text: "A good commentator gives you the score, the position of the ball and the mood of the ground in one breath, and your imagination supplies the rest. Styles differ a great deal. Latin American football is close to singing, with a goal call that lasts as long as the lungs do. Cricket is a slow conversation, and listeners of the BBC’s Test Match Special send cakes to the commentary box. Baseball leaves long pauses, and hockey and hurling leave none.",
      },
      {
        title: "A hundred years of commentary",
        text: "On 11 April 1921 the Pittsburgh station KDKA described a boxing match live, which is usually counted as the first live commentary on a sporting event. The BBC began in January 1927 with a rugby match, and Arsenal against Sheffield United was its first football match. Radio Times printed a plan of the pitch divided into numbered squares, and while one voice described the play, a second called out the number. In Italy, reporters have gone from ground to ground minute by minute since 1960, and in Germany the football conference does the same on Saturday afternoons.",
      },
      {
        title: "When the match is missing",
        text: "Broadcasting rights are sold country by country, and often not for the internet. If a station carries a match on FM but not online, the stream switches to music or a repeat until it is over. National broadcasters and the clubs’ own stations are the best places to try. On days without a game, sports talk goes on regardless, usually about yesterday’s.",
      },
    ],
    places: [
      { code: "AR", why: "Football commentary as performance art, followed by hours of analysis." },
      { code: "ES", why: "Carrusel Deportivo has jumped from stadium to stadium since 1952, and the talk goes on past midnight." },
      { code: "US", why: "WFAN in New York is usually called the first all-sports station. That was in 1987, and nearly every big city has one now." },
      { code: "IN", why: "Cricket: All India Radio covers big matches ball by ball, in Hindi and English." },
      { code: "BR", why: "The long goal call is credited to a Brazilian radio commentator, Rebello Júnior." },
    ],
    faq: [
      {
        question: "Why is radio commentary ahead of or behind the television picture?",
        answer: "Internet streams run through several buffers and often arrive half a minute or more after the action. Television has a delay as well, so the two rarely match. FM and AM are the quickest.",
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
        text: "Pop stations play a short list of songs very often. The biggest current titles come round every few hours, supported by last year’s hits and a few safe classics. This is called rotation, and it is deliberate, because most people listen for a short while and switch off again. The interesting differences are in the local share of the list, and in presenters who know what the city talked about last night.",
      },
      {
        title: "Where the format came from",
        text: "Counting hits is nearly as old as commercial radio. Your Hit Parade began in the United States in 1935, and at the end of the 1940s Radio Luxembourg gave British listeners a hit parade based on the sales of sheet music. In the early 1950s Todd Storz, who ran the station KOWH in Omaha, looked at which records were played most on jukeboxes and repeated the favorites all day. The Top 40 was born, and with it modern pop radio.",
      },
      {
        title: "Hearing something new",
        text: "Try a country whose language you do not speak. Turkish, Greek, Hindi and Brazilian pop each have their own stars, awards and one-hit wonders, and few of them are known abroad. Several countries ask stations to play a share of local music, among them France, Canada, the Philippines and Ukraine, which makes their pop stations good places to discover it.",
      },
    ],
    places: [
      { code: "GB", why: "BBC Radio 1 and commercial networks such as Capital play many of the same songs, with very different presenters." },
      { code: "KR", why: "Members of famous groups present shows themselves, such as Kiss the Radio on KBS Cool FM." },
      { code: "SE", why: "Home of Max Martin, who has written or co-written more than thirty American number ones." },
      { code: "TR", why: "A pop industry of its own, played all day by networks such as Kral, Süper and Power." },
      { code: "PH", why: "An order from 1987 asks music stations for four Filipino songs an hour, and listeners know every word." },
    ],
    faq: [
      {
        question: "How can I find out which song is playing?",
        answer: "If the station sends titles with its stream, the player shows the artist, the song and usually the cover. You can save the title with one tap or open a search for it on Spotify or YouTube. If the station sends nothing, an app such as Shazam can recognize the song from its sound.",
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
        text: "“Rock” on its own usually means classic rock: guitar bands from the 1960s to the mid-1990s, chosen for recognition. “Alternative” and “indie” lead to newer bands, “metal” and “punk” to specialists who rarely play a ballad. Many online stations do just one thing, such as stoner rock, progressive epics or eighties hair, and do it all day.",
      },
      {
        title: "Radio made it, twice",
        text: "In 1951 Alan Freed began to play rhythm and blues at midnight on a Cleveland station, and he made the words “rock and roll” popular for it. In 1967 KMPX in San Francisco gave its FM signal to disc jockeys such as Larry Miller and Tom Donahue, who preferred album tracks to hits and played the whole of Sgt. Pepper without a break. College stations did the same for the bands of the 1980s, and John Peel’s sessions on BBC Radio 1 brought unknown groups to the whole country from 1967 to 2004.",
      },
      {
        title: "Rock where you may not expect it",
        text: "By the counts of the big metal databases, no country has more heavy metal bands per head than Finland. Rock in Spanish began in Argentina, where it grew into a literature of its own. Zambia had fuzz guitars in the 1970s, Cambodia garage bands in the 1960s, and Turkey has mixed folk songs with psychedelic guitars since about the same time. Public stations for the young in Australia and Portugal, and Radio 3 in Spain, are reliable sources of new names.",
      },
    ],
    places: [
      { code: "US", why: "Classic rock almost everywhere, and college stations at the lower end of the dial for the rest." },
      { code: "FI", why: "Metal is mainstream music here, and the public youth channel YleX plays it too." },
      { code: "AR", why: "When songs in English vanished from most stations in 1982, rock in Spanish filled the gap and stayed." },
      { code: "AU", why: "triple j plays new Australian music without commercials and runs Unearthed, a platform for unsigned bands." },
      { code: "PL", why: "A demanding audience that pays for two stations of its own, Nowy Świat and Radio 357." },
    ],
    faq: [
      {
        question: "What is the difference between classic rock and album rock?",
        answer: "Classic rock stations play the best-known songs of a period. Album rock, sometimes tagged AOR, digs deeper into the same records and allows long tracks. Today you will find the second kind mostly online and on public radio.",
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
        text: "The music is usually dated to a party in the Bronx on 11 August 1973, but radio took years to notice. Mr. Magic had a rap show from 1979 on WHBI in New York, where anyone could buy airtime, and moved in 1982 to WBLS, the first major station with a program only for rap. KDAY in Los Angeles built its whole sound around it from 1983, when hardly another station in the country would. In the 1990s the Stretch Armstrong and Bobbito Show, in the small hours on the station of Columbia University, let in rappers without a contract, among them Biggie Smalls, Jay-Z and Eminem.",
      },
      {
        title: "Rap in other languages",
        text: "France is the second-largest market for hip hop after the United States, helped by a rule that more than a third of the songs on the radio must be in French. In Senegal, rappers and journalists founded the movement Y’en a Marre in January 2011. It got young people to register as voters and is credited with helping to unseat a president the following year. Tanzania’s bongo flava, South Africa’s motswako and Brazil’s funk each began with American records and local slang. If you follow the rhythm, the words can wait.",
      },
    ],
    places: [
      { code: "US", why: "Where it started, with a different sound in New York, Atlanta, Houston and Los Angeles." },
      { code: "FR", why: "Skyrock, on the air since 1986, plays mostly rap and R&B." },
      { code: "SN", why: "Rap in Wolof is part of public debate. In 2013 two rappers even started a news program in rhyme." },
      { code: "GB", why: "Grime grew up on pirate stations such as Rinse FM, which now has a license." },
      { code: "ZA", why: "Motswako mixes rap in Setswana and English, and kwaito and amapiano are never far away." },
    ],
    faq: [
      {
        question: "Are the songs censored?",
        answer: "It depends on the country. American FM stations play clean versions, at least during the day, while online-only streams often play the album version. Stations sometimes say so with a tag such as “explicit” or “uncensored”.",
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
        text: "One letter separates two kinds of music. Afrobeat is what Fela Kuti and the drummer Tony Allen developed in Lagos around 1970: big bands, horns, songs that run for a quarter of an hour or longer, and lyrics that made their author a target of the military governments. Afrobeats, with an s, is the pop that came out of Nigeria, Ghana and London in the 2000s, sung in Pidgin, Yoruba, Twi and English. Stations use both words freely, so you will find both here.",
      },
      {
        title: "Made for radio, spread by DJs",
        text: "Nigeria’s first private station, Raypower in Lagos, went on the air in 1994, and Accra’s Joy FM followed a year later. New songs were soon being tested on their drive-time shows. In April 2011 DJ Abrantee started an Afrobeats show on Choice FM in London, and the name with the s caught on. When Wizkid sang on Drake’s One Dance in 2016, a number one in fifteen countries, the whole world had heard the sound. Burna Boy, Davido and Tiwa Savage are other names to know.",
      },
      {
        title: "What to listen for",
        text: "The kick drum does not land on every beat, as in house music, but leaves gaps for a rolling pattern of percussion. Behind it there is often a clave, a rhythm of three strokes and two that comes from sub-Saharan Africa and also drives Cuban music. Amapiano from South Africa, which many of these stations mix in, takes its time and has a deep, knocking log drum in place of the bass line.",
      },
    ],
    places: [
      { code: "NG", why: "The center of the industry, with stations in English, Pidgin, Yoruba, Igbo and Hausa." },
      { code: "GH", why: "Highlife guitars and hiplife rhymes are still audible under the new productions." },
      { code: "GB", why: "London’s Nigerian and Ghanaian families made it a British sound as well." },
      { code: "ZA", why: "The source of amapiano, which many Afrobeats stations mix in." },
      { code: "KE", why: "Nairobi’s stations mix it with bongo flava, gengetone and reggae." },
    ],
    faq: [
      {
        question: "Which stations play Fela Kuti rather than current hits?",
        answer: "Try stations tagged “funk”, “world” or “afro funk”, and community radio in general. Every October Lagos celebrates him with Felabration, a festival in the week of his birthday, which is a good time to listen to Nigerian stations.",
      },
      {
        question: "Why is a station from Lagos or Accra sometimes silent?",
        answer: "Not every station is on the air around the clock, and a power cut or a lost connection can silence the stream of one that is. Look at the local time on the station’s page and try again in the morning there.",
      },
    ],
  },
  lofi: {
    lead: "Slow beats, soft piano and a bit of tape hiss. Lo-fi stations are made to stay in the background while you read, work or fall asleep.",
    sections: [
      {
        title: "What makes it lo-fi",
        text: "The recipe is simple: a slow drum loop, slightly off the grid, a jazz chord on an electric piano, a muffled bass, and noise that other producers would remove, such as vinyl crackle, rain or a creaking chair. There are few vocals and no surprises. That is the point, since anything that catches your attention would take it away from your work.",
      },
      {
        title: "Where it comes from",
        text: "The word is older than the beats. In 1986 William Berger at the New Jersey station WFMU began a weekly half hour of home recordings and called it Low-Fi. The sound goes back above all to two producers, J Dilla from Detroit and Nujabes from Tokyo, who both died young and left behind warm, unhurried beats that others studied closely. In the mid-2010s, streams on YouTube made a genre of it. The best known, Lofi Girl, shows a cartoon student at her desk, day and night.",
      },
      {
        title: "Using it well",
        text: "Keep the volume low enough to forget it. For concentration, choose a station without announcements. The player’s sleep timer stops the radio after the time you set and fades it out first where the device allows it, and the ambience mixer adds rain, café chatter, vinyl crackle or night traffic under any station if the producers did not add enough of their own.",
      },
    ],
    places: [
      { code: "US", why: "The home of J Dilla, with more lo-fi stations in this directory than any other country." },
      { code: "FR", why: "Home of Lofi Girl, the best-known channel of its kind, which is also a record label." },
      { code: "JP", why: "Nujabes came from Tokyo, and his music for the anime series Samurai Champloo won the style many friends." },
      { code: "DE", why: "One of the countries with the most lo-fi stations in this directory." },
      { code: "TR", why: "RadioTEDU, run by the students of a university in Ankara, has a lo-fi channel of its own." },
    ],
    faq: [
      {
        question: "Does lo-fi music help you concentrate?",
        answer: "It covers up conversation and street noise, which helps some people. Studies suggest that songs with lyrics get in the way of reading and remembering. In one test with college students, lo-fi hip hop without words made no measurable difference, for better or worse.",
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
        text: "The word comes from clubs. In 1989 the London nightclub Heaven had a second room, the White Room, where dancers could chill out to ambient records. One of the DJs there, Jimmy Cauty, was a member of the KLF, who released an album called Chill Out in February 1990. In Ibiza, José Padilla began to play to the setting sun at the Café del Mar in 1991 and put together the first six albums that carry its name. American listeners had been drifting to the program Hearts of Space since 1973.",
      },
      {
        title: "How to choose",
        text: "For sleep, pick ambient without drums and set the sleep timer. For cooking or guests, lounge or downtempo keeps things moving. Independent, listener-supported stations are worth a try, because a person chooses the music. Many have no advertising at all and ask for donations instead.",
      },
    ],
    places: [
      { code: "US", why: "SomaFM, a listener-funded station from San Francisco, has specialized in it since 2000." },
      { code: "ES", why: "The sunset sessions at the Café del Mar in Ibiza gave the style its picture postcard." },
      { code: "DE", why: "Tangerine Dream and Klaus Schulze were among the pioneers of ambient music, and chill stations are plentiful today." },
      { code: "GB", why: "The first chill-out room was in a London nightclub, and ambient music got its name from Brian Eno." },
      { code: "CH", why: "Radio Swiss Jazz and its sister channels do without presenters and commercials." },
    ],
    faq: [
      {
        question: "Can I set the radio to stop when I fall asleep?",
        answer: "Yes. Open the sleep timer in the player and choose a time. The radio fades out before it stops, or simply stops on phones that do not let a web page change the volume. The same menu has an alarm that wakes you with a station of your choice, as long as the page stays open.",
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
        text: "Radio carried the music out of the clubs. Broadcasts from the Cotton Club in New York made Duke Ellington known across the country at the end of the 1920s, and live transmissions from hotels and ballrooms fed the swing craze of the 1930s. For more than forty years, until his death in 1996, Willis Conover presented jazz on the Voice of America in slow, clear English. He was little known at home and a star to listeners in Eastern Europe and the Soviet Union.",
      },
      {
        title: "A way in",
        text: "Start in the evening, when presenters take their time. If a tune catches you, the player shows the title where the station sends it, and you can save it for later. WWOZ in New Orleans, which belongs to the foundation behind the city’s jazz festival, plays the music of its own region and is a pleasure at any hour. Europe’s public stations are good places to look for concert recordings.",
      },
    ],
    places: [
      { code: "US", why: "WWOZ in New Orleans, WBGO near New York and KKJZ in Southern California keep the flame." },
      { code: "FR", why: "American musicians started a jazz scene in Paris after the First World War, and TSF Jazz has been devoted to the music since 1999." },
      { code: "NO", why: "A cool, spacious sound of its own, for which public radio opened a channel in 2007." },
      { code: "DK", why: "American masters settled in Copenhagen in the 1960s, and public radio has a jazz channel, P8." },
      { code: "ZA", why: "A tradition of its own that runs from Kippie Moeketsi to Abdullah Ibrahim." },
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
        text: "Broadcasters needed music and paid for it. Berlin has had a radio orchestra since 1923, Stockholm’s radio employed one in the 1920s, and the BBC Symphony Orchestra followed in 1930. Germany’s public broadcasters still keep a whole family of orchestras. New York’s Metropolitan Opera went on the air on Christmas Day 1931 with Hansel and Gretel, and its Saturday matinees are broadcast to this day. The BBC has organized and broadcast the Proms since 1927.",
      },
      {
        title: "When to tune in",
        text: "European evening concerts usually start around seven or eight local time. In New York that is early afternoon, and in Tokyo the middle of the night. The Proms and the festivals of Bayreuth and Salzburg fill the summer, the Met is on the air from December into spring, and the days around Christmas bring oratorios and carols, up to the New Year’s Concert from Vienna on 1 January. Radio is still the best seat you can have for nothing.",
      },
    ],
    places: [
      { code: "DE", why: "The regional public broadcasters keep orchestras, choirs and cultural channels, such as BR-Klassik in Munich." },
      { code: "GB", why: "BBC Radio 3 for depth, Classic FM for ease, and the Proms from July to September." },
      { code: "AT", why: "Ö1, the cultural channel, lives on classical music and opera, and the New Year’s Concert comes from Vienna." },
      { code: "NL", why: "NPO Klassiek broadcasts the Sunday-morning concert from the Concertgebouw live." },
      { code: "US", why: "WQXR in New York keeps the Met’s Saturday matinees on the air, and WCRB in Boston broadcasts the Boston Symphony." },
    ],
    faq: [
      {
        question: "Why is classical radio sometimes so quiet?",
        answer: "Orchestral music has a wide range between soft and loud, and many stations leave it as it is. Turn the volume up a little for a slow movement, and be ready for the finale. In a car, a commercial classical station is easier to hear.",
      },
      {
        question: "Which bitrate should I choose for classical music?",
        answer: "The highest you can get. Long, soft string notes show weaknesses that a rock song hides. Some European stations stream at 256 or 320 kbps, and a few, such as Rondo Classic in Finland, offer lossless FLAC, which uses several hundred megabytes an hour.",
      },
    ],
  },
  electronic: {
    lead: "Techno, house, ambient, drum and bass and everything else that was made with machines, from public radio labs to volunteer stations in record shops.",
    sections: [
      {
        title: "A map in one paragraph",
        text: "House is warm and steady at 120 to 130 beats per minute, techno harder and more abstract, trance builds and releases, and drum and bass runs at 160 to 180 with a heavy bass below. Ambient has no beat to count. Many stations here specialize in one of these. Others belong to the new generation of online radios, in which local DJs each get an hour or two a month and nobody asks for hits.",
      },
      {
        title: "Born in radio studios",
        text: "Electronic music is a child of public broadcasting. On 5 October 1948 the engineer Pierre Schaeffer presented pieces on Paris radio that he had made from recordings of trains, saucepans and other noises. The station in Cologne opened a studio for electronic music in 1951, the first of its kind, and the BBC’s Radiophonic Workshop, founded in 1958, gave Doctor Who its theme. In Detroit, a radio presenter who called himself the Electrifying Mojo played Kraftwerk as well as Prince, and the founders of techno name him as an influence.",
      },
      {
        title: "Listening tips",
        text: "Weekends are the time for live club broadcasts. BBC Radio 1’s Essential Mix has presented a two-hour DJ set every week since October 1993. Song titles are often missing, because a DJ mix is one long file, so use the station’s own website to find the track list. And bass needs speakers or headphones that can play it.",
      },
    ],
    places: [
      { code: "DE", why: "From Cologne’s studio and Kraftwerk to the clubs of Berlin." },
      { code: "GB", why: "Pirate stations carried jungle and garage, and online stations such as NTS go where the big networks do not." },
      { code: "NL", why: "Gabber was invented here, and dance music is second nature even to hit stations such as Radio 538." },
      { code: "FR", why: "Recorded noise first became music in a Paris radio studio, and French house followed in the 1990s." },
      { code: "GE", why: "Tbilisi takes its clubs seriously. When police raided Bassiani in May 2018, people protested." },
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
        text: "Dance radio sits between pop and the club. Songs have verses and choruses, but they come in versions with a longer beat, so that one runs into the next. During the day you hear current vocal house, EDM and nineties Eurodance, and in the evening guest DJs take over with continuous mixes. In southern Europe and Latin America, some stations swing between house and reggaeton.",
      },
      {
        title: "Disco sucks, disco wins",
        text: "At six in the evening on 24 July 1978 the New York station WKTU dropped soft rock for disco, and that fall it pushed past WABC, for years the leader among young listeners. The backlash came quickly: a year later a crate of disco records was blown up in a Chicago baseball stadium. The idea stayed. From 1981 a team of DJs called the Hot Mix 5 played mix shows on WBMX in Chicago, which rose from last place to first and helped house music on its way. Western Europe added Eurodance at the end of the decade.",
      },
      {
        title: "Good moments to listen",
        text: "Friday and Saturday evenings, station time, are made for mix shows. With stations spread around the globe, that gives you most of a weekend: begin with Sydney in the European morning, go through Madrid and Milan, and end in Miami. The pages of stations and countries show the local time there.",
      },
    ],
    places: [
      { code: "IT", why: "Italo disco came from here, and m2o has played electronic dance music since 2002." },
      { code: "ES", why: "Ibiza’s clubs draw dance music fans from all over the world every summer." },
      { code: "FR", why: "Radio FG began in Paris in 1981 as a community station and brought house music to French radio. Fun Radio plays dance for the whole country." },
      { code: "US", why: "Disco radio took off in New York, and house music began in Chicago." },
      { code: "RO", why: "Singers such as Inna and Alexandra Stan have had hits far beyond Romania." },
    ],
    faq: [
      {
        question: "Which stations are good for running?",
        answer: "Look for house and EDM stations, which stay close to 120 to 130 beats per minute, or trance, which goes up to 150. Stations with few announcements keep the pace steadier.",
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
        text: "Ska came first, at the end of the 1950s, fast and full of horns. Around 1966 it slowed down into rocksteady, and two years later into reggae, with the guitar on the off-beat and the bass in front. Dub took the songs apart at the mixing desk. Lovers rock made them tender in London in the 1970s. Dancehall stripped the music down and gave the microphone to the deejay, who in Jamaica is the one who talks, and in the 1980s it traded the band for digital instruments.",
      },
      {
        title: "A music that radio resisted",
        text: "Even in the mid-1970s the playlists of Jamaica’s public station JBC were mostly foreign pop. People heard local music from sound systems in the street. Mikey Dread, a JBC engineer, talked his bosses into giving him a program of his own, Dread at the Controls, and with almost nothing but reggae it became the most popular on the station. He left in 1978 after a quarrel with the management. IRIE FM became the first station with reggae all day in August 1990, and UNESCO added the music to its list of cultural heritage in 2018.",
      },
      {
        title: "One drop, many countries",
        text: "Bob Marley sang at Zimbabwe’s independence celebrations in April 1980, and the music took root all over Africa, with Alpha Blondy from Côte d’Ivoire and Lucky Dube from South Africa as its stars. Poland, Brazil, New Zealand, Hawaii and the Virgin Islands have scenes with characters of their own. Listen for the language: reggae in Māori, Portuguese or Polish keeps the pulse and changes everything else.",
      },
    ],
    places: [
      { code: "JM", why: "IRIE FM plays reggae around the clock, from roots and dub to the dancehall of this week." },
      { code: "GB", why: "The birthplace of lovers rock, with reggae shows on the radio since the 1970s." },
      { code: "CI", why: "The press in Abidjan likes to call the city the third capital of reggae, after Jamaica and England." },
      { code: "VI", why: "Saint Croix has a serious, slow-burning roots style of its own, made known by the band Midnite." },
      { code: "NZ", why: "Herbs, formed in 1979, were pioneers of a Pacific reggae, and Fat Freddy’s Drop from Wellington mix it with soul and jazz." },
    ],
    faq: [
      {
        question: "What do “riddim” and “version” mean?",
        answer: "A riddim is an instrumental track that many singers use for their own songs, so you may hear the same music five times in a row with five different tunes. A version is the instrumental, traditionally pressed on the B-side.",
      },
      {
        question: "Which stations play roots rather than dancehall?",
        answer: "Look for the tags “roots”, “dub” or “conscious”. Many online stations play only one of these, so the tags are a good guide.",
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
        text: "XEW in Mexico City, on the air since September 1930, called itself the Voice of Latin America from Mexico. Its signal reached half the continent, and its stage made stars of singers of boleros and rancheras. Salsa took its name and its modern form in New York in the 1970s, among musicians with roots in Puerto Rico, Cuba and the Dominican Republic, and the city’s Spanish-language stations have at times been among its most popular. In the Dominican Republic, Radio Guarachita played bachata from 1964 on, when others thought it too vulgar.",
      },
      {
        title: "Learning to hear it",
        text: "Find the clave, a pattern of five strokes over two bars that everything else in Cuban-derived music fits around, even when nobody plays it. Bachata has a lead guitar that seems to cry, over bongos and the scrape of a metal güira. Reggaeton runs on a rhythm that came from Jamaica by way of Panama. With cumbia, listen to the scraper as well. After that your feet will know which station you are on.",
      },
    ],
    places: [
      { code: "PR", why: "Salsa’s second home and the workshop of reggaeton." },
      { code: "CO", why: "Cali calls itself the capital of salsa, and cumbia and vallenato come from the Caribbean coast." },
      { code: "DO", why: "Merengue and bachata at the source, and dembow for the young." },
      { code: "MX", why: "Ballads, cumbia and regional styles on about two thousand stations." },
      { code: "CU", why: "Son, bolero and timba on stations that all belong to the state." },
    ],
    faq: [
      {
        question: "Which countries play the most salsa?",
        answer: "Colombia, Peru, Venezuela, the Dominican Republic and Puerto Rico are good places to start, along with stations in New York and Miami. The tags on each station’s card tell you whether it plays salsa.",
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
        text: "Country is one of the few kinds of music that radio practically created. Fiddlin’ John Carson played on WSB in Atlanta in 1922, WBAP in Fort Worth put on what is thought to be the first barn dance on the air in January 1923, and WLS in Chicago and WSM in Nashville followed in 1924 and 1925. The Nashville show became the Grand Ole Opry and is the longest-running radio program in the world. From 1938 to 1941 the Carter Family were heard over much of the United States from XERA, a station just across the Mexican border.",
      },
      {
        title: "Far from Tennessee",
        text: "Tamworth in Australia holds a ten-day country festival every January. In Nigeria, missionaries from the American South and Nigerians coming home from abroad brought the records with them, and Jim Reeves, who died in 1964, was still a favorite in many families half a century later. In Kenya, Kenny Rogers and Dolly Parton have been radio favorites for decades. Caymanian sailors picked up WSM at sea and brought the music home, and Saint Lucians dance to country and western with steps of their own.",
      },
    ],
    places: [
      { code: "US", why: "More than two thousand stations play it, more than any other format, and Nashville’s WSM still has the Opry." },
      { code: "CA", why: "The Calgary Stampede is its summer stage, and at least 35 percent of the songs on the radio must be Canadian." },
      { code: "AU", why: "Bush ballads in the tradition of Slim Dusty, and the festival in Tamworth in January." },
      { code: "KE", why: "Country shows have a faithful following, and Nairobi has a cowboys’ and cowgirls’ day of its own." },
      { code: "IE", why: "“Country and Irish” is most at home in the rural midlands and the northwest." },
    ],
    faq: [
      {
        question: "Can I listen to the Grand Ole Opry live?",
        answer: "Yes. WSM in Nashville broadcasts the show on the evenings when it is performed, above all on Saturdays, and streams it online. Nashville is six hours behind London for most of the year, so in Europe it is a late night.",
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
        text: "“Oldies” is a moving target. It used to mean doo-wop and early rock and roll, and since about 2000 it has taken in more and more of the seventies. Stations tagged “60s”, “70s”, “80s” or “90s” keep to one decade, “gold” and “classic hits” cover several, and “nostalgia” or “evergreen” reach back to dance bands and crooners. Every country has its own. The oldies of Greece, Brazil or Japan are a history lesson that few playlists will offer you.",
      },
      {
        title: "How yesterday became a format",
        text: "In Los Angeles in the 1950s, Art Laboe kept lists of the songs that teenagers asked for at his live broadcasts from a drive-in restaurant, and he put the favorites on an album called Oldies But Goodies. In July 1972 New York’s WCBS-FM made old hits its entire program. It dropped them for an automated mix in June 2005 and brought them back in July 2007. France’s Nostalgie, founded in 1983, has carried the idea abroad, from Belgium to Côte d’Ivoire.",
      },
      {
        title: "Small pleasures",
        text: "Listen for the jingles, since many stations still sing their names in close harmony, as the big hit stations did in the 1960s. Reruns of old chart shows are another pleasure: American Top 40 programs from the 1970s and 1980s still go out every weekend. Some presenters have been doing this since the songs were new. And if you wonder what a tune was called, the player shows the title when the station sends it.",
      },
    ],
    places: [
      { code: "US", why: "Classic hits stations in nearly every city, and small AM stations for the really old records." },
      { code: "FR", why: "Nostalgie, on the air since 1983, now lives mostly on songs of the 1980s." },
      { code: "NL", why: "Radio Veronica, once a pirate ship, lives on as a name, and the last week of the year belongs to the Top 2000." },
      { code: "DE", why: "WDR 4 plays oldies for listeners over fifty, and BR Schlager looks after German Schlager on digital radio." },
      { code: "GB", why: "Radio Caroline, once a pirate ship, has had a license for medium wave since 2017." },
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
