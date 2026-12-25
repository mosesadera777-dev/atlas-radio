import { afterEach, describe, expect, it, vi } from "vitest";
import { stationLanguages } from "@/lib/languages";
import { findStations } from "@/lib/radio-api";
import { lastingAddress } from "@/lib/stream-address";
import { cleanName, isFestive, isLocalStation, sameStationKey, stationTags, tagLabel } from "@/lib/tags";

describe("names", () => {
  it.each([
    ["Jazz FM (128 kbps MP3)", "Jazz FM"],
    ["Radio One - 64k AAC+", "Radio One"],
    ["\u{1f1f0}\u{1f1ea} Kameme FM \u{1f4fb}", "Kameme FM"],
    ["** Hot 97 **", "Hot 97"],
    ["Radio 24/7", "Radio 24/7"],
    ["Joy Fm Accra", "Joy FM Accra"],
    ["1.fm Hits", "1.fm Hits"],
    ["MP3", "MP3"],
  ])("%s", (typed, clean) => expect(cleanName(typed)).toBe(clean));

  it("tell stations apart, not entries", () => {
    expect(sameStationKey("Radio47", "KE")).toBe(sameStationKey("Radio 47 FM", "ke"));
    expect(sameStationKey("Kiss 92", "KE")).not.toBe(sameStationKey("Kiss 100", "KE"));
    expect(sameStationKey("Kiss 100", "KE")).not.toBe(sameStationKey("Kiss 100", "TZ"));
  });
});

describe("tags", () => {
  it("use one word for one thing and drop what says nothing", () => {
    expect(stationTags({ tags: "Hip-Hop,hiphop,MUSIC,fm,noticias,80er,rest-of-africa,english,latina,x" })).toEqual(["hip hop", "news", "80s", "latin"]);
  });
  it("are written the way people know them", () => {
    expect(stationTags({ tags: "R&B,Kpop,dnb,lo-fi" }).map(tagLabel)).toEqual(["R&B", "K-pop", "drum and bass", "lo-fi"]);
  });
  it("spot Christmas in many languages, but not in other words", () => {
    for (const name of ["Christmas FM", "Radio Noël", "Weihnachtsradio", "Радио Рождество"]) expect(isFestive({ name }), name).toBe(true);
    for (const name of ["Radio Juliet", "Natalie FM", "Kerstin Radio"]) expect(isFestive({ name }), name).toBe(false);
  });
});

it("names languages in English, whatever was typed", () => {
  expect(stationLanguages({ language: "español,ENGLISH, deutsch/русский,128,#french" })).toEqual(["Spanish", "English", "German", "Russian", "French"]);
});

describe("stream addresses", () => {
  it.each([
    ["https://stream-154.zeno.fm/abc?zt=eyJhbGci", "https://stream.zeno.fm/abc"],
    ["https://n0a.radiojar.com/abc?rj-ttl=5&rj-tok=AAAB", "https://stream.radiojar.com/abc"],
    ["https://n13a-eu.rcs.revma.com/abc", "https://stream.rcs.revma.com/abc"],
    ["https://26583.live.streamtheworld.com/KDFCFMAAC96_SC", "https://playerservices.streamtheworld.com/api/livestream-redirect/KDFCFMAAC96_SC"],
    ["https://26583.live.streamtheworld.com/a/b/playlist.m3u8", "https://26583.live.streamtheworld.com/a/b/playlist.m3u8"],
    ["https://radio.example/live?token=1", "https://radio.example/live?token=1"],
    ["not an address", "not an address"],
  ])("%s", (typed, kept) => expect(lastingAddress(typed)).toBe(kept));
});

describe("the live directory", () => {
  afterEach(() => vi.unstubAllGlobals());
  const answer = (...names: string[]) =>
    vi.stubGlobal("fetch", async () =>
      Response.json(names.map((name, i) => ({ stationuuid: `id-${i}`, name, tags: "", url_resolved: "https://radio.example/live" })))
    );

  it("hides what does not belong in a list, but finds it by name", async () => {
    answer("Radio Citizen", "Christmas FM", "Antenna Web Kenya", "Porn FM");
    expect((await findStations({ countrycode: "KE" })).stations.map((s) => s.name)).toEqual(["Radio Citizen"]);
    expect((await findStations({ name: "a" })).stations.map((s) => s.name)).toEqual(["Radio Citizen", "Christmas FM", "Antenna Web Kenya"]);
    expect(isLocalStation({ name: "Radio Citizen" })).toBe(true);
  });
  it("does not take reggaeton for reggae, or a list of keywords for a name", async () => {
    vi.stubGlobal("fetch", async () =>
      Response.json([
        { stationuuid: "a", name: "Irie FM", tags: "reggae,dancehall", url_resolved: "https://radio.example/a" },
        { stationuuid: "b", name: "Flow", tags: "reggaeton,urbano", url_resolved: "https://radio.example/b" },
        { stationuuid: "c", name: "TOP 100 CHARTS ".repeat(8), tags: "reggae", url_resolved: "https://radio.example/c" },
      ])
    );
    expect((await findStations({ tag: "reggae" })).stations.map((s) => s.stationuuid)).toEqual(["a"]);
  });
  it("knows whether there is another page, even if half of this one was hidden", async () => {
    answer("Radio Citizen", "Christmas FM");
    expect((await findStations({ countrycode: "KE", limit: 2 })).more).toBe(true);
    expect((await findStations({ countrycode: "KE", limit: 3 })).more).toBe(false);
  });
});
