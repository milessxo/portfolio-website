import { StoryReturnLink } from "@/components/StoryReturnLink";

export default function NotFound() {
  return (
    <main id="main-content" className="not-found">
      <p className="eyebrow">404 / Lost in the fog</p>
      <h1>This page wandered off.</h1>
      <p>The useful bits are still waiting back at the portfolio.</p>
      <div>
        <StoryReturnLink className="button button--solid" chapter="home">
          Return home
        </StoryReturnLink>
        <StoryReturnLink className="text-link" chapter="projects">
          View projects
        </StoryReturnLink>
      </div>
    </main>
  );
}
