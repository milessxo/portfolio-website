export default function ProjectLoading() {
  return (
    <main className="case-study case-study--loading" aria-busy="true" aria-label="Loading project case study">
      <div className="case-loading-line case-loading-line--short" />
      <div className="case-loading-line case-loading-line--title" />
      <div className="case-loading-line case-loading-line--summary" />
      <div className="case-loading-preview" />
    </main>
  );
}
