import { useEffect, useRef, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { COUPLE } from '../data/weddingData';

type CardTheme = 'wine' | 'ivory' | 'bronze';

interface ThemePalette {
  label: string;
  bgTop: string;
  bgBottom: string;
  outerBorder: string;
  innerBorder: string;
  accent: string;
  heading: string;
  body: string;
  muted: string;
  medallionFill: string;
}

const THEMES: Record<CardTheme, ThemePalette> = {
  wine: {
    label: 'Royal Wine',
    bgTop: '#4B171C',
    bgBottom: '#2B0F13',
    outerBorder: '#D9BE86',
    innerBorder: 'rgba(217, 190, 134, 0.5)',
    accent: '#E9D7B1',
    heading: '#F8ECD4',
    body: '#E8D7BC',
    muted: '#CBB187',
    medallionFill: '#3D1317',
  },
  ivory: {
    label: 'Ivory Parchment',
    bgTop: '#FFFDF8',
    bgBottom: '#F1E5CE',
    outerBorder: '#9D7331',
    innerBorder: 'rgba(157, 115, 49, 0.42)',
    accent: '#856026',
    heading: '#4B171C',
    body: '#4A382E',
    muted: '#735B49',
    medallionFill: '#FAF3E5',
  },
  bronze: {
    label: 'Antique Bronze',
    bgTop: '#332218',
    bgBottom: '#1F140E',
    outerBorder: '#DFC58E',
    innerBorder: 'rgba(223, 197, 142, 0.48)',
    accent: '#E7CFA0',
    heading: '#FAF0DC',
    body: '#E5D3B3',
    muted: '#C4AE88',
    medallionFill: '#291B13',
  },
};

function drawInvitationCard(canvas: HTMLCanvasElement, themeKey: CardTheme) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = 1200;
  const h = 1600;
  canvas.width = w;
  canvas.height = h;

  const t = THEMES[themeKey];

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, t.bgTop);
  grad.addColorStop(1, t.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle radial highlight
  const glow = ctx.createRadialGradient(w / 2, h * 0.36, 40, w / 2, h * 0.36, 620);
  glow.addColorStop(0, themeKey === 'ivory' ? 'rgba(255,255,255,0.65)' : 'rgba(217,190,134,0.12)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Outer borders
  ctx.strokeStyle = t.outerBorder;
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  ctx.strokeStyle = t.innerBorder;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(72, 72, w - 144, h - 144);

  // Decorative temple arch line
  ctx.beginPath();
  ctx.moveTo(132, h - 132);
  ctx.lineTo(132, 430);
  ctx.bezierCurveTo(132, 230, 320, 145, w / 2, 118);
  ctx.bezierCurveTo(w - 320, 145, w - 132, 230, w - 132, 430);
  ctx.lineTo(w - 132, h - 132);
  ctx.strokeStyle = t.innerBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Corner diamonds
  const corners: [number, number][] = [
    [72, 72],
    [w - 72, 72],
    [72, h - 72],
    [w - 72, h - 72],
  ];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = t.outerBorder;
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Sacred Om
  ctx.fillStyle = t.accent;
  ctx.font = '500 58px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('ॐ', w / 2, 215);

  // Invocation subtitle
  ctx.fillStyle = t.muted;
  ctx.font = '500 22px "Noto Serif Tamil", serif';
  ctx.fillText('ஶ்ரீ வைத்தியநாத சுவாமி · தையல்நாயகி அம்மன் துணை', w / 2, 282);

  // Kicker
  ctx.fillStyle = t.accent;
  ctx.font = '600 22px "Manrope", sans-serif';
  ctx.fillText('WEDDING INVITATION · திருமண அழைப்பிதழ்', w / 2, 355);

  // Fine rule
  ctx.beginPath();
  ctx.moveTo(w / 2 - 140, 398);
  ctx.lineTo(w / 2 + 140, 398);
  ctx.strokeStyle = t.outerBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Monogram medallion
  ctx.beginPath();
  ctx.arc(w / 2, 515, 76, 0, Math.PI * 2);
  ctx.fillStyle = t.medallionFill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = t.outerBorder;
  ctx.stroke();

  ctx.fillStyle = t.heading;
  ctx.font = '600 56px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('S & K', w / 2, 518);

  // Groom
  ctx.fillStyle = t.heading;
  ctx.font = '600 76px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(COUPLE.groom.name, w / 2, 680);

  ctx.fillStyle = t.muted;
  ctx.font = '500 24px "Manrope", sans-serif';
  ctx.fillText(`${COUPLE.groom.qualification} · ${COUPLE.groom.professionEnglish}`, w / 2, 738);

  // Connector
  ctx.fillStyle = t.accent;
  ctx.font = 'italic 38px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('weds', w / 2, 804);

  // Bride
  ctx.fillStyle = t.heading;
  ctx.font = '600 76px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(COUPLE.bride.name, w / 2, 882);

  ctx.fillStyle = t.muted;
  ctx.font = '500 24px "Manrope", sans-serif';
  ctx.fillText(`${COUPLE.bride.qualification} · ${COUPLE.bride.professionEnglish}`, w / 2, 940);

  // Ornament line
  ctx.beginPath();
  ctx.moveTo(w / 2 - 220, 1018);
  ctx.lineTo(w / 2 + 220, 1018);
  ctx.strokeStyle = t.innerBorder;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Date & Muhurtham
  ctx.fillStyle = t.accent;
  ctx.font = '600 24px "Manrope", sans-serif';
  ctx.fillText('THURSDAY · PARABHAVA YEAR, THAI 28', w / 2, 1086);

  ctx.fillStyle = t.heading;
  ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('11 February 2027', w / 2, 1152);

  ctx.fillStyle = t.body;
  ctx.font = '500 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Muhurtham · 9:00 – 10:30 AM  (Mesha Lagnam)', w / 2, 1212);

  // Venue
  ctx.fillStyle = t.body;
  ctx.font = '600 24px "Manrope", sans-serif';
  ctx.fillText('Arulmigu Sri Vadaveedhi Subramaniya Swamy Temple', w / 2, 1296);

  ctx.fillStyle = t.muted;
  ctx.font = '400 22px "Manrope", sans-serif';
  ctx.fillText('Vada Veedhi, Tiruvannamalai', w / 2, 1338);

  // Pen Azhaippu note
  ctx.beginPath();
  ctx.moveTo(w / 2 - 120, 1392);
  ctx.lineTo(w / 2 + 120, 1392);
  ctx.strokeStyle = t.innerBorder;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = t.muted;
  ctx.font = '400 20px "Manrope", sans-serif';
  ctx.fillText('Pen Azhaippu · 10 February 2027, 7:00 PM · Sri Mahalakshmi Mahal (A/C)', w / 2, 1438);

  ctx.fillStyle = t.accent;
  ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Your presence and blessings are our greatest gift', w / 2, 1490);
}

export function InvitationKeepsake() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [view, setView] = useState<'official' | CardTheme>('official');
  const [downloaded, setDownloaded] = useState(false);
  const [officialError, setOfficialError] = useState(false);

  const activeTheme: CardTheme = view === 'official' ? 'wine' : view;

  useEffect(() => {
    if (view === 'official') return;
    const render = () => {
      if (canvasRef.current) {
        drawInvitationCard(canvasRef.current, activeTheme);
      }
    };
    render();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(render).catch(() => {});
    }
  }, [view, activeTheme]);

  const handleDownloadCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `Sri-Balaguru-Kamatchi-Invitation-${activeTheme}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <div className="flex flex-col items-center">
      {/* View & palette selector */}
      <div
        className="inline-flex flex-wrap justify-center items-center gap-1 p-1 bg-cream-200 border border-gold-300/70 rounded-md mb-8 no-print"
        role="tablist"
        aria-label="Invitation artwork style"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === 'official'}
          onClick={() => setView('official')}
          className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            view === 'official'
              ? 'bg-wine-800 text-cream-50 shadow-sm'
              : 'text-ink-700 hover:text-wine-800'
          }`}
        >
          Official Artwork
        </button>
        {(Object.keys(THEMES) as CardTheme[]).map((key) => {
          const active = view === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setView(key)}
              className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-wine-800 text-cream-50 shadow-sm'
                  : 'text-ink-700 hover:text-wine-800'
              }`}
            >
              {THEMES[key].label}
            </button>
          );
        })}
      </div>

      {/* Archival framed preview */}
      <div className="w-full max-w-[500px] bg-cream-50 p-3 sm:p-4 border border-gold-300 shadow-[0_24px_60px_-24px_rgba(75,23,28,0.28)]">
        {view === 'official' && !officialError ? (
          <img
            src="/images/invitation-artwork.png"
            alt="Luxury wedding invitation artwork for D.K. Sri Balaguru and K. Kamatchi"
            referrerPolicy="no-referrer"
            onError={() => {
              setOfficialError(true);
              setView('wine');
            }}
            className="w-full h-auto block border border-gold-200"
          />
        ) : (
          <canvas
            ref={canvasRef}
            className="w-full h-auto block"
            aria-label="Printable keepsake wedding invitation card for D.K. Sri Balaguru and K. Kamatchi"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 mt-8 no-print">
        {view === 'official' && !officialError ? (
          <a
            href="/images/invitation-artwork.png"
            download="Sri-Balaguru-Kamatchi-Wedding-Invitation.png"
            className="inline-flex items-center gap-2 px-6 py-3 bg-wine-800 text-cream-50 text-xs font-medium tracking-[0.14em] uppercase hover:bg-wine-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Save Invitation Artwork
          </a>
        ) : (
          <button
            type="button"
            onClick={handleDownloadCanvas}
            className="inline-flex items-center gap-2 px-6 py-3 bg-wine-800 text-cream-50 text-xs font-medium tracking-[0.14em] uppercase hover:bg-wine-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            {downloaded ? 'Saved Invitation PNG' : 'Save Invitation Artwork'}
          </button>
        )}
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-6 py-3 border border-gold-600 text-wine-800 text-xs font-medium tracking-[0.14em] uppercase hover:bg-cream-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          Print Invitation
        </button>
      </div>
    </div>
  );
}
