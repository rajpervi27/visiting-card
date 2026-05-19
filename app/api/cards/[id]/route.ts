import { NextRequest, NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";
import type { VisitingCard } from "@/types/card";

const DB_PATH = join(process.cwd(), "data", "cards.json");

function readCards(): VisitingCard[] {
  try {
    return JSON.parse(readFileSync(DB_PATH, "utf-8"));
  } catch {
    return [];
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const cards = readCards();
  const card = cards.find((c) => c.id === params.id);

  if (!card) {
    return NextResponse.json({ error: "Card not found" }, { status: 404 });
  }

  return NextResponse.json(card);
}
