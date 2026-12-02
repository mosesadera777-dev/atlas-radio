import { create } from "zustand";

export type CaptionStatus =
  | "off"
  | "unsupported" // this browser cannot transcribe an audio track
  | "needs-consent" // waiting for the user to accept the privacy note
  | "waiting" // on, but nothing is playing yet
  | "listening"
  | "unreadable" // this station does not allow its audio to be read
  | "downloading" // fetching an on-device language pack
  | "error";

export interface CaptionLine {
  id: number;
  text: string;
  marker?: boolean; // a "station changed" divider rather than speech
}

interface CaptionsState {
  open: boolean; // captions switched on (panel visible)
  consent: boolean; // has accepted the privacy note
  status: CaptionStatus;
  message: string; // detail for errors and notices
  lines: CaptionLine[];
  interim: string; // the sentence still being recognised
  locale: string; // "auto" or a BCP-47 code
  activeLocale: string; // the language actually being listened for
  onDevice: boolean;
  onDeviceAvailable: boolean; // does this browser offer on-device mode at all?
  size: 0 | 1 | 2; // caption text size
}

export const useCaptions = create<CaptionsState>()(() => ({
  open: false,
  consent: false,
  status: "off",
  message: "",
  lines: [],
  interim: "",
  locale: "auto",
  activeLocale: "en-US",
  onDevice: false,
  onDeviceAvailable: false,
  size: 1,
}));
