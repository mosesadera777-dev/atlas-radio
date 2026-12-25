import { describe, expect, it } from "vitest";
import { buildDirectory, serialize, stationPages, type RawStation } from "../../scripts/build-directory.mts";
import type { HolidayPick } from "@/content/holiday";
import type { StationNote } from "@/content/stations";
import { LEFT_OUT } from "@/content/left-out";
import type { Directory } from "@/lib/directory-types";

const TODAY = "2027-01-15";
const EARLIER = "2026-12-25";

const entry = (id: string, more: Partial<RawStation> = {}): RawStation => ({
  stationuuid: id,
  name: `Station ${id}`,
  url: "",
  url_resolved: `https://radio.example/${id}`,
  homepage: "https://radio.example",
  favicon: "",
  tags: "jazz",
  countrycode: "KE",
  state: "",
  language: "english",
  codec: "MP3",
  bitrate: 128,
  hls: 0,
  votes: 0,
  clickcount: 10,
  lastcheckok: 1,
  ...more,
});

const note = (id: string, more: Partial<StationNote> = {}): StationNote => ({
  slug: "test-fm",
  code: "KE",
  id,
  name: "Test FM",
  city: "Nairobi",
  languages: ["Swahili", "English"],
  formats: ["talk", "benga"],
  about: "About.",
  tip: "Tip.",
  ...more,
});

const build = (raw: RawStation[], notes: StationNote[] = [], holiday: HolidayPick[] = [], previous?: Directory) =>
  buildDirectory(raw, TODAY, { notes, holiday }, previous);
const names = (directory: Directory, code = "KE") =>
  directory.countries[code].stations.map((id) => directory.stations.find((s) => s.id === id)!.name);

describe("what gets into the directory", () => {
  it("leaves out entries that nobody could or should play", () => {
    const { directory } = build([
      entry("good"),
      entry("plain-http", { url_resolved: "http://radio.example/a" }),
      entry("broken", { lastcheckok: 0 }),
      entry("adults", { name: "Porn FM" }),
      entry("television", { codec: "AAC,H.264" }),
      entry("machine", { url_resolved: "https://streaming.exclusive.radio/er/abba/icecast.audio" }),
      entry("nowhere", { countrycode: "" }),
      entry([...LEFT_OUT][0]),
    ]);
    expect(directory.stations.map((s) => s.id)).toEqual(["good"]);
    expect(directory.countries.KE.total).toBe(1);
  });

  it("lists a station once, however often it was entered", () => {
    const { directory } = build([
      entry("a", { name: "Bay 89.7", clickcount: 90 }),
      entry("b", { name: "89.7 Bay (128k MP3)", clickcount: 50 }),
      entry("c", { name: "Kiss FM 100", clickcount: 40 }),
      entry("d", { name: "Kiss 100 Kenya", clickcount: 30 }),
      entry("e", { name: "Another Name", url_resolved: "https://radio.example/a", clickcount: 20 }),
    ]);
    expect(names(directory)).toEqual(["Bay 89.7", "Kiss FM 100"]);
    expect(directory.countries.KE.total).toBe(5);
  });

  it("gives no family of stations more than three places before the others had theirs", () => {
    const family = Array.from({ length: 20 }, (_, i) => entry(`f${i}`, { name: `Radio Big Channel ${i}`, clickcount: 100 }));
    const others = Array.from({ length: 20 }, (_, i) => entry(`o${i}`, { name: `Other${i} Radio`, clickcount: 1 }));
    const listed = names(build([...family, ...others]).directory);
    expect(listed).toHaveLength(18);
    expect(listed.filter((n) => n.startsWith("Radio Big"))).toHaveLength(3);
  });

  it("tidies up what people typed", () => {
    const { directory } = build([
      entry("a", {
        name: "  Radio Ndoto (320 kbps AAC+) \u{1f3a7}",
        tags: "Hip-Hop,MUSICA,kenya,KISWAHILI,noticias",
        language: "",
        state: "Kenya",
        bitrate: 128000,
        url_resolved: "https://n07.radiojar.com/abc123?rj-tok=XYZ&rj-ttl=5",
      }),
    ]);
    expect(directory.stations[0]).toMatchObject({
      name: "Radio Ndoto",
      tags: "hip hop,news",
      language: "Swahili",
      state: "",
      bitrate: 0,
      stream: "https://stream.radiojar.com/abc123",
    });
  });
});

describe("stations with a page", () => {
  it("take their facts from the note and come first in their country", () => {
    const { directory, warnings } = build(
      [entry("x", { name: "TEST fm nairobi!!", tags: "pop", clickcount: 1 }), entry("y", { clickcount: 99 })],
      [note("x", { homepage: "" })]
    );
    expect(warnings).toEqual([]);
    expect(names(directory)).toEqual(["Test FM", "Station y"]);
    expect(directory.stations.find((s) => s.id === "x")).toMatchObject({
      slug: "test-fm",
      state: "Nairobi",
      language: "Swahili,English",
      tags: "talk,benga",
      homepage: "",
      rank: 2,
    });
    expect(JSON.parse(stationPages(directory))).toEqual({ x: "test-fm" });
  });

  it("count the plays of all their entries", () => {
    const { directory } = build(
      [entry("x", { clickcount: 5 }), entry("x2", { name: "Test FM 64k", clickcount: 60 }), entry("y", { clickcount: 50 })],
      [note("x")]
    );
    expect(directory.stations.find((s) => s.slug)!.rank).toBe(1);
  });

  it("move to another entry of the same station when theirs is gone", () => {
    const { directory, warnings } = build([entry("new", { name: "Test FM" })], [note("gone")]);
    expect(directory.stations.map((s) => [s.id, s.slug])).toEqual([["new", "test-fm"]]);
    expect(warnings).toHaveLength(1);
  });

  it("keep their page while the stream is silent", () => {
    const before = build([entry("x"), entry("y")], [note("x")]).directory;
    const { directory, warnings } = build([entry("y")], [note("x", { formats: ["news"] })], [], before);
    expect(directory.stations.find((s) => s.slug)).toMatchObject({ id: "x", silent: true, tags: "news" });
    expect(names(directory)).toEqual(["Station y", "Test FM"]);
    expect(directory.countries.KE.total).toBe(1);
    expect(warnings).toHaveLength(1);
  });

  it("say so when they cannot have one", () => {
    const { directory, warnings } = build([entry("y")], [note("never-seen")]);
    expect(directory.stations.some((s) => s.slug)).toBe(false);
    expect(warnings[0]).toMatch(/test-fm.*missing/);
  });
});

describe("dates", () => {
  const first = build([entry("a"), entry("b")]).directory;
  const old: Directory = JSON.parse(JSON.stringify(first).replaceAll(TODAY, EARLIER));

  it("stay as they are when only plays and votes have changed", () => {
    const { directory } = build([entry("a", { votes: 5 }), entry("b", { clickcount: 12 })].reverse(), [], [], old);
    expect(directory.syncedAt).toBe(TODAY);
    expect(directory.stations.map((s) => s.updated)).toEqual([EARLIER, EARLIER]);
  });
  it("move when a fact has changed", () => {
    const { directory } = build([entry("a", { bitrate: 64 }), entry("b")], [], [], old);
    expect(Object.fromEntries(directory.stations.map((s) => [s.id, s.updated]))).toEqual({ a: TODAY, b: EARLIER });
    expect(directory.countries.KE.updated).toBe(EARLIER);
  });
  it("move for a country when its list has changed", () => {
    const { directory } = build([entry("a"), entry("b"), entry("c")], [], [], old);
    expect(directory.countries.KE.updated).toBe(TODAY);
    expect(directory.countries.TZ.updated).toBe(EARLIER);
  });
});

describe("holiday stations", () => {
  const pick: HolidayPick = { id: "xmas", code: "KE", name: "Krismasi FM", why: "Because." };

  it("are kept for their own page and stay out of the lists", () => {
    const { directory } = build([entry("a"), entry("xmas", { name: "KRISMASI", tags: "christmas" }), entry("b", { name: "Christmas Hits" })], [], [pick]);
    expect(names(directory)).toEqual(["Station a"]);
    expect(directory.stations.find((s) => s.id === "xmas")?.name).toBe("Krismasi FM");
  });
  it("are remembered in summer, when they are off the air", () => {
    const winter = build([entry("xmas")], [], [pick]).directory;
    expect(build([entry("a")], [], [pick], winter).directory.stations.map((s) => s.id)).toContain("xmas");
    expect(build([entry("a")], [], [pick]).warnings[0]).toMatch(/Krismasi FM/);
  });
});

describe("the file", () => {
  it("holds everything and has a line for every station", () => {
    const { directory } = build([entry("a"), entry("b")], [note("a")]);
    const file = serialize(directory);
    expect(JSON.parse(file)).toEqual(JSON.parse(JSON.stringify(directory)));
    expect(file.split("\n").filter((line) => line.includes('"stream"'))).toHaveLength(2);
  });
});
