import { describe, expect, it } from "vitest";
import { cleanText, parseTrack } from "../../worker/track";

const names = (raw: string, station?: string) => {
  const t = parseTrack(raw, station ? [station] : []);
  return t && [t.artist, t.title];
};

describe("parseTrack", () => {
  it("splits artist and title", () => {
    expect(names("Fela Kuti - Zombie")).toEqual(["Fela Kuti", "Zombie"]);
    expect(names("Jay-Z – 99 Problems")).toEqual(["Jay-Z", "99 Problems"]);
    expect(names("Kraftwerk - Autobahn - 2009 Remaster")).toEqual(["Kraftwerk", "Autobahn - 2009 Remaster"]);
  });
  it("skips a name that is there twice, and the station's name in front of a song", () => {
    expect(names("Mc Sultan - Der Bauch - Mc Sultan")).toEqual(["Mc Sultan", "Der Bauch"]);
    expect(names("Capital FM - Drake - One Dance", "Capital FM")).toEqual(["Drake", "One Dance"]);
  });
  it("keeps text it cannot split as a title", () => {
    expect(names("The Morning Show with Jane")).toEqual([null, "The Morning Show with Jane"]);
  });
  it("reads iHeart records", () => {
    expect(names('Drake - text="One Dance" song_spot="M" MediaBaseId="0" itunesTrackId="0" spotInstanceId="-1"')).toEqual(["Drake", "One Dance"]);
    expect(names('title="Hello",artist="Adele",url="song_spot=\\"M\\" spotInstanceId=\\"-1\\""')).toEqual(["Adele", "Hello"]);
  });
  it("drops ads", () => {
    expect(names('Brand - text="Spot" song_spot="T" spotInstanceId="123"')).toBeNull();
    for (const ad of ["Advertisement", "Commercial Break", "SPOT BLOCK", "Werbung", "adContext='x'"]) expect(names(ad)).toBeNull();
  });
  it("drops placeholders", () => {
    for (const junk of ["", " - ", "-", "Unknown", "Unknown - Unknown", "N/A", "Airtime - offline", "https://example.com/stream", "Track 01", "...", "Drake - Unknown"]) {
      expect(names(junk), junk).toBeNull();
    }
    expect(names("Unknown Artist - Yellow")).toEqual([null, "Yellow"]);
  });
  it("does not mistake the station's own name for a song", () => {
    expect(names("Capital FM", "Capital FM")).toBeNull();
    expect(names("Capital FM - The Beat of Nairobi", "Capital FM")).toBeNull();
    expect(names("Capital FM 98.4", "Capital FM")).toBeNull();
    expect(names("Capital Cities - Safe and Sound", "Capital FM")).toEqual(["Capital Cities", "Safe and Sound"]);
  });
  it("does not drop songs whose names look like placeholders", () => {
    expect(names("Beyoncé - Halo")).toEqual(["Beyoncé", "Halo"]);
    expect(names("Rihanna - Music of the Sun")).toEqual(["Rihanna", "Music of the Sun"]);
    expect(names("Robyn - Break My Heart")).toEqual(["Robyn", "Break My Heart"]);
  });
});

describe("cleanText", () => {
  it("decodes entities and strips invisible characters", () => {
    expect(cleanText("Simon &amp; Garfunkel &#8211;  The\u200b Boxer\u0000")).toBe("Simon & Garfunkel – The Boxer");
    expect(cleanText("&#0; &#xD800; &bogus; ok")).toBe("&bogus; ok");
  });
});
