/*
 * ICY metadata, the way Shoutcast and Icecast servers send song titles: after
 * every `metaint` bytes of audio comes one length byte, and then 16 times that
 * many bytes of text such as StreamTitle='Artist - Title';StreamUrl='';
 */
const MAX_BYTES = 400_000;
const MAX_BLOCKS = 3;

/** Bytes of text to a string. Stations use UTF-8 or whatever their playout software grew up with. */
export function decodeText(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    /* not UTF-8 */
  }
  // In Cyrillic encodings every letter is a high byte, so whole words consist of
  // them. In Western ones a high byte is an accent among plain letters.
  let cyrillic = 0;
  let western = 0;
  let high = 0;
  let plain = 0;
  for (let i = 0; i <= bytes.length; i++) {
    const b = bytes[i] ?? 0;
    if (b >= 0xc0) high++;
    else if ((b | 32) >= 0x61 && (b | 32) <= 0x7a) plain++;
    else {
      if (high > 1 && plain === 0) cyrillic += high;
      else if (high > 0 && plain > 0) western += high + plain;
      high = plain = 0;
    }
  }
  return new TextDecoder(cyrillic > western ? "windows-1251" : "windows-1252").decode(bytes);
}

export interface IcyFields {
  title: string;
  url: string;
}

/** Titles may contain quotes and semicolons, so the value ends only where the next field starts. */
export function parseIcy(text: string): IcyFields {
  const clean = text.replace(/\0+$/, "");
  const field = (name: string) =>
    new RegExp(`${name}='(.*?)';?\\s*(?=$|[A-Za-z][\\w-]*=')`, "s").exec(clean)?.[1].trim() ?? "";
  return { title: field("StreamTitle"), url: field("StreamUrl") };
}

/** Reads audio until a metadata block names something. Null when the station sends no titles. */
export async function readIcy(body: ReadableStream<Uint8Array>, metaint: number): Promise<IcyFields | null> {
  if (!Number.isInteger(metaint) || metaint < 1 || metaint > MAX_BYTES / 2) {
    body.cancel().catch(() => {});
    return null;
  }
  const reader = body.getReader();
  let audio = metaint; // audio bytes before the next length byte
  let block: Uint8Array | null = null;
  let filled = 0;
  let blocks = 0;
  let seen = 0;

  try {
    while (seen < MAX_BYTES && blocks < MAX_BLOCKS) {
      const { done, value } = await reader.read();
      if (done) return null;
      seen += value.length;

      for (let i = 0; i < value.length && blocks < MAX_BLOCKS; ) {
        if (audio > 0) {
          const n = Math.min(audio, value.length - i);
          audio -= n;
          i += n;
        } else if (block === null) {
          const size = value[i++] * 16;
          if (size > 0) {
            block = new Uint8Array(size);
            filled = 0;
          } else {
            blocks++;
            audio = metaint;
          }
        } else {
          const n = Math.min(block.length - filled, value.length - i);
          block.set(value.subarray(i, i + n), filled);
          filled += n;
          i += n;
          if (filled === block.length) {
            const fields = parseIcy(decodeText(block));
            if (fields.title) return fields;
            blocks++;
            block = null;
            audio = metaint;
          }
        }
      }
    }
    return null;
  } finally {
    reader.cancel().catch(() => {}); // hang up on the station
  }
}
