import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const streamUrl = searchParams.get("url");

  if (!streamUrl || !/^https?:\/\//i.test(streamUrl)) {
    return NextResponse.json({ title: null }, { status: 400 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(streamUrl, {
      headers: {
        "Icy-MetaData": "1",
        "User-Agent": "AtlasRadio/1.0",
      },
      signal: controller.signal,
    });

    const metaintHeader = res.headers.get("icy-metaint");
    if (!metaintHeader || !res.body) {
      controller.abort();
      return NextResponse.json({ title: null });
    }

    const metaint = parseInt(metaintHeader, 10);
    if (!Number.isFinite(metaint) || metaint <= 0 || metaint > 262144) {
      controller.abort();
      return NextResponse.json({ title: null });
    }

    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    const needed = metaint + 4096;

    while (totalBytes < needed) {
      const { value, done } = await reader.read();
      if (done || !value) break;
      chunks.push(value);
      totalBytes += value.length;
    }

    controller.abort();

    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }

    if (merged.length <= metaint) {
      return NextResponse.json({ title: null });
    }

    const metaLength = merged[metaint] * 16;
    if (metaLength <= 0 || merged.length < metaint + 1 + metaLength) {
      return NextResponse.json({ title: null });
    }

    const metaBytes = merged.slice(metaint + 1, metaint + 1 + metaLength);
    const metaText = new TextDecoder("utf-8", { fatal: false }).decode(metaBytes);
    const match = metaText.match(/StreamTitle='([^']*)';/i);
    const rawTitle = match?.[1]?.trim() || "";

    if (!rawTitle || rawTitle === "-" || rawTitle.toLowerCase().includes("unknown")) {
      return NextResponse.json({ title: null });
    }

    return NextResponse.json({ title: rawTitle });
  } catch {
    return NextResponse.json({ title: null });
  } finally {
    clearTimeout(timeout);
  }
}
