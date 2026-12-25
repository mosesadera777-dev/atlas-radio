import { describe, expect, it } from "vitest";
import { publicUrl } from "../../worker/guard";

describe("publicUrl", () => {
  it("lets public streams through", () => {
    for (const ok of [
      "https://stream.kbc.co.ke/radio",
      "http://ice1.somewhere.com:8000/groove-128-mp3",
      "https://1.2.3.4:8443/live;stream.mp3",
      "https://[2606:4700::1111]/x",
      "https://radio.co/s1/listen",
    ]) {
      expect(publicUrl(ok)?.href, ok).toBeTruthy();
    }
  });
  it("refuses everything that is not a public web server", () => {
    for (const bad of [
      "",
      "not a url",
      "ftp://x.com/a",
      "file:///etc/passwd",
      "javascript:alert(1)",
      "https://user:pass@x.com/",
      "http://localhost:8000/",
      "http://localhost./",
      "http://127.0.0.1/",
      "http://0x7f.1/",
      "http://2130706433/",
      "http://017700000001/",
      "http://10.1.2.3/",
      "http://172.16.0.1/",
      "http://192.168.1.1/",
      "http://169.254.169.254/latest/meta-data",
      "http://100.64.0.1/",
      "http://0.0.0.0/",
      "http://224.0.0.1/",
      "http://[::1]/",
      "http://[::ffff:127.0.0.1]/",
      "http://[::ffff:10.0.0.1]/",
      "http://[fc00::1]/",
      "http://[fe80::1]/",
      "http://[2002:7f00:1::]/",
      "http://router/",
      "http://db.internal/",
      "http://printer.local/",
      "https://x.com:22/",
      "https://x.com:6379/",
      `https://x.com/${"a".repeat(2100)}`,
    ]) {
      expect(publicUrl(bad), bad).toBeNull();
    }
  });
  it("never calls the site itself", () => {
    expect(publicUrl("https://atlas-radio.com/api/now-playing", undefined, "atlas-radio.com")).toBeNull();
    expect(publicUrl("https://www.atlas-radio.com/", undefined, "atlas-radio.com")).toBeNull();
    expect(publicUrl("https://notatlas-radio.com/x", undefined, "atlas-radio.com")).not.toBeNull();
  });
});
