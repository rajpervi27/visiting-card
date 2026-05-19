import { notFound } from "next/navigation";
import { readFileSync } from "fs";
import { join } from "path";
import QRCode from "qrcode";
import type { VisitingCard } from "@/types/card";

const BASE = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

function getCard(id: string): VisitingCard | null {
  try {
    const cards: VisitingCard[] = JSON.parse(
      readFileSync(join(process.cwd(), "data", "cards.json"), "utf-8")
    );
    return cards.find((c) => c.id === id) ?? null;
  } catch {
    return null;
  }
}

function initials(name: string) {
  const p = name.trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p[1]?.[0] ?? "")).toUpperCase();
}

// ─── SVG icons ───────────────────────────────────────────────────────────────

function IconEnvelope({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function IconPhone({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.06 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16v.92z" />
    </svg>
  );
}

function IconLinkedIn({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill={color}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function IconBuilding({ color }: { color: string }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 9h1M9 13h1M9 17h1M14 9h1M14 13h1M14 17h1" />
    </svg>
  );
}

function IconChevron() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

// ─── Contact action row ───────────────────────────────────────────────────────

function ContactRow({
  icon,
  label,
  sublabel,
  href,
  external,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  href: string;
  external?: boolean;
  color: string;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="flex items-center gap-3.5 py-3.5 px-1 rounded-xl active:bg-slate-50 transition-colors group"
    >
      {/* Icon bubble */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}18` }}
      >
        {icon}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide leading-none mb-0.5">{sublabel}</p>
        <p className="text-sm font-medium text-slate-800 truncate">{label}</p>
      </div>

      {/* Arrow */}
      <span className="text-slate-300 group-hover:text-slate-500 transition-colors flex-shrink-0">
        <IconChevron />
      </span>
    </a>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function CardPage({ params }: { params: { id: string } }) {
  const card = getCard(params.id);
  if (!card) notFound();

  const color = card.profileColor ?? "#4F46E5";
  const cardUrl = `${BASE}/card/${card.id}`;

  const qrDataUrl = await QRCode.toDataURL(cardUrl, {
    width: 256,
    margin: 2,
    color: { dark: color, light: "#ffffff" },
  });

  const linkedinHandle = card.linkedin
    ? card.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, "").replace(/\/$/, "")
    : null;

  return (
    <div className="min-h-screen bg-zinc-100 flex flex-col items-center py-10 px-4">
      <div className="w-full max-w-sm space-y-3">

        {/* ── Card ─────────────────────────────────────────────────── */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-[0_24px_64px_-12px_rgba(0,0,0,0.18)]">

          {/* Colored header */}
          <div
            className="relative h-44 overflow-hidden"
            style={{ backgroundColor: color }}
          >
            {/* Decorative blurred orbs */}
            <div
              className="absolute -top-10 -right-10 w-48 h-48 rounded-full blur-2xl"
              style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
            />
            <div
              className="absolute -bottom-16 -left-6 w-40 h-40 rounded-full blur-2xl"
              style={{ backgroundColor: "rgba(0,0,0,0.12)" }}
            />

            {/* Company name — top-right watermark */}
            <span className="absolute top-5 right-6 text-[11px] font-semibold text-white/50 tracking-widest uppercase select-none">
              {card.company}
            </span>
          </div>

          {/* Avatar — overlaps header and body */}
          <div className="flex justify-center -mt-[3.25rem] relative z-10 px-8">
            <div
              style={{
                backgroundColor: color,
                width: 96,
                height: 96,
                minWidth: 96,
                minHeight: 96,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                boxShadow: "0 0 0 5px #ffffff, 0 8px 24px rgba(0,0,0,0.22)",
                color: "#ffffff",
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                userSelect: "none",
                lineHeight: 1,
              }}
            >
              {initials(card.name)}
            </div>
          </div>

          {/* Identity */}
          <div className="text-center px-8 pt-4 pb-2">
            <h1 className="text-[1.6rem] font-extrabold tracking-tight text-slate-900 leading-tight">
              {card.name}
            </h1>
            <p className="text-slate-500 text-sm mt-1 font-medium">{card.designation}</p>
            {card.bio && (
              <p className="text-slate-400 text-[13px] mt-1.5 italic leading-snug">{card.bio}</p>
            )}
            <div className="flex items-center justify-center gap-1.5 mt-2">
              <IconBuilding color={color} />
              <p className="text-sm font-semibold text-slate-600">{card.company}</p>
            </div>
          </div>

          {/* Divider */}
          <div className="mx-8 mt-5 border-t border-slate-100" />

          {/* Contact rows */}
          <div className="px-5 pb-6 pt-1 divide-y divide-slate-50">
            <ContactRow
              icon={<IconEnvelope color={color} />}
              sublabel="Email"
              label={card.email}
              href={`mailto:${card.email}`}
              color={color}
            />
            <ContactRow
              icon={<IconPhone color={color} />}
              sublabel="Phone"
              label={card.phone}
              href={`tel:${card.phone}`}
              color={color}
            />
            {linkedinHandle && (
              <ContactRow
                icon={<IconLinkedIn color={color} />}
                sublabel="LinkedIn"
                label={`/${linkedinHandle}`}
                href={card.linkedin}
                external
                color={color}
              />
            )}
          </div>
        </div>

        {/* ── QR code card ──────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-[0_8px_32px_-8px_rgba(0,0,0,0.1)] px-6 py-7 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">Scan to connect</p>
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
          </div>

          {/* QR image — data URI, use plain img */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt={`QR code for ${card.name}'s visiting card`}
            width={180}
            height={180}
            className="rounded-xl"
          />

          <p className="text-[10.5px] text-slate-400 break-all text-center leading-relaxed max-w-[200px]">
            {cardUrl}
          </p>
        </div>

        {/* ── Footer ────────────────────────────────────────────────── */}
        <div className="flex items-center justify-center gap-4 text-xs text-slate-400 pb-4 pt-1">
          <a href="/" className="hover:text-slate-600 transition-colors">
            Create your own →
          </a>
          <span className="text-slate-300">·</span>
          <a href="/cards" className="hover:text-slate-600 transition-colors">
            View all cards →
          </a>
        </div>
      </div>
    </div>
  );
}
