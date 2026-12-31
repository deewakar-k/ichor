import Light from "../light";
import light from "../light.json";
import Installation from "./installation";
import SocialLinks from "./social-links";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-title">
        <Light config={light} className="light" />
        <h1>ichor</h1>
        <SocialLinks />
      </div>
      <p>
        <strong>Make room on your Mac from Terminal.</strong>{" "}
        Run <code>ichor</code> from any folder to see how much space you can
        reclaim from caches and old builds. You approve the list before
        anything moves to Trash.
      </p>
      <Installation />
    </header>
  );
}
