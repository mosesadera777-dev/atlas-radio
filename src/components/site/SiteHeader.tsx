import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import InstallButton from "@/components/InstallButton";
import TeleportButton from "@/components/TeleportButton";
import ToolsPopover from "@/components/ToolsPopover";
import { BROWSE_NAV } from "@/config/nav";
import DisplayMenu from "./DisplayMenu";
import NavLink from "./NavLink";
import SiteMenu from "./SiteMenu";

export default function SiteHeader() {
  return (
    <header className="site-header relative z-30 border-b border-line bg-bg pt-safe lg:sticky lg:top-0">
      <div className="shell flex h-16 items-center gap-2">
        <Link href="/" aria-label="Atlas Radio, home" className="mr-auto rounded-sm lg:mr-6">
          <Logo />
        </Link>
        <nav aria-label="Main" className="mr-auto hidden h-full items-stretch lg:flex">
          {BROWSE_NAV.map((item) => (
            <NavLink key={item.href} href={item.href}>
              {item.label}
            </NavLink>
          ))}
          <NavLink href="/how-it-works">How it works</NavLink>
          <NavLink href="/about">About</NavLink>
        </nav>
        <InstallButton />
        <ToolsPopover placement="below" />
        <TeleportButton />
        <DisplayMenu />
        <SiteMenu />
      </div>
    </header>
  );
}
