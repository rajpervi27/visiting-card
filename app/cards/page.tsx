import { readFileSync } from "fs";
import { join } from "path";
import QRCode from "qrcode";
import Link from "next/link";
import type { VisitingCard } from "@/types/card";

const BASE = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

function readCards(): VisitingCard[] {
  try {
    return JSON.parse(readFileSync(join(process.cwd(), "data", "cards.json"), "utf-8"));
  } catch {
    return [];
  }
}

function initials(name: string) {
  const p = name.trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p[1]?.[0] ?? "")).toUpperCase();
}

async function CardGridItem({ card }: { card: VisitingCard }) {
  const color = card.profileColor ?? "#4F46E5";
  const cardUrl = `${BASE}/card/${card.id}`;
  const qrDataUrl = await QRCode.toDataURL(cardUrl, {
    width: 160,
    margin: 1,
    color: { dark: color, light: "#ffffff" },
  });

  return (
    // relative so the avatar can be positioned against this ancestor
    // overflow-hidden is intentionally NOT here — it would clip the avatar
    <div className="bg-white rounded-2xl shadow-[0_4px_24px_-4px_rgba(0,0,0,0.12)] hover:shadow-[0_12px_40px_-8px_rgba(0,0,0,0.18)] transition-shadow relative">
      {/* Color band — overflow-hidden only here, to clip the decorative orb */}
      <div className="h-14 relative overflow-hidden rounded-t-2xl" style={{ backgroundColor: color }}>
        <div
          className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-xl opacity-40"
          style={{ backgroundColor: "rgba(255,255,255,0.4)" }}
        />
        <span className="absolute top-3 right-4 text-[9px] font-bold text-white/50 tracking-widest uppercase select-none truncate max-w-[60%]">
          {card.company}
        </span>
      </div>

      {/*
        Avatar — direct child of the outer card so overflow-hidden on the header
        cannot clip it. Positioned at top: 36px = header(56px) - half-avatar(20px),
        so exactly half sits in the header and half in the body.
      */}
      <div className="absolute z-10" style={{ top: 36, left: 16 }}>
        <div
          style={{
            backgroundColor: color,
            width: 40,
            height: 40,
            minWidth: 40,
            minHeight: 40,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: "0 0 0 3px #ffffff, 0 4px 12px rgba(0,0,0,0.18)",
            color: "#ffffff",
            fontSize: 12,
            fontWeight: 700,
            lineHeight: 1,
            userSelect: "none",
          }}
        >
          {initials(card.name)}
        </div>
      </div>

      {/* Body — pt-8 (32px) keeps text below the avatar bottom (top:36 + height:40 = 76px from card top, 20px into body) */}
      <div className="pt-8 px-4 pb-4 flex flex-col gap-3">
        {/* Identity */}
        <div>
          <h3 className="font-bold text-slate-800 text-sm leading-tight truncate">{card.name}</h3>
          <p className="text-slate-500 text-[11px] mt-0.5 truncate">{card.designation}</p>
          {card.bio && (
            <p className="text-slate-400 text-[10.5px] mt-1 italic leading-snug line-clamp-2">{card.bio}</p>
          )}
        </div>

        {/* QR + contact */}
        <div className="flex items-start gap-3">
          <div
            className="rounded-xl p-1.5 flex-shrink-0"
            style={{ backgroundColor: `${color}0d`, border: `1px solid ${color}22` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="QR" width={68} height={68} className="rounded-lg block" />
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-between h-full gap-1.5 pt-0.5">
            <p className="text-[10px] text-slate-400 truncate">{card.email}</p>
            <p className="text-[10px] text-slate-400 truncate">{card.phone}</p>
            <Link
              href={`/card/${card.id}`}
              className="inline-flex items-center gap-0.5 text-xs font-semibold mt-1 transition-opacity hover:opacity-70"
              style={{ color }}
            >
              View Card
              <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="m9 18 6-6-6-6" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function CardsPage() {
  const all = readCards();
  const cards = all.filter((c) => c.designation);

  return (
    <div className="min-h-screen bg-zinc-100">
      {/* ── Sticky header ─────────────────────────────────────── */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-10 shadow-[0_1px_12px_rgba(0,0,0,0.06)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-extrabold text-slate-800 tracking-tight">All Cards</h1>
            <p className="text-slate-400 text-xs mt-0.5">
              {cards.length} {cards.length === 1 ? "card" : "cards"} saved
            </p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm flex-shrink-0"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            New Card
          </Link>
        </div>
      </div>

      {/* ── Grid ──────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8">
        {cards.length === 0 ? (
          <div className="text-center py-24">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-100 mb-4">
              <svg className="w-7 h-7 text-slate-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z" />
              </svg>
            </div>
            <p className="text-slate-500 font-medium">No cards yet</p>
            <Link href="/" className="text-sm text-blue-600 hover:text-blue-700 transition-colors mt-1.5 inline-block">
              Create the first one →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {cards.map((card) => (
              <CardGridItem key={card.id} card={card} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
