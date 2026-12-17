import NavLinks from "@/components/NavLinks";
import ThemeToggle from "@/components/ThemeToggle";
import { meta } from "@/lib/data";
import { formatDate } from "@/lib/format";

export default function AppHeader() {
  return (
    <header className="app-bar">
      <NavLinks />
      <div className="spacer" />
      <span className="caption">SBA 7(a) loans · data as of {formatDate(meta.asof_date)}</span>
      <ThemeToggle />
    </header>
  );
}
