import Image from "next/image";
import Link from "next/link";
import { profile } from "@/content/profile";
import { StoryChapterLink } from "./StoryChapterLink";
import { StoryReturnLink } from "./StoryReturnLink";

export function SiteFooter({ returnToStory = false }: { returnToStory?: boolean }) {
  const FooterStoryLink = returnToStory ? StoryReturnLink : StoryChapterLink;

  return (
    <footer>
      <div>
        <div className="footer-brand">
          <FooterStoryLink chapter="home" aria-label="Return to the portfolio home">
            <Image
              src="/asy-logo.svg"
              width={36}
              height={36}
              alt="ASY"
              className="footer-brand__logo"
            />
          </FooterStoryLink>
          <span>© {new Date().getFullYear()}</span>
        </div>
        <p className="footer-note">Built around design, development, and curiosity.</p>
      </div>
      <nav aria-label="Footer navigation">
        <FooterStoryLink chapter="home">Top</FooterStoryLink>
        <FooterStoryLink chapter="projects">Work</FooterStoryLink>
        <FooterStoryLink chapter="contact">Contact</FooterStoryLink>
      </nav>
    </footer>
  );
}
