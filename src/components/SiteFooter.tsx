import Link from "next/link";
import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    <footer>
      <div>
        <p><strong>ASY</strong> © {new Date().getFullYear()}</p>
        <p className="footer-note">Built around design, development, and curiosity.</p>
      </div>
      <nav aria-label="Footer navigation">
        <Link href="/#home">Top</Link>
        <Link href="/#projects">Work</Link>
        <a href={`mailto:${profile.email}`}>Contact</a>
      </nav>
    </footer>
  );
}
