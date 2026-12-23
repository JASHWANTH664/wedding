import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CalendarPlus,
  Check,
  Copy,
  MapPin,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import {
  COUPLE,
  EXTENDED_FAMILY,
  FAMILIES,
  INVITATION_TEXT,
  INVOCATION,
  LanguageMode,
  PANCHANGAM_DETAILS,
  WEDDING_EVENTS,
  WITH_AFFECTION,
} from './data/weddingData';
import { CountdownBand } from './components/CountdownBand';
import { InvitationKeepsake } from './components/InvitationKeepsake';
import { RsvpSection } from './components/RsvpSection';
import { CoupleCrestIllustration, GoldRule, LotusDivider } from './components/TempleMotifs';
import { downloadIcs, getGoogleCalendarUrl } from './utils/calendar';

const NAV_LINKS = [
  { href: '#invitation', label: 'Invitation' },
  { href: '#couple', label: 'The Couple' },
  { href: '#events', label: 'Events' },
  { href: '#families', label: 'Families' },
  { href: '#keepsake', label: 'Keepsake' },
];

export default function App() {
  const [language, setLanguage] = useState<LanguageMode>('bilingual');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [coupleImgError, setCoupleImgError] = useState(false);

  useEffect(() => {
    const updateProgress = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      setScrollProgress(ratio);
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  const handleCopyAddress = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 text-ink-900">
      {/* Top Navigation Bar — 3-zone contract */}
      <header className="sticky top-0 z-30 bg-cream-100/95 backdrop-blur-md border-b border-gold-500/25">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-wide text-wine-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
          >
            S ♥ K
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-xs font-medium tracking-[0.12em] uppercase text-ink-700"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-wine-800 transition-colors underline-offset-4 hover:underline whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary action (+ mobile menu toggle on small screens) */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#rsvp"
              className="px-5 py-2 bg-wine-800 text-cream-50 text-xs font-medium tracking-[0.14em] uppercase hover:bg-wine-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
            >
              RSVP
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="md:hidden p-2 text-wine-800 hover:bg-cream-200 transition-colors cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Reading depth hairline */}
        <div className="h-[2px] w-full bg-gold-300/25 overflow-hidden" aria-hidden="true">
          <div
            className="h-full bg-gold-600 origin-left transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden bg-cream-50 border-b border-gold-300/60 px-6 py-4 flex flex-col gap-3"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 text-sm font-medium text-ink-700 hover:text-wine-800 border-b border-gold-200/70 last:border-b-0"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="top">
        {/* Hero Marquee */}
        <section className="relative paper-grain min-h-[calc(100svh-4rem)] flex items-center justify-center px-6 py-16 sm:py-24 overflow-hidden">
          {/* Outer hairline frame */}
          <div
            className="pointer-events-none absolute inset-4 sm:inset-7 lg:inset-10 border border-gold-500/40"
            aria-hidden="true"
          >
            <div className="absolute inset-1.5 border border-gold-500/22" />
            {/* Corner ornaments */}
            <svg
              className="absolute -top-px -left-px w-8 h-8 text-gold-600"
              viewBox="0 0 32 32"
              fill="none"
            >
              <path d="M1 31V1H31" stroke="currentColor" strokeWidth="1.4" />
              <path d="M6 16C6 10 10 6 16 6" stroke="currentColor" strokeWidth="1" />
            </svg>
            <svg
              className="absolute -top-px -right-px w-8 h-8 text-gold-600"
              viewBox="0 0 32 32"
              fill="none"
            >
              <path d="M31 31V1H1" stroke="currentColor" strokeWidth="1.4" />
              <path d="M26 16C26 10 22 6 16 6" stroke="currentColor" strokeWidth="1" />
            </svg>
            <svg
              className="absolute -bottom-px -left-px w-8 h-8 text-gold-600"
              viewBox="0 0 32 32"
              fill="none"
            >
              <path d="M1 1V31H31" stroke="currentColor" strokeWidth="1.4" />
              <path d="M6 16C6 22 10 26 16 26" stroke="currentColor" strokeWidth="1" />
            </svg>
            <svg
              className="absolute -bottom-px -right-px w-8 h-8 text-gold-600"
              viewBox="0 0 32 32"
              fill="none"
            >
              <path d="M31 1V31H1" stroke="currentColor" strokeWidth="1.4" />
              <path d="M26 16C26 22 22 26 16 26" stroke="currentColor" strokeWidth="1" />
            </svg>
          </div>

          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <p className="font-display text-4xl sm:text-5xl text-gold-600 leading-none" aria-hidden="true">
              ॐ
            </p>
            <p className="mt-5 text-xs tracking-[0.28em] uppercase text-gold-700">
              With the blessings of the divine
            </p>
            <p className="mt-2 font-tamil text-sm text-ink-700">
              திருமண அழைப்பிதழ் · Wedding Invitation
            </p>

            <h1 className="mt-8 sm:mt-10 font-display font-semibold text-wine-800 tracking-tight leading-[1.02]">
              <span className="block text-[clamp(2.5rem,6.5vw,4.9rem)]">
                {COUPLE.groom.name}
              </span>
              <span className="block my-3 sm:my-4 font-display italic font-normal text-2xl sm:text-3xl text-gold-700 tracking-[0.18em]">
                — weds —
              </span>
              <span className="block text-[clamp(2.5rem,6.5vw,4.9rem)]">
                {COUPLE.bride.name}
              </span>
            </h1>

            <GoldRule className="my-8" />

            <p className="font-display text-2xl sm:text-3xl font-medium text-wine-800 tracking-[0.06em]">
              11 February 2027 · Thursday
            </p>
            <p className="mt-2 font-display text-xl text-ink-700 tabular-nums">
              9:00 – 10:30 AM · Mesha Lagnam
            </p>
            <p className="mt-3 text-xs tracking-[0.18em] uppercase text-ink-500">
              Vada Veedhi Sri Subramaniya Swamy Temple · Tiruvannamalai
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <a
                href="#invitation"
                className="px-7 py-3.5 bg-wine-800 text-cream-50 text-xs font-medium tracking-[0.16em] uppercase hover:bg-wine-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
              >
                Enter the Invitation
              </a>
              <button
                type="button"
                onClick={() => downloadIcs(WEDDING_EVENTS)}
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-gold-600 text-wine-800 text-xs font-medium tracking-[0.14em] uppercase hover:bg-cream-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
              >
                <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                Save the Date
              </button>
            </div>
          </div>
        </section>

        {/* Sacred Invocation Band */}
        <section
          aria-label="Divine blessings"
          className="bg-wine-800 text-cream-100 py-14 sm:py-16 px-6 text-center border-y border-gold-500/40"
        >
          <div className="max-w-3xl mx-auto">
            <p className="font-tamil text-2xl text-gold-300 mb-3">{INVOCATION.omTamil}</p>
            {language !== 'en' && (
              <div className="font-tamil text-lg sm:text-xl leading-loose text-cream-50">
                {INVOCATION.tamilLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            )}
            <LotusDivider light className="my-5" />
            {language !== 'ta' && (
              <div className="font-display italic text-lg sm:text-xl leading-relaxed text-gold-200">
                {INVOCATION.englishLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Our Invitation & Panchangam Ledger */}
        <section id="invitation" className="py-20 sm:py-28 px-6 bg-cream-100">
          <div className="max-w-5xl mx-auto">
            <div className="text-center">
              <p className="text-xs tracking-[0.26em] uppercase text-gold-700">
                A promise, a prayer, a new beginning
              </p>
              <h2 className="mt-3 text-4xl sm:text-5xl font-medium text-wine-800">
                Our Invitation
              </h2>

              {/* Interactive language focus toggle */}
              <div className="mt-7 inline-flex items-center gap-1 p-1 bg-cream-200 border border-gold-300/70 rounded-md no-print">
                {(
                  [
                    { id: 'bilingual', label: 'Bilingual' },
                    { id: 'ta', label: 'தமிழ்' },
                    { id: 'en', label: 'English' },
                  ] as const
                ).map((item) => {
                  const active = language === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLanguage(item.id)}
                      aria-pressed={active}
                      className={`px-4 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-wine-800 text-cream-50'
                          : 'text-ink-700 hover:text-wine-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-12 max-w-2xl mx-auto text-center space-y-6">
              {language !== 'en' && (
                <p className="font-tamil text-base sm:text-lg leading-[2] text-ink-900">
                  {INVITATION_TEXT.tamil}
                </p>
              )}
              {language === 'bilingual' && <GoldRule />}
              {language !== 'ta' && (
                <p className="text-base leading-[1.9] text-ink-700">
                  {INVITATION_TEXT.english}
                </p>
              )}
            </div>

            {/* Panchangam & Muhurtham hairline ledger */}
            <div className="mt-16 max-w-3xl mx-auto border-t border-gold-500/40 pt-10">
              <p className="text-center text-xs tracking-[0.24em] uppercase text-gold-700 mb-6">
                Panchangam &amp; Muhurtham Details
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 border-t border-gold-300/60">
                {PANCHANGAM_DETAILS.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-baseline justify-between gap-4 py-3.5 border-b border-gold-300/60"
                  >
                    <dt className="text-xs tracking-[0.14em] uppercase text-ink-500 shrink-0">
                      {item.label}
                    </dt>
                    <dd className="text-sm font-medium text-ink-900 text-right tabular-nums">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* The Couple */}
        <section id="couple" className="py-20 sm:py-28 px-6 bg-cream-50 border-t border-gold-300/45">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-14">
              <p className="text-xs tracking-[0.26em] uppercase text-gold-700">
                Two hearts · Two families · One bond
              </p>
              <h2 className="mt-3 text-4xl sm:text-5xl font-medium text-wine-800">
                The Couple
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <div className="lg:col-span-5">
                {coupleImgError ? (
                  <CoupleCrestIllustration />
                ) : (
                  <figure className="mx-auto w-full max-w-[460px] lg:max-w-none bg-cream-50 p-3 sm:p-4 border border-gold-300 shadow-[0_24px_60px_-24px_rgba(75,23,28,0.28)]">
                    <div className="overflow-hidden border border-gold-200 bg-cream-100">
                      <img
                        src="/images/couple-portrait.jpeg"
                        alt="Illustrated bride and groom in traditional South Indian wedding attire"
                        referrerPolicy="no-referrer"
                        onError={() => setCoupleImgError(true)}
                        className="w-full h-auto max-h-[650px] object-cover object-top block"
                      />
                    </div>
                    <figcaption className="pt-3 text-center font-display italic text-sm text-ink-500">
                      D.K. Sri Balaguru &amp; K. Kamatchi
                    </figcaption>
                  </figure>
                )}
              </div>

              <div className="lg:col-span-7 space-y-10">
                {/* Groom */}
                <article>
                  <p className="text-xs tracking-[0.22em] uppercase text-gold-700">
                    {COUPLE.groom.roleEnglish}
                    {language !== 'en' ? ` · ${COUPLE.groom.roleTamil}` : ''}
                  </p>
                  <h3 className="mt-2 text-3xl sm:text-4xl font-semibold text-wine-800">
                    {COUPLE.groom.name}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-ink-700">
                    {COUPLE.groom.qualification} · {COUPLE.groom.professionEnglish}
                  </p>
                  {language !== 'en' && (
                    <p className="mt-1 font-tamil text-sm text-ink-500">
                      {COUPLE.groom.professionTamil}
                    </p>
                  )}
                  {language !== 'en' && (
                    <p className="mt-4 font-tamil text-[15px] leading-[1.95] text-ink-700">
                      {COUPLE.groom.bioTamil}
                    </p>
                  )}
                  {language !== 'ta' && (
                    <p className="mt-3 text-sm leading-[1.85] text-ink-700">
                      {COUPLE.groom.bioEnglish}
                    </p>
                  )}
                </article>

                <div className="border-t border-gold-300/80" />

                {/* Bride */}
                <article>
                  <p className="text-xs tracking-[0.22em] uppercase text-gold-700">
                    {COUPLE.bride.roleEnglish}
                    {language !== 'en' ? ` · ${COUPLE.bride.roleTamil}` : ''}
                  </p>
                  <h3 className="mt-2 text-3xl sm:text-4xl font-semibold text-wine-800">
                    {COUPLE.bride.name}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-ink-700">
                    {COUPLE.bride.qualification} · {COUPLE.bride.professionEnglish}
                  </p>
                  {language !== 'en' && (
                    <p className="mt-1 font-tamil text-sm text-ink-500">
                      {COUPLE.bride.professionTamil}
                    </p>
                  )}
                  {language !== 'en' && (
                    <p className="mt-4 font-tamil text-[15px] leading-[1.95] text-ink-700">
                      {COUPLE.bride.bioTamil}
                    </p>
                  )}
                  {language !== 'ta' && (
                    <p className="mt-3 text-sm leading-[1.85] text-ink-700">
                      {COUPLE.bride.bioEnglish}
                    </p>
                  )}
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* Wedding Programme */}
        <section id="events" className="py-20 sm:py-28 px-6 bg-cream-200 border-t border-gold-300/45">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <p className="text-xs tracking-[0.26em] uppercase text-gold-700">
                Join us for the celebrations
              </p>
              <h2 className="mt-3 text-4xl sm:text-5xl font-medium text-wine-800">
                Wedding Programme
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
              {WEDDING_EVENTS.map((event) => {
                const isCopied = copiedId === event.id;
                const fullAddress = `${event.venueName}, ${event.address}`;
                return (
                  <article
                    key={event.id}
                    className="flex flex-col bg-cream-50 border border-gold-300 p-8 sm:p-9"
                  >
                    <p className="text-xs tracking-[0.2em] uppercase text-gold-700">
                      {event.dayLabel}
                    </p>
                    {language !== 'en' && (
                      <p className="mt-3 font-tamil text-xl text-wine-800">
                        {event.tamilTitle}
                      </p>
                    )}
                    <h3 className="mt-1 text-3xl font-semibold text-wine-800 leading-tight">
                      {event.englishTitle}
                    </h3>

                    <div className="my-6 h-px bg-gold-200" />

                    <p className="text-base font-semibold text-ink-900 tabular-nums">
                      {event.time}
                    </p>
                    <p className="mt-3 text-sm font-medium text-ink-900">
                      {event.venueName}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-700">
                      {event.address}
                    </p>

                    <div className="mt-auto pt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-medium tracking-[0.1em] uppercase no-print">
                      <a
                        href={event.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-wine-800 border-b border-gold-600 pb-0.5 hover:text-wine-700 transition-colors whitespace-nowrap shrink-0"
                      >
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        Directions
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>

                      <a
                        href={getGoogleCalendarUrl(event)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-ink-700 hover:text-wine-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                        Google Calendar
                      </a>

                      <button
                        type="button"
                        onClick={() => handleCopyAddress(event.id, fullAddress)}
                        className="inline-flex items-center gap-1.5 text-ink-700 hover:text-wine-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-gold-700" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {isCopied ? 'Copied' : 'Copy Address'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Live Countdown Band */}
        <CountdownBand />

        {/* Families & With Affection */}
        <section id="families" className="py-20 sm:py-28 px-6 bg-cream-100">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <p className="text-xs tracking-[0.26em] uppercase text-gold-700">
                With love from
              </p>
              <h2 className="mt-3 text-4xl sm:text-5xl font-medium text-wine-800">
                Our Families
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
              {FAMILIES.map((family) => (
                <article
                  key={family.id}
                  className="bg-cream-50 border border-gold-300 p-8 sm:p-9 text-center flex flex-col"
                >
                  <p className="text-xs tracking-[0.2em] uppercase text-gold-700">
                    {family.roleEnglish}
                    {language !== 'en' ? ` · ${family.roleTamil}` : ''}
                  </p>
                  <h3 className="mt-3 text-3xl font-semibold text-wine-800">
                    {family.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-700">
                    {family.note}
                  </p>

                  <div className="mt-6 pt-6 border-t border-gold-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-medium text-ink-900 tabular-nums">
                      {family.phones.map((phone) => (
                        <a
                          key={phone.href}
                          href={phone.href}
                          className="inline-flex items-center gap-1.5 hover:text-wine-800 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5 text-gold-700" aria-hidden="true" />
                          {phone.display}
                        </a>
                      ))}
                    </div>
                    <a
                      href={`https://wa.me/${family.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium tracking-[0.14em] uppercase text-wine-800 border-b border-gold-600 pb-0.5 hover:text-wine-700 transition-colors"
                    >
                      WhatsApp
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-20 max-w-2xl mx-auto text-center">
              <p className="text-xs tracking-[0.26em] uppercase text-gold-700">
                Happily inviting
              </p>
              <h3 className="mt-2 text-3xl sm:text-4xl font-medium text-wine-800">
                With Affection
              </h3>
              <ul className="mt-6 space-y-2 text-sm sm:text-base text-ink-700">
                {WITH_AFFECTION.map((person) => (
                  <li key={person}>{person}</li>
                ))}
              </ul>
              <LotusDivider className="my-8" />
              <p className="text-sm leading-loose text-ink-500">{EXTENDED_FAMILY}</p>
            </div>
          </div>
        </section>

        {/* Keepsake Invitation Artwork */}
        <section
          id="keepsake"
          className="py-20 sm:py-28 px-6 bg-cream-50 border-t border-gold-300/45"
        >
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <p className="text-xs tracking-[0.26em] uppercase text-gold-700">
                A keepsake for your heart
              </p>
              <h2 className="mt-3 text-4xl sm:text-5xl font-medium text-wine-800">
                The Invitation Artwork
              </h2>
              <p className="mt-3 text-sm sm:text-base text-ink-700 max-w-xl mx-auto">
                Choose a palette below and save a high-resolution invitation card to print or share with family and friends.
              </p>
            </div>
            <InvitationKeepsake />
          </div>
        </section>

        {/* RSVP */}
        <RsvpSection language={language} />
      </main>

      {/* Footer */}
      <footer className="bg-wine-950 text-cream-200 py-16 px-6 text-center border-t border-gold-500/30">
        <div className="max-w-4xl mx-auto">
          <p className="font-display text-3xl text-gold-300 leading-none" aria-hidden="true">
            ॐ
          </p>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl font-medium text-cream-50">
            D.K. Sri Balaguru ♥ K. Kamatchi
          </h2>
          <p className="mt-2 font-display italic text-lg text-gold-200">
            Come, bless the couple.
          </p>
          <p className="mt-5 text-xs tracking-[0.14em] uppercase text-cream-200/70">
            Crafted with love · A celebration rooted in tradition
          </p>

          <div className="mt-8 pt-6 border-t border-gold-300/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gold-300/90">
            <span>sribalagurukamatchi.web.app · 11 February 2027 · Tiruvannamalai</span>
            <span className="font-display italic text-sm tracking-wide border border-gold-500/45 px-3 py-1 bg-wine-900">
              Made by S Jashwanth
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
