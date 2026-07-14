export function Footer() {
  return (
    <footer className="border-t border-paper-line mt-auto">
      <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-ink-soft">
        <p>
          Built by{" "}
          {/* TODO: replace with your actual name */}
          <span className="font-medium text-ink">Himanshee</span> — Offer Decoder,
          a CTC breakdown & red-flag tool for fresher offer letters.
        </p>
        <div className="flex gap-4">
          {/* TODO: replace these two hrefs with your real profile URLs before submission */}
          <a
            href="https://github.com/himanshee2"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-paper-line hover:decoration-seal hover:text-seal transition-colors"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/himanshee-ahuja-23160b3ab/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-paper-line hover:decoration-seal hover:text-seal transition-colors"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
