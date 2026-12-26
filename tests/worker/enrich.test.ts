import { describe, expect, it } from "vitest";
import { pickSong, sameArtist, sameTitle, searchTerms } from "../../src/lib/song-search";
import { pickRecording } from "../../worker/enrich";

const song = (artistName: string, trackName: string) => ({
  artistName,
  trackName,
  collectionName: "Some Album - Single",
  artworkUrl100: "https://is1-ssl.mzstatic.com/image/thumb/Music/x/y/100x100bb.jpg",
  trackViewUrl: "https://music.apple.com/us/album/1?i=2",
});

describe("matching", () => {
  it("accepts the same song in other spellings", () => {
    expect(sameTitle("ONE DANCE", "One Dance (feat. Wizkid & Kyla)")).toBe(true);
    expect(sameTitle("Don't Stop", "Dont Stop - 2004 Remaster")).toBe(true);
    expect(sameArtist("BEYONCE", "Beyoncé")).toBe(true);
    expect(sameArtist("Burna Boy", "Burna Boy, Ed Sheeran")).toBe(true);
    expect(sameArtist("The Beatles", "Beatles")).toBe(true);
    expect(sameArtist("Jay Z", "JAŸ-Z")).toBe(true);
  });
  it("copes with an album or a show after the title", () => {
    expect(sameTitle("The Christmas Song", "The Christmas Song - Acoustic Christmas")).toBe(true);
    expect(sameTitle("Zombie", "Zombie – Live at the BBC – 1999")).toBe(true);
    expect(sameTitle("Christmas Day", "The Christmas Song - Acoustic Christmas")).toBe(false);
  });
  it("rejects different songs", () => {
    expect(sameTitle("Love", "Love Me Do")).toBe(false);
    expect(sameTitle("Yesterday", "Today")).toBe(false);
    expect(sameArtist("Prince", "Princess Nokia")).toBe(false);
    expect(sameArtist("", "Prince")).toBe(false);
  });
});

describe("searchTerms", () => {
  it("uses artist and title when the station sends both", () => {
    expect(searchTerms({ artist: "Traffic", title: "Freedom Rider" })).toEqual(["Traffic", "Freedom Rider"]);
  });
  it("guesses at a single hyphen without spaces, but not inside a name", () => {
    expect(searchTerms({ artist: null, title: "Drummer Boy-Titus Andronicus" })).toEqual(["Drummer Boy", "Titus Andronicus"]);
    for (const title of ["Anti-Hero", "Ob-La-Di, Ob-La-Da", "The Morning Show", "- Zombie", ""]) {
      expect(searchTerms({ artist: null, title }), title).toBeNull();
    }
  });
});

describe("pickSong", () => {
  it("takes the first result that really matches", () => {
    const picked = pickSong([song("Karaoke Kings", "Zombie"), song("The Cranberries", "Zombie")], "Cranberries", "Zombie");
    expect(picked).toEqual({
      artist: "The Cranberries",
      title: "Zombie",
      album: "Some Album",
      artwork: "https://is1-ssl.mzstatic.com/image/thumb/Music/x/y/512x512bb.jpg",
      link: "https://music.apple.com/us/album/1?i=2",
      artworkSource: "itunes",
    });
  });
  it("turns round titles that were sent the wrong way", () => {
    expect(pickSong([song("Adele", "Hello")], "Hello", "Adele")).toMatchObject({ artist: "Adele", title: "Hello" });
  });
  it("takes a compilation only if there is nothing else", () => {
    const hits = { ...song("Fela Kuti", "Zombie"), collectionName: "Hits of 1976", collectionArtistName: "Various Artists" };
    const own = { ...song("Fela Kuti", "Zombie"), collectionName: "Zombie" };
    expect(pickSong([hits, own], "Fela Kuti", "Zombie")?.album).toBe("Zombie");
    expect(pickSong([hits], "Fela Kuti", "Zombie")?.album).toBe("Hits of 1976");
  });
  it("prefers nothing to something wrong", () => {
    expect(pickSong([song("Other", "Thing")], "Fela Kuti", "Zombie")).toBeNull();
    expect(pickSong([{}], "Fela Kuti", "Zombie")).toBeNull();
  });
  it("never passes on an insecure address", () => {
    const http = { ...song("A Band", "A Song"), artworkUrl100: "http://x/100x100bb.jpg", trackViewUrl: "javascript:alert(1)" };
    expect(pickSong([http], "A Band", "A Song")).toMatchObject({ artwork: null, link: null, artworkSource: null });
  });
});

describe("pickRecording", () => {
  const release = (title: string, type: string, secondary?: string[]) => ({
    title,
    status: "Official",
    "release-group": { id: `group-${title}`, "primary-type": type, "secondary-types": secondary },
  });
  const recording = (id: string, releases: ReturnType<typeof release>[]) => ({
    id,
    score: 100,
    title: "Zombie",
    "artist-credit": [{ name: "Fela Kuti" }],
    releases,
  });
  const bestOf = release("Best of", "Album", ["Compilation"]);
  it("prefers the album to the single, in whichever recording it is", () => {
    const found = pickRecording(
      [recording("r1", [bestOf]), recording("r2", [release("Zombie 7”", "Single")]), recording("r3", [bestOf, release("Zombie", "Album")])],
      "Fela Kuti",
      "Zombie"
    );
    expect(found).toEqual({ id: "r3", artist: "Fela Kuti", title: "Zombie", album: "Zombie", group: "group-Zombie" });
  });
  it("does not present a compilation as the song's album", () => {
    expect(pickRecording([recording("r1", [bestOf])], "Fela Kuti", "Zombie")).toEqual({
      id: "r1",
      artist: "Fela Kuti",
      title: "Zombie",
      album: null,
      group: null,
    });
  });
  it("turns round titles that were sent the wrong way", () => {
    expect(pickRecording([recording("r1", [release("Zombie", "Album")])], "Zombie", "Fela Kuti")).toMatchObject({ artist: "Fela Kuti", title: "Zombie" });
    expect(pickRecording([recording("r1", [release("Zombie", "Album")])], "Zombie", "The Cranberries")).toBeNull();
  });
  it("ignores weak matches", () => {
    expect(pickRecording([{ id: "r1", score: 40, title: "Zombie", "artist-credit": [{ name: "Fela Kuti" }] }], "Fela Kuti", "Zombie")).toBeNull();
  });
});
