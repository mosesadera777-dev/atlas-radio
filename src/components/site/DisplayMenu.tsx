"use client";

import { useRef, useState } from "react";
import { Monitor, Moon, SlidersHorizontal, Snowflake, Sun, TreePine } from "lucide-react";
import { setFestive, setSnow, setTheme } from "@/lib/display";
import { useDismiss } from "@/lib/use-dismiss";
import { useDisplay, type Theme } from "@/store/display";

const THEMES: { value: Theme; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "system", label: "Auto", Icon: Monitor },
  { value: "dark", label: "Dark", Icon: Moon },
];

function Switch({
  label,
  hint,
  Icon,
  on,
  disabled,
  onChange,
}: {
  label: string;
  hint: string;
  Icon: typeof Sun;
  on: boolean;
  disabled?: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className="flex w-full items-center gap-3 py-2 text-left disabled:opacity-45"
    >
      <Icon className="size-5 shrink-0 text-muted" aria-hidden="true" />
      <span className="flex-1">
        <span className="block font-medium leading-tight">{label}</span>
        <span className="block text-sm leading-snug text-muted">{hint}</span>
      </span>
      <span aria-hidden="true" className="well relative h-6 w-11 shrink-0">
        <span
          className={`absolute top-[2px] h-[18px] w-[18px] rounded-sm border border-line-strong transition-[left,background-color] duration-200 ${
            on ? "left-[22px] bg-needle" : "left-[2px] bg-raised"
          }`}
        />
      </span>
    </button>
  );
}

/** Christmas and New Year accents, and the snow that goes with them. */
export function FestiveSwitches() {
  const { festive, snow } = useDisplay();
  return (
    <div className="divide-y divide-line">
      <Switch
        label="Festive season"
        hint="Brass and pine accents for Christmas and New Year"
        Icon={TreePine}
        on={festive}
        onChange={setFestive}
      />
      <Switch
        label="Snowfall"
        hint={festive ? "A light flurry behind the page" : "Needs the festive season to be on"}
        Icon={Snowflake}
        on={festive && snow}
        disabled={!festive}
        onChange={setSnow}
      />
    </div>
  );
}

export function DisplaySettings() {
  const { ready, theme } = useDisplay();
  return (
    <div className="space-y-3">
      <div role="radiogroup" aria-label="Color theme" className="grid grid-cols-3 gap-1.5">
        {THEMES.map(({ value, label, Icon }) => {
          const active = ready && theme === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(value)}
              className={`key px-2 ${active ? "key-on" : ""}`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>
      <div className="border-t border-line">
        <FestiveSwitches />
      </div>
    </div>
  );
}

export default function DisplayMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), box);

  return (
    <div ref={box} className="relative hidden lg:block">
      <button
        type="button"
        className="key key-square"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Display settings"
        title="Display settings"
        onClick={() => setOpen((o) => !o)}
      >
        <SlidersHorizontal className="size-[1.15rem]" aria-hidden="true" />
      </button>
      {open && (
        <div role="dialog" aria-label="Display settings" className="panel rise absolute right-0 top-full z-40 mt-2 w-80 bg-surface p-4 shadow-xl">
          <DisplaySettings />
        </div>
      )}
    </div>
  );
}
