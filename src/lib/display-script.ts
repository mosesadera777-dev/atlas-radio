import { KNOWN_KEYS } from "./guest";

export const THEME_KEY = "atlas-theme";
export const FESTIVE_KEY = "atlas-festive";
export const SNOW_KEY = "atlas-snow";

/**
 * Runs in <head> before the first paint, so there is no flash of the wrong
 * theme. Keep it in step with lib/display.ts and lib/season.ts: same keys,
 * same rules. It also marks newcomers, see lib/guest.ts.
 */
export const displayScript = `(function(){try{
var s=localStorage,e=document.documentElement,t=s.getItem("${THEME_KEY}")||"system",f=s.getItem("${FESTIVE_KEY}"),d=new Date(),m=d.getMonth();
e.classList.toggle("dark",t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches));
if(f==="on"||(f!=="off"&&(m===11||(m===0&&d.getDate()<=6))))e.dataset.season="festive";
if(!${JSON.stringify(KNOWN_KEYS)}.some(function(k){return s.getItem(k)!==null}))e.dataset.guest="";
}catch(_){}})();`;
