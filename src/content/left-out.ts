/**
 * Radio Browser entries that this site never shows, neither in its lists nor in
 * its search: some play a different station than their name says, others can be
 * added here when a station asks to be removed. If it has a page, delete its
 * note in src/content/stations as well.
 */
export const LEFT_OUT: ReadonlySet<string> = new Set([
  "52d7a2a6-6613-4f05-ac3f-bea01ccbe951", // Virgin Radio Dubai plays Virgin Radio UK
  "f4556a0b-054d-4fbb-8436-aa05d2f2f7f2", // Dubai Eye 103.8 plays U105 from Belfast
  "f995387e-c4a6-4cbb-bfcc-b078bb1ab477", // Radio Mango is a jingle, not a stream
  "1f8772ff-bb21-4e7e-a0c6-1c9606e7e8f4", // Radio Svoboda in Ukraine plays the Russian service
]);
