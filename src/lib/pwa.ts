import { noticeFor } from "@/lib/new-icon";
import { usePwa } from "@/store/pwa";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const UPDATE_CHECK_MS = 60 * 60 * 1000;

const set = usePwa.setState;
const get = usePwa.getState;

let hooked = false;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let waitingWorker: ServiceWorker | null = null;
let updateRequested = false;
let reloading = false;

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIosDevice(): boolean {
  const ua = navigator.userAgent;
  return /iP(hone|ad|od)/.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
}

/** While developing, an old worker must never serve stale files. */
async function removeWorkers() {
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((r) => r.unregister()));
    if ("caches" in window) {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith("atlas-")).map((n) => caches.delete(n)));
    }
  } catch {
    /* nothing to clean up */
  }
}

async function registerWorker() {
  try {
    const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });

    // A new version is only offered when an old one is already in control.
    const offer = (worker: ServiceWorker | null) => {
      if (worker && navigator.serviceWorker.controller) {
        waitingWorker = worker;
        set({ updateReady: true });
      }
    };
    offer(registration.waiting);

    registration.addEventListener("updatefound", () => {
      const incoming = registration.installing;
      if (!incoming) return;
      incoming.addEventListener("statechange", () => {
        if (incoming.state === "installed") offer(incoming);
      });
    });

    const check = () => void registration.update().catch(() => {});
    setInterval(check, UPDATE_CHECK_MS);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") check();
    });

    // Reload only when the listener asked for the update. The first install
    // also fires this event, and reloading then would cut off the radio.
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!updateRequested || reloading) return;
      reloading = true;
      window.location.reload();
    });
  } catch (err) {
    console.info("[pwa] service worker not registered:", err);
  }
}

/** Call once when the app starts. */
export function initPwa() {
  if (hooked || typeof window === "undefined") return;
  hooked = true;

  const standalone = isStandalone();
  set({
    installed: standalone,
    isIos: isIosDevice() && !standalone,
    offline: !navigator.onLine,
  });

  if (standalone && isIosDevice()) {
    try {
      set({ iconNotice: noticeFor(localStorage) });
    } catch {
      /* storage blocked: there is nothing to take along */
    }
  }

  window.addEventListener("online", () => set({ offline: false }));
  window.addEventListener("offline", () => set({ offline: true }));

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // keep it, and offer our own button instead
    deferredPrompt = event as BeforeInstallPromptEvent;
    set({ canInstall: true });
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    set({ canInstall: false, installed: true, isIos: false });
  });

  window.matchMedia("(display-mode: standalone)").addEventListener("change", (e) => {
    if (e.matches) set({ installed: true, canInstall: false, isIos: false });
  });

  if (!("serviceWorker" in navigator)) return;

  if (process.env.NODE_ENV !== "production") {
    void removeWorkers();
    return;
  }

  if (document.readyState === "complete") void registerWorker();
  else window.addEventListener("load", () => void registerWorker(), { once: true });
}

/** The Install button: the browser's prompt, or instructions on an iPhone. */
export async function promptInstall() {
  if (deferredPrompt) {
    const event = deferredPrompt;
    deferredPrompt = null; // a prompt can only be used once
    set({ canInstall: false });
    await event.prompt();
    await event.userChoice.catch(() => undefined);
    return;
  }
  if (get().isIos) set({ iosHintOpen: true });
}

export function closeIosHint() {
  set({ iosHintOpen: false });
}

/** Switch to the waiting version. This reloads the page, which pauses the radio. */
export function applyUpdate() {
  updateRequested = true;
  if (waitingWorker) waitingWorker.postMessage({ type: "SKIP_WAITING" });
  else window.location.reload();
}

export function dismissUpdate() {
  set({ updateReady: false });
}
