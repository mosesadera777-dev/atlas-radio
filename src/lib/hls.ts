const HLS_TYPE = "application/vnd.apple.mpegurl";

export const isHlsAddress = (url: string): boolean => /\.m3u8(\?|#|$)/i.test(url);

/** What the browser says about itself. */
export const claimsHls = (audio: HTMLAudioElement): boolean => audio.canPlayType(HLS_TYPE) !== "";

/**
 * Whether to hand an HLS address straight to the browser. Safari's own player
 * is the best choice there. Newer versions of Chrome claim HLS as well, but
 * give up on segments that are plain MP3 files, so hls.js goes first there.
 */
export const prefersOwnHls = (audio: HTMLAudioElement): boolean => /^Apple/.test(navigator.vendor) && claimsHls(audio);
