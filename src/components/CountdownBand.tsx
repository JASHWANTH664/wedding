import { useEffect, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { WEDDING_EVENTS, WEDDING_TARGET_ISO } from '../data/weddingData';
import { downloadIcs } from '../utils/calendar';

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function getCountdown(): CountdownState {
  const target = new Date(WEDDING_TARGET_ISO).getTime();
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
    arrived: diff === 0,
  };
}

export function CountdownBand() {
  const [time, setTime] = useState<CountdownState>(() => getCountdown());

  useEffect(() => {
    const id = window.setInterval(() => setTime(getCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const units = [
    { label: 'Days', value: String(time.days).padStart(2, '0') },
    { label: 'Hours', value: String(time.hours).padStart(2, '0') },
    { label: 'Minutes', value: String(time.minutes).padStart(2, '0') },
    { label: 'Seconds', value: String(time.seconds).padStart(2, '0') },
  ];

  return (
    <section
      className="py-20 sm:py-24 px-6 bg-gradient-to-br from-wine-800 via-wine-900 to-wine-950 text-cream-100"
      aria-labelledby="countdown-heading"
    >
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-xs tracking-[0.26em] uppercase text-gold-300">
          The auspicious day approaches
        </p>
        <h2
          id="countdown-heading"
          className="mt-3 text-4xl sm:text-5xl font-medium text-cream-50"
        >
          Counting the Moments
        </h2>
        <p className="mt-2 font-display italic text-lg text-gold-200">
          Thursday, 11 February 2027 · 9:00 AM IST
        </p>

        {time.arrived ? (
          <p className="mt-10 font-display text-3xl text-gold-200">
            The auspicious Muhurtham has arrived.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {units.map((unit) => (
              <div
                key={unit.label}
                className="py-6 px-3 border border-gold-300/35 bg-wine-950/35"
              >
                <span className="block font-display text-4xl sm:text-5xl font-semibold text-gold-200 tabular-nums leading-none">
                  {unit.value}
                </span>
                <span className="block mt-2 text-xs tracking-[0.2em] uppercase text-cream-200/80">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 no-print">
          <button
            type="button"
            onClick={() => downloadIcs(WEDDING_EVENTS)}
            className="inline-flex items-center gap-2 px-6 py-3 border border-gold-300 text-cream-50 text-xs font-medium tracking-[0.14em] uppercase hover:bg-cream-50/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
          >
            <CalendarPlus className="w-4 h-4" aria-hidden="true" />
            Add Both Events to Calendar
          </button>
        </div>
      </div>
    </section>
  );
}
