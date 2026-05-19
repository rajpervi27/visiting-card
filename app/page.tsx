"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import QRCode from "qrcode";
import Link from "next/link";
import { PRESET_COLORS } from "@/types/card";
import type { VisitingCard } from "@/types/card";

type FormData = Omit<VisitingCard, "id" | "createdAt">;

interface SuccessState {
  card: VisitingCard;
  qrDataUrl: string;
}

// ─── Initials avatar ────────────────────────────────────────────────────────
function Initials({ name, color }: { name: string; color: string }) {
  const parts = name.trim().split(/\s+/);
  const letters = ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
  return (
    <div
      style={{
        backgroundColor: color,
        width: 56,
        height: 56,
        minWidth: 56,
        minHeight: 56,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        color: "#ffffff",
        fontSize: 18,
        fontWeight: 700,
        lineHeight: 1,
        userSelect: "none",
      }}
    >
      {letters}
    </div>
  );
}

// ─── Card preview ────────────────────────────────────────────────────────────
function CardPreview({ card }: { card: VisitingCard }) {
  return (
    <div
      className="rounded-2xl p-6 text-white shadow-xl w-full"
      style={{ background: `linear-gradient(135deg, ${card.profileColor}ee, ${card.profileColor})` }}
    >
      <div className="flex items-start gap-4">
        <Initials name={card.name} color="rgba(255,255,255,0.25)" />
        <div className="min-w-0">
          <h2 className="text-xl font-bold leading-tight">{card.name}</h2>
          <p className="text-white/80 text-sm mt-0.5">{card.designation}</p>
          {card.bio && <p className="text-white/70 text-xs mt-0.5 italic">{card.bio}</p>}
          <p className="text-white/90 font-medium text-sm mt-0.5">{card.company}</p>
        </div>
      </div>

      <div className="mt-5 space-y-1.5 text-sm text-white/90">
        <div className="flex items-center gap-2">
          <svg className="w-3.5 h-3.5 flex-shrink-0 opacity-70" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <span className="truncate">{card.email}</span>
        </div>
        <div className="flex items-center gap-2">
          <svg className="w-3.5 h-3.5 flex-shrink-0 opacity-70" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          <span>{card.phone}</span>
        </div>
        {card.linkedin && (
          <div className="flex items-center gap-2">
            <svg className="w-3.5 h-3.5 flex-shrink-0 opacity-70" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
            </svg>
            <span className="truncate">{card.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, "")}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Success view ────────────────────────────────────────────────────────────
function SuccessView({ state, onReset }: { state: SuccessState; onReset: () => void }) {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const cardUrl = `${base}/card/${state.card.id}`;
  const color = state.card.profileColor;

  function downloadQR() {
    const link = document.createElement("a");
    link.href = state.qrDataUrl;
    link.download = `${state.card.name.replace(/\s+/g, "-")}-qr.png`;
    link.click();
  }

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center gap-10">

      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="text-center">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-5"
          style={{ backgroundColor: `${color}22`, border: `1px solid ${color}55`, color }}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          Card Created Successfully
        </div>
        <h1 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Your Card is Live
        </h1>
        <p className="text-slate-400 mt-3 text-base lg:text-lg">
          Share the link or scan the QR code to connect.
        </p>
      </div>

      {/* ── Two-column layout ──────────────────────────────────── */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

        {/* Left — QR code panel */}
        <div className="flex flex-col items-center gap-6 rounded-3xl p-8 border border-white/10 bg-white/[0.03] backdrop-blur-sm">
          {/* QR with glow */}
          <div
            className="rounded-2xl p-5 bg-white"
            style={{ boxShadow: `0 0 80px ${color}44, 0 24px 64px rgba(0,0,0,0.5)` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={state.qrDataUrl}
              alt={`QR code for ${state.card.name}`}
              width={260}
              height={260}
              className="rounded-xl block"
            />
          </div>

          {/* Scan label */}
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">Scan to connect</p>
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
          </div>

          {/* URL */}
          <p className="text-slate-500 text-[11px] text-center break-all max-w-[260px] leading-relaxed">
            {cardUrl}
          </p>

          {/* Download button */}
          <button
            onClick={downloadQR}
            className="flex items-center justify-center gap-2 w-full text-white font-semibold py-3.5 rounded-xl transition-all hover:brightness-110 text-sm shadow-lg"
            style={{ backgroundColor: color }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download QR Code
          </button>
        </div>

        {/* Right — Card preview + actions */}
        <div className="flex flex-col gap-5">
          <CardPreview card={state.card} />

          <div className="flex flex-col gap-3 pt-1">
            <Link
              href={`/card/${state.card.id}`}
              className="flex items-center justify-center gap-2 w-full font-semibold py-3.5 rounded-xl transition-all hover:brightness-125 text-sm"
              style={{ backgroundColor: `${color}22`, border: `1px solid ${color}55`, color }}
            >
              View Card Page
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </Link>

            <button
              onClick={onReset}
              className="w-full border border-slate-700 text-slate-400 hover:bg-slate-700/50 hover:text-white font-medium py-3.5 rounded-xl transition-colors text-sm"
            >
              + Create Another Card
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────
export default function HomePage() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessState | null>(null);
  const [generatingBio, setGeneratingBio] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: { profileColor: PRESET_COLORS[0].hex },
  });

  const selectedColor = watch("profileColor");
  const watchedName = watch("name");
  const watchedDesignation = watch("designation");

  async function handleGenerateBio() {
    if (!watchedName || !watchedDesignation) return;
    setGeneratingBio(true);
    try {
      const res = await fetch("/api/generate-bio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: watchedName, designation: watchedDesignation }),
      });
      if (!res.ok) throw new Error("Failed to generate bio");
      const { bio } = await res.json();
      setValue("bio", bio);
    } catch {
      // silently fail — user can type manually
    } finally {
      setGeneratingBio(false);
    }
  }

  async function onSubmit(data: FormData) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save card");
      const card: VisitingCard = await res.json();

      const base = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
      const cardUrl = `${base}/card/${card.id}`;
      const qrDataUrl = await QRCode.toDataURL(cardUrl, {
        width: 512,
        margin: 2,
        color: { dark: "#1e293b", light: "#ffffff" },
      });

      setSuccess({ card, qrDataUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center px-6 py-12 lg:px-10">
        <SuccessView state={success} onReset={() => { setSuccess(null); reset(); }} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header band */}
        <div className="h-2 w-full" style={{ backgroundColor: selectedColor }} />

        <div className="p-8">
          <div className="flex items-start justify-between mb-1">
            <h1 className="text-2xl font-bold text-slate-800">Create Visiting Card</h1>
            <Link href="/cards" className="text-xs text-slate-400 hover:text-slate-600 transition-colors pt-1 flex-shrink-0 ml-3">
              View all →
            </Link>
          </div>
          <p className="text-slate-500 text-sm mb-7">Fill in your details to generate a shareable digital card.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Full Name */}
            <Field label="Full Name" required error={errors.name?.message}>
              <input
                type="text"
                placeholder="Jane Doe"
                {...register("name", { required: "Full Name is required" })}
                className={inputCls(!!errors.name)}
              />
            </Field>

            {/* Designation + Generate Bio */}
            <Field
              label="Designation"
              required
              error={errors.designation?.message}
              action={
                <button
                  type="button"
                  onClick={handleGenerateBio}
                  disabled={generatingBio || !watchedName || !watchedDesignation}
                  className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ backgroundColor: `${selectedColor}18`, color: selectedColor }}
                >
                  {generatingBio ? (
                    <>
                      <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                      </svg>
                      Generating…
                    </>
                  ) : (
                    <>
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446A9 9 0 1 1 12 3Z" />
                        <path d="M17.8 12a6 6 0 0 0-9.716-3.564" />
                      </svg>
                      Generate Bio
                    </>
                  )}
                </button>
              }
            >
              <input
                type="text"
                placeholder="Software Engineer"
                {...register("designation", { required: "Designation is required" })}
                className={inputCls(!!errors.designation)}
              />
            </Field>

            {/* Bio */}
            <Field label="Professional Bio" error={undefined}>
              <textarea
                rows={2}
                placeholder="A one-line professional tagline (auto-generated or type your own)"
                {...register("bio")}
                className={`${inputCls(false)} resize-none`}
              />
            </Field>

            {/* Company Name */}
            <Field label="Company Name" required error={errors.company?.message}>
              <input
                type="text"
                placeholder="Acme Corp"
                {...register("company", { required: "Company Name is required" })}
                className={inputCls(!!errors.company)}
              />
            </Field>

            {/* Email + Phone — side by side */}
            <div className="grid grid-cols-2 gap-4">
              <Field label="Email" required error={errors.email?.message}>
                <input
                  type="email"
                  placeholder="jane@example.com"
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email" },
                  })}
                  className={inputCls(!!errors.email)}
                />
              </Field>

              <Field label="Phone Number" required error={errors.phone?.message}>
                <input
                  type="tel"
                  placeholder="+1 555 000 0000"
                  {...register("phone", { required: "Phone is required" })}
                  className={inputCls(!!errors.phone)}
                />
              </Field>
            </div>

            {/* LinkedIn */}
            <Field label="LinkedIn URL" error={undefined}>
              <input
                type="url"
                placeholder="https://linkedin.com/in/janedoe"
                {...register("linkedin")}
                className={inputCls(false)}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">optional</span>
            </Field>

            {/* Profile color */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Profile Color</label>
              <div className="flex gap-3">
                {PRESET_COLORS.map(({ hex, label }) => (
                  <button
                    key={hex}
                    type="button"
                    title={label}
                    onClick={() => setValue("profileColor", hex)}
                    className="w-8 h-8 rounded-full transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-400"
                    style={{
                      backgroundColor: hex,
                      transform: selectedColor === hex ? "scale(1.25)" : "scale(1)",
                      boxShadow: selectedColor === hex ? `0 0 0 3px white, 0 0 0 5px ${hex}` : undefined,
                    }}
                    aria-pressed={selectedColor === hex}
                  />
                ))}
              </div>
              {/* hidden input so react-hook-form tracks the value */}
              <input type="hidden" {...register("profileColor")} />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full text-white font-semibold py-3 rounded-xl transition-all text-sm shadow-md hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ backgroundColor: selectedColor }}
            >
              {submitting ? "Generating card…" : "Generate Card & QR Code"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function inputCls(hasError: boolean) {
  return [
    "w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-offset-0 transition-colors",
    hasError
      ? "border-red-400 focus:ring-red-400"
      : "border-slate-300 focus:ring-blue-500 focus:border-transparent",
  ].join(" ");
}

function Field({
  label,
  required,
  error,
  action,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="block text-sm font-medium text-slate-700">
          {label}{" "}
          {required && <span className="text-red-500">*</span>}
        </label>
        {action}
      </div>
      <div className="relative">{children}</div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
