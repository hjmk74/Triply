function Footer() {
  const backToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  };

  return (
    <footer className="triply-footer relative mt-auto border-t border-slate-200 bg-slate-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
        <div className="text-center md:text-left">
          <p className="text-base font-bold tracking-tight text-slate-800">
            © {new Date().getFullYear()} All rights reserved.
          </p>
          <p className="mt-1 text-sm text-slate-400">Made for the love of exploring.</p>
        </div>

        <p className="flex items-center justify-center gap-2.5 text-sm font-medium text-slate-400">
          <svg viewBox="0 0 24 24" className="h-5 w-5 text-sky-600" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3.5 12h17M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
          </svg>
          <span>Somewhere, something amazing is waiting.</span>
        </p>

        <button
          type="button"
          onClick={backToTop}
          className="triply-back-to-top inline-flex min-h-12 items-center justify-center gap-3 self-center rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:text-blue-700 hover:shadow-md md:self-auto"
        >
          Back to top
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
        </button>
      </div>
    </footer>
  );
}

export default Footer;
