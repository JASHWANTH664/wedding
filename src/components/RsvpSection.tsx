import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  Download,
  ExternalLink,
  Lock,
  LogOut,
  Phone,
  Trash2,
} from 'lucide-react';
import { FAMILIES, LanguageMode } from '../data/weddingData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  HOST_ADMIN_EMAIL,
  OperationType,
} from '../lib/firebase';

const ATTENDANCE_OPTIONS = [
  'Yes, I will attend',
  'Maybe',
  "Sorry, can't come",
] as const;

const SIDE_OPTIONS = ["Groom's side", "Bride's side"] as const;

const EVENT_OPTIONS = [
  'Pen Azhaippu and Wedding',
  'Wedding',
  'Pen Azhaippu',
] as const;

type Attendance = (typeof ATTENDANCE_OPTIONS)[number];
type FamilySide = (typeof SIDE_OPTIONS)[number];
type EventChoice = (typeof EVENT_OPTIONS)[number];
type FilterTab = 'all' | 'attending' | 'maybe' | 'wishes' | 'groom' | 'bride';

interface RsvpEntry {
  id: string;
  name: string;
  attendance: Attendance;
  side: FamilySide;
  guests: number;
  event: EventChoice;
  wishes: string;
  hasPhone: boolean;
  createdAtMs: number;
}

const PHONE_REGEX = /^[0-9+()\-\s]{5,25}$/;

function generateDocId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `rsvp_${Date.now()}_${rand}`;
}

function formatDate(ms: number): string {
  if (!ms) return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

function csvCell(value: string | number): string {
  const str = String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

function buildWhatsAppShareUrl(entry: RsvpEntry, phone: string): string {
  const recipient = entry.side === "Bride's side" ? FAMILIES[1] : FAMILIES[0];
  const msg = [
    'Wedding RSVP — D.K. Sri Balaguru & K. Kamatchi',
    `Name: ${entry.name}`,
    `Mobile: ${phone || 'Not provided'}`,
    `Attendance: ${entry.attendance}`,
    `Side: ${entry.side}`,
    `Guests: ${entry.guests}`,
    `Events: ${entry.event}`,
    `Wishes: ${entry.wishes || '—'}`,
  ].join('\n');
  return `https://wa.me/${recipient.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}

export function RsvpSection({ language }: { language: LanguageMode }) {
  // Guest RSVP form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [attendance, setAttendance] = useState<Attendance>('Yes, I will attend');
  const [side, setSide] = useState<FamilySide>("Groom's side");
  const [guests, setGuests] = useState('1');
  const [eventChoice, setEventChoice] = useState<EventChoice>('Pen Azhaippu and Wedding');
  const [wishes, setWishes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<{ entry: RsvpEntry; phone: string } | null>(null);

  // Admin auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  // Admin-only live responses state
  const [entries, setEntries] = useState<RsvpEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [privatePhones, setPrivatePhones] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === HOST_ADMIN_EMAIL.toLowerCase()
  );

  // Track auth state and capture redirect sign-in results/errors
  useEffect(() => {
    getRedirectResult(auth)
      .then((cred) => {
        if (
          cred?.user &&
          (cred.user.email?.toLowerCase() !== HOST_ADMIN_EMAIL.toLowerCase() ||
            !cred.user.emailVerified)
        ) {
          setAuthMessage(
            `Signed in as ${cred.user.email}. Only ${HOST_ADMIN_EMAIL} can view RSVP responses.`
          );
        }
      })
      .catch((error: unknown) => {
        const code =
          typeof error === 'object' && error !== null && 'code' in error
            ? String((error as { code: unknown }).code)
            : '';
        if (code === 'auth/unauthorized-domain') {
          setAuthMessage(
            `Domain "${window.location.hostname}" is not authorized yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.`
          );
        } else if (code) {
          setAuthMessage(`Sign-in failed (${code}).`);
        }
      });

    if (window.location.hash === '#admin') {
      window.setTimeout(() => {
        document.getElementById('admin-responses')?.scrollIntoView({ behavior: 'smooth' });
      }, 200);
    }

    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setEntries([]);
        setPrivatePhones({});
        setLoadError(null);
      }
    });
  }, []);

  // Only subscribe to RSVPs when verified admin is signed in
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setEntries([]);
      setLoadingEntries(false);
      return;
    }

    setLoadingEntries(true);
    setLoadError(null);
    const path = 'rsvps';
    const q = query(
      collection(db, path),
      where('attendance', 'in', [...ATTENDANCE_OPTIONS]),
      limit(200)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: RsvpEntry[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          const created = data.createdAt as Timestamp | null | undefined;
          return {
            id: snap.id,
            name: String(data.name ?? ''),
            attendance: (data.attendance as Attendance) ?? 'Yes, I will attend',
            side: (data.side as FamilySide) ?? "Groom's side",
            guests: typeof data.guests === 'number' ? data.guests : 1,
            event: (data.event as EventChoice) ?? 'Wedding',
            wishes: String(data.wishes ?? ''),
            hasPhone: Boolean(data.hasPhone),
            createdAtMs:
              created && typeof created.toMillis === 'function'
                ? created.toMillis()
                : Date.now(),
          };
        });
        docs.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setEntries(docs);
        setLoadingEntries(false);
        setLoadError(null);
      },
      (error) => {
        setLoadingEntries(false);
        const msg = error instanceof Error ? error.message : String(error);
        setLoadError(`Unable to load RSVP responses (${msg}).`);
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          // Already logged structured error via handleFirestoreError
        }
      }
    );

    return unsubscribe;
  }, [authReady, isAdmin]);

  // Load private contact numbers exclusively for verified admin
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setPrivatePhones({});
      return;
    }

    let cancelled = false;
    const loadContacts = async () => {
      const path = 'rsvpContacts';
      try {
        const snap = await getDocs(
          query(collection(db, path), where('rsvpId', '!=', ''), limit(200))
        );
        if (cancelled) return;
        const map: Record<string, string> = {};
        snap.docs.forEach((d) => {
          const data = d.data();
          if (typeof data.rsvpId === 'string' && typeof data.phone === 'string') {
            map[data.rsvpId] = data.phone;
          }
        });
        setPrivatePhones(map);
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          // Already logged structured error
        }
      }
    };

    void loadContacts();
    return () => {
      cancelled = true;
    };
  }, [authReady, isAdmin, entries.length]);

  const stats = useMemo(() => {
    let attendingCount = 0;
    let totalAttendingGuests = 0;
    let maybeCount = 0;
    let groomCount = 0;
    let brideCount = 0;
    for (const item of entries) {
      if (item.attendance === 'Yes, I will attend') {
        attendingCount += 1;
        totalAttendingGuests += item.guests;
      } else if (item.attendance === 'Maybe') {
        maybeCount += 1;
      }
      if (item.side === "Groom's side") groomCount += 1;
      else brideCount += 1;
    }
    return {
      totalResponses: entries.length,
      attendingCount,
      totalAttendingGuests,
      maybeCount,
      groomCount,
      brideCount,
    };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    switch (filter) {
      case 'attending':
        return entries.filter((e) => e.attendance === 'Yes, I will attend');
      case 'maybe':
        return entries.filter((e) => e.attendance === 'Maybe');
      case 'wishes':
        return entries.filter((e) => e.wishes.trim().length > 0);
      case 'groom':
        return entries.filter((e) => e.side === "Groom's side");
      case 'bride':
        return entries.filter((e) => e.side === "Bride's side");
      default:
        return entries;
    }
  }, [entries, filter]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = name.trim().slice(0, 80);
    const trimmedPhone = phone.trim().slice(0, 25);
    const trimmedWishes = wishes.trim().slice(0, 500);
    const parsedGuests = Number.parseInt(guests, 10);
    const guestCount = Number.isFinite(parsedGuests)
      ? Math.min(30, Math.max(1, parsedGuests))
      : 1;

    if (trimmedName.length === 0) {
      setFormError('Please enter your name.');
      return;
    }

    if (trimmedPhone.length > 0 && !PHONE_REGEX.test(trimmedPhone)) {
      setFormError('Please enter a valid mobile number (digits, +, spaces, or hyphens).');
      return;
    }

    const rsvpId = generateDocId();
    const hasPhone = trimmedPhone.length > 0;
    const publicPayload = {
      name: trimmedName,
      attendance,
      side,
      guests: guestCount,
      event: eventChoice,
      wishes: trimmedWishes,
      hasPhone,
      createdAt: serverTimestamp(),
    };

    setSubmitting(true);
    try {
      if (hasPhone) {
        const batch = writeBatch(db);
        batch.set(doc(db, 'rsvps', rsvpId), publicPayload);
        batch.set(doc(db, 'rsvpContacts', rsvpId), {
          rsvpId,
          name: trimmedName,
          phone: trimmedPhone,
          createdAt: serverTimestamp(),
        });
        await batch.commit();
      } else {
        await setDoc(doc(db, 'rsvps', rsvpId), publicPayload);
      }

      const confirmed: RsvpEntry = {
        id: rsvpId,
        name: trimmedName,
        attendance,
        side,
        guests: guestCount,
        event: eventChoice,
        wishes: trimmedWishes,
        hasPhone,
        createdAtMs: Date.now(),
      };
      setLastSubmitted({ entry: confirmed, phone: trimmedPhone });
      setName('');
      setPhone('');
      setGuests('1');
      setWishes('');
    } catch (error) {
      setFormError('Could not save your RSVP right now. Please try again.');
      try {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          hasPhone ? `rsvps/${rsvpId} & rsvpContacts/${rsvpId}` : `rsvps/${rsvpId}`
        );
      } catch {
        // Logged via handleFirestoreError
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminSignIn = async () => {
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (
        cred.user.email?.toLowerCase() !== HOST_ADMIN_EMAIL.toLowerCase() ||
        !cred.user.emailVerified
      ) {
        setAuthMessage(
          'Access denied. Only the designated wedding admin can view submitted RSVP responses.'
        );
      }
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      if (code === 'auth/unauthorized-domain') {
        setAuthMessage(
          `Domain "${window.location.hostname}" is not authorized yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthMessage(
          'Your browser blocked the sign-in popup. Allow popups for this site or use Redirect Sign-In below.'
        );
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthMessage('Sign-in window was closed before completing.');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthMessage('Google Sign-In is disabled in Firebase Authentication settings.');
      } else {
        setAuthMessage(`Sign-in failed (${code || 'blocked'}). Try Redirect Sign-In below or check Authorized domains.`);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminRedirectSignIn = async () => {
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      setAuthMessage(
        code === 'auth/unauthorized-domain'
          ? `Domain "${window.location.hostname}" is not authorized yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.`
          : `Redirect sign-in failed (${code || 'error'}).`
      );
      setAuthBusy(false);
    }
  };

  const handleAdminSignOut = async () => {
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      await signOut(auth);
      setEntries([]);
      setPrivatePhones({});
      setConfirmDeleteId(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDeleteEntry = async (entry: RsvpEntry) => {
    if (!isAdmin) return;
    setDeletingId(entry.id);
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'rsvps', entry.id));
      if (entry.hasPhone || privatePhones[entry.id]) {
        batch.delete(doc(db, 'rsvpContacts', entry.id));
      }
      await batch.commit();
      setConfirmDeleteId(null);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `rsvps/${entry.id}`);
      } catch {
        // Logged via handleFirestoreError
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = () => {
    if (!isAdmin || entries.length === 0) return;
    const headers = ['Name', 'Mobile', 'Attendance', 'Side', 'Guests', 'Events', 'Wishes', 'Submitted'];
    const rows = entries.map((entry) => [
      csvCell(entry.name),
      csvCell(privatePhones[entry.id] ?? ''),
      csvCell(entry.attendance),
      csvCell(entry.side),
      csvCell(entry.guests),
      csvCell(entry.event),
      csvCell(entry.wishes),
      csvCell(formatDate(entry.createdAtMs)),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sri-balaguru-kamatchi-rsvps.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="rsvp"
      className="py-20 sm:py-28 px-6 bg-cream-200 border-t border-gold-300/45 no-print"
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.26em] uppercase text-gold-700">
            Your presence is our present
          </p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-medium text-wine-800">
            Kindly Respond
          </h2>
          {language !== 'en' && (
            <p className="mt-3 font-tamil text-base text-ink-700">
              உங்கள் வருகையை தெரிவியுங்கள்
            </p>
          )}
          {language !== 'ta' && (
            <p className="mt-1 text-sm text-ink-500">
              Submit your response privately — only the wedding host can view RSVPs.
            </p>
          )}
        </div>

        {/* RSVP Form */}
        <div className="max-w-2xl mx-auto">
          {lastSubmitted ? (
            <div className="bg-cream-50 border border-gold-300 p-8 sm:p-10 text-center">
              <div className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-gold-700 mb-3">
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Response received</span>
              </div>
              <h3 className="text-3xl font-medium text-wine-800">
                Thank you, {lastSubmitted.entry.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">
                Your response ({lastSubmitted.entry.attendance} · {lastSubmitted.entry.guests}{' '}
                {lastSubmitted.entry.guests === 1 ? 'guest' : 'guests'}) and blessings have been saved privately for the wedding family.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setLastSubmitted(null)}
                  className="px-6 py-3 bg-wine-800 text-cream-50 text-xs font-medium tracking-[0.14em] uppercase hover:bg-wine-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Submit Another Response
                </button>
              </div>

              <div className="mt-6 pt-5 border-t border-gold-200">
                <a
                  href={buildWhatsAppShareUrl(lastSubmitted.entry, lastSubmitted.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-700 hover:text-wine-800 underline underline-offset-4 decoration-gold-500"
                >
                  Optionally also send via WhatsApp
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-cream-50 border border-gold-300 p-7 sm:p-10 space-y-5"
            >
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block text-xs font-medium tracking-[0.14em] uppercase text-ink-700 mb-2"
                >
                  Your Name *
                </label>
                <input
                  id="rsvp-name"
                  name="name"
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name or family name"
                  className="w-full px-4 py-3 bg-white border border-gold-300 text-sm text-ink-900 placeholder:text-ink-500/60 focus:outline-none focus:border-wine-800 transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="rsvp-phone"
                    className="block text-xs font-medium tracking-[0.14em] uppercase text-ink-700 mb-2"
                  >
                    Mobile Number (Optional)
                  </label>
                  <input
                    id="rsvp-phone"
                    name="phone"
                    type="tel"
                    maxLength={25}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Your contact number"
                    className="w-full px-4 py-3 bg-white border border-gold-300 text-sm text-ink-900 placeholder:text-ink-500/60 focus:outline-none focus:border-wine-800 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rsvp-guests"
                    className="block text-xs font-medium tracking-[0.14em] uppercase text-ink-700 mb-2"
                  >
                    Number of Guests
                  </label>
                  <input
                    id="rsvp-guests"
                    name="guests"
                    type="number"
                    min={1}
                    max={30}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gold-300 text-sm text-ink-900 tabular-nums focus:outline-none focus:border-wine-800 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="rsvp-attendance"
                    className="block text-xs font-medium tracking-[0.14em] uppercase text-ink-700 mb-2"
                  >
                    Will You Attend?
                  </label>
                  <select
                    id="rsvp-attendance"
                    name="attendance"
                    value={attendance}
                    onChange={(e) => setAttendance(e.target.value as Attendance)}
                    className="w-full px-4 py-3 bg-white border border-gold-300 text-sm text-ink-900 focus:outline-none focus:border-wine-800 transition-colors"
                  >
                    {ATTENDANCE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rsvp-side"
                    className="block text-xs font-medium tracking-[0.14em] uppercase text-ink-700 mb-2"
                  >
                    You Are From
                  </label>
                  <select
                    id="rsvp-side"
                    name="side"
                    value={side}
                    onChange={(e) => setSide(e.target.value as FamilySide)}
                    className="w-full px-4 py-3 bg-white border border-gold-300 text-sm text-ink-900 focus:outline-none focus:border-wine-800 transition-colors"
                  >
                    {SIDE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="rsvp-event"
                  className="block text-xs font-medium tracking-[0.14em] uppercase text-ink-700 mb-2"
                >
                  Events You Will Join
                </label>
                <select
                  id="rsvp-event"
                  name="event"
                  value={eventChoice}
                  onChange={(e) => setEventChoice(e.target.value as EventChoice)}
                  className="w-full px-4 py-3 bg-white border border-gold-300 text-sm text-ink-900 focus:outline-none focus:border-wine-800 transition-colors"
                >
                  {EVENT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="rsvp-wishes"
                  className="block text-xs font-medium tracking-[0.14em] uppercase text-ink-700 mb-2"
                >
                  Your Wishes (Optional)
                </label>
                <textarea
                  id="rsvp-wishes"
                  name="wishes"
                  rows={3}
                  maxLength={500}
                  value={wishes}
                  onChange={(e) => setWishes(e.target.value)}
                  placeholder="Write your blessings for Sri Balaguru & Kamatchi..."
                  className="w-full px-4 py-3 bg-white border border-gold-300 text-sm text-ink-900 placeholder:text-ink-500/60 focus:outline-none focus:border-wine-800 transition-colors resize-y"
                />
                <p className="mt-1 text-right text-xs text-ink-500 tabular-nums">
                  {wishes.length}/500
                </p>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-sm text-wine-800 bg-wine-800/10 border border-wine-800/25 px-4 py-2.5"
                >
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-wine-800 text-cream-50 text-xs font-medium tracking-[0.16em] uppercase hover:bg-wine-700 disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
              >
                {submitting ? 'Submitting RSVP...' : 'Submit RSVP'}
              </button>

              <p className="text-xs leading-relaxed text-ink-500 text-center">
                Your response and wishes are kept private and can only be viewed by the wedding host.
              </p>
            </form>
          )}
        </div>

        {/* Admin-Only Responses Area */}
        <div id="admin-responses" className={isAdmin ? 'mt-16 pt-12 border-t border-gold-500/30' : 'mt-10 text-center'}>
          {!isAdmin ? (
            <div className="inline-flex flex-col items-center gap-2">
              {user ? (
                <>
                  <p className="text-xs text-ink-500">
                    Signed in as {user.email} (admin access required to view responses)
                  </p>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleAdminSignOut}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-700 hover:text-wine-800 underline underline-offset-4 decoration-gold-500 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleAdminSignIn}
                  className="inline-flex items-center gap-1.5 text-xs text-ink-500 hover:text-wine-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  Admin Sign-In
                </button>
              )}
              {authMessage && (
                <div className="flex flex-col items-center gap-2 max-w-md">
                  <p className="text-xs text-wine-800">{authMessage}</p>
                  {!user && authMessage.includes('Redirect Sign-In') && (
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => void handleAdminRedirectSignIn()}
                      className="text-xs font-medium text-wine-800 underline underline-offset-4 decoration-gold-600 hover:text-wine-700 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Try Redirect Sign-In
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-xs tracking-[0.24em] uppercase text-gold-700">
                    Admin Dashboard · Private
                  </p>
                  <h3 className="mt-2 text-3xl sm:text-4xl font-medium text-wine-800">
                    RSVP Responses &amp; Wishes
                  </h3>
                  <p className="mt-1 text-xs text-ink-500">
                    Visible only to {user?.email}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={entries.length === 0}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-wine-800 text-cream-50 text-xs font-medium tracking-[0.12em] uppercase hover:bg-wine-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Export CSV
                  </button>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleAdminSignOut}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-gold-500 text-wine-800 text-xs font-medium hover:bg-cream-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              </div>

              {/* Summary strip */}
              <dl className="grid grid-cols-2 sm:grid-cols-5 gap-6 py-6 border-y border-gold-300/75 mb-8">
                <div>
                  <dt className="text-xs tracking-[0.14em] uppercase text-ink-500">Responses</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold text-wine-800 tabular-nums">
                    {stats.totalResponses}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs tracking-[0.14em] uppercase text-ink-500">Attending</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold text-wine-800 tabular-nums">
                    {stats.attendingCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs tracking-[0.14em] uppercase text-ink-500">Confirmed Guests</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold text-wine-800 tabular-nums">
                    {stats.totalAttendingGuests}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs tracking-[0.14em] uppercase text-ink-500">Groom&apos;s Side</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold text-wine-800 tabular-nums">
                    {stats.groomCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs tracking-[0.14em] uppercase text-ink-500">Bride&apos;s Side</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold text-wine-800 tabular-nums">
                    {stats.brideCount}
                  </dd>
                </div>
              </dl>

              {/* Filter tabs */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-cream-100 border border-gold-300/70 rounded-md mb-8 w-fit">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'attending', label: 'Attending' },
                    { id: 'maybe', label: 'Maybe' },
                    { id: 'wishes', label: 'With Wishes' },
                    { id: 'groom', label: "Groom's Side" },
                    { id: 'bride', label: "Bride's Side" },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      aria-pressed={active}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-wine-800 text-cream-50'
                          : 'text-ink-700 hover:text-wine-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {loadingEntries ? (
                <p className="py-12 text-center text-sm text-ink-500">
                  Loading responses...
                </p>
              ) : loadError ? (
                <p className="py-12 text-center text-sm text-wine-800">{loadError}</p>
              ) : filteredEntries.length === 0 ? (
                <div className="py-12 px-6 text-center bg-cream-50 border border-gold-200">
                  <p className="font-display text-2xl text-wine-800">
                    {entries.length === 0
                      ? 'No responses submitted yet'
                      : 'No responses match this filter'}
                  </p>
                  <p className="mt-2 text-sm text-ink-500">
                    {entries.length === 0
                      ? 'Guest RSVPs will appear here privately as soon as they submit.'
                      : 'Try selecting All to view every response.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredEntries.map((entry) => {
                    const hostPhone = privatePhones[entry.id];
                    const isConfirming = confirmDeleteId === entry.id;
                    return (
                      <article
                        key={entry.id}
                        className="bg-cream-50 border border-gold-300 p-6 sm:p-7 flex flex-col"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h4 className="font-display text-2xl font-semibold text-wine-800 leading-tight">
                              {entry.name}
                            </h4>
                            <p className="mt-1 text-xs text-ink-500">
                              {entry.attendance} · {entry.guests}{' '}
                              {entry.guests === 1 ? 'guest' : 'guests'} · {entry.side}
                            </p>
                          </div>
                          <span className="text-xs text-ink-500 whitespace-nowrap shrink-0 tabular-nums">
                            {formatDate(entry.createdAtMs)}
                          </span>
                        </div>

                        <p className="mt-2 text-xs tracking-[0.12em] uppercase text-gold-700">
                          {entry.event}
                        </p>

                        {entry.wishes && (
                          <p className="mt-4 pt-4 border-t border-gold-200 font-display italic text-lg leading-relaxed text-ink-900">
                            &ldquo;{entry.wishes}&rdquo;
                          </p>
                        )}

                        <div className="mt-auto pt-4 border-t border-gold-200/80 flex items-center justify-between gap-3 text-xs">
                          {hostPhone ? (
                            <a
                              href={`tel:${hostPhone.replace(/\s+/g, '')}`}
                              className="inline-flex items-center gap-1.5 text-wine-800 font-medium tabular-nums hover:underline"
                            >
                              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                              {hostPhone}
                            </a>
                          ) : (
                            <span className="text-ink-500">
                              {entry.hasPhone ? 'Loading contact...' : 'No mobile provided'}
                            </span>
                          )}

                          {isConfirming ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={deletingId === entry.id}
                                onClick={() => void handleDeleteEntry(entry)}
                                className="px-2.5 py-1 bg-wine-800 text-cream-50 hover:bg-wine-700 cursor-pointer"
                              >
                                {deletingId === entry.id ? 'Removing...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 text-ink-700 hover:text-wine-800 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(entry.id)}
                              className="inline-flex items-center gap-1 text-ink-500 hover:text-wine-800 cursor-pointer"
                              aria-label={`Remove response from ${entry.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Remove
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
