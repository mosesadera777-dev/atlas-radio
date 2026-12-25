import { describe, expect, it } from "vitest";
import { pickRecording, pickSong, sameArtist, sameTitle } from "../../worker/enrich";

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
  it("rejects different songs", () => {
    expect(sameTitle("Love", "Love Me Do")).toBe(false);
    expect(sameTitle("Yesterday", "Today")).toBe(false);
    expect(sameArtist("Prince", "Princess Nokia")).toBe(false);
    expect(sameArtist("", "Prince")).toBe(false);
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
  it("prefers nothing to something wrong", () => {
    expect(pickSong([song("Other", "Thing")], "Fela Kuti", "Zombie")).toBeNull();
    expect(pickSong([{}], "Fela Kuti", "Zombie")).toBeNull();
  });
  it("never passes on an insecure address", () => {
    const http = { ...song("A Band", "A Song"), artworkUrl100: "http://x/100x100bb.jpg", trackViewUrl: "javascript:alert(1)" };
    expect(pickSong([http], "A Band", "A Song")).toMatchObject({ artwork: null, link: null });
  });
});

describe("pickRecording", () => {
  const release = (title: string, type: string, secondary?: string[]) => ({
    title,
    status: "Official",
    "release-group": { id: `group-${title}`, "primary-type": type, "secondary-types": secondary },
  });
  it("prefers the album to compilations", () => {
    const found = pickRecording(
      [{ id: "r1", score: 100, title: "Zombie", "artist-credit": [{ name: "Fela Kuti" }], releases: [release("Best of", "Album", ["Compilation"]), release("Zombie", "Album")] }],
      "Fela Kuti",
      "Zombie"
    );
    expect(found).toEqual({ id: "r1", artist: "Fela Kuti", title: "Zombie", album: "Zombie", group: "group-Zombie" });
  });
  it("ignores weak matches", () => {
    expect(pickRecording([{ id: "r1", score: 40, title: "Zombie", "artist-credit": [{ name: "Fela Kuti" }] }], "Fela Kuti", "Zombie")).toBeNull();
  });
});
