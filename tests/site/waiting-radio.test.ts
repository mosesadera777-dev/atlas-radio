import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Station } from "@/types/station";

vi.mock("@/lib/radio-api", () => ({ resolveStream: async () => null }));

/** As much of a browser as the radio needs. */
class Sound extends EventTarget {
  volume = 1;
  src = "";
  load() {}
  pause() {}
  removeAttribute() {}
  canPlayType() {
    return "";
  }
  async play() {
    this.dispatchEvent(new Event("playing"));
  }
}
vi.stubGlobal("Audio", Sound);
vi.stubGlobal("window", new EventTarget());
vi.stubGlobal("document", { createElement: () => new Sound() });
vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} });

const { holdPlayback, pausePlayback, playStation, stopPlayback, togglePlay } = await import("@/lib/audio-engine");
const { usePlayer } = await import("@/store/player");

const station = { stationuuid: "a", name: "A", url_resolved: "https://example.com/a", hls: 0 } as Station;
const status = () => usePlayer.getState().status;

describe("the radio while the voice of the film speaks", () => {
  beforeEach(() => {
    stopPlayback();
    playStation(station);
    expect(status()).toBe("playing");
  });

  it("waits and then plays on", () => {
    const release = holdPlayback();
    expect(status()).toBe("paused");
    release();
    expect(status()).toBe("playing");
  });
  it("stays off if it was off", () => {
    togglePlay();
    holdPlayback()();
    expect(status()).toBe("paused");
  });
  it("stays off if the sleep timer has run out meanwhile", () => {
    const release = holdPlayback();
    pausePlayback();
    release();
    expect(status()).toBe("paused");
  });
  it("stays off if the listener has closed the player meanwhile", () => {
    const release = holdPlayback();
    stopPlayback();
    release();
    expect(status()).toBe("idle");
  });
  it("leaves a radio alone that the listener has switched on meanwhile", () => {
    const release = holdPlayback();
    playStation({ ...station, stationuuid: "b" });
    release();
    expect(status()).toBe("playing");
    expect(usePlayer.getState().current?.stationuuid).toBe("b");
  });
});
