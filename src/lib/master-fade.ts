// One shared "fade" multiplier (0 to 1). The sleep timer lowers it, the wake-up
// alarm raises it, and both the radio and the ambience mixer follow it.

type Listener = (fade: number) => void;

let fade = 1;
const listeners = new Set<Listener>();

export function getFade(): number {
  return fade;
}

export function setFade(next: number) {
  const value = Math.min(1, Math.max(0, next));
  if (value === fade) return;
  fade = value;
  listeners.forEach((l) => l(fade));
}

export function onFade(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
