import { NextRequest, NextResponse } from "next/server";
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";
import type { VisitingCard } from "@/types/card";

const DB_PATH = join(process.cwd(), "data", "cards.json");

function readCards(): VisitingCard[] {
  try {
    return JSON.parse(readFileSync(DB_PATH, "utf-8"));
  } catch {
    return [];
  }
}

function writeCards(cards: VisitingCard[]): void {
  writeFileSync(DB_PATH, JSON.stringify(cards, null, 2), "utf-8");
}

export async function GET() {
  return NextResponse.json(readCards());
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const cards = readCards();

  const newCard: VisitingCard = {
    id: uuidv4(),
    name: body.name ?? "",
    designation: body.designation ?? "",
    bio: body.bio ?? "",
    company: body.company ?? "",
    email: body.email ?? "",
    phone: body.phone ?? "",
    linkedin: body.linkedin ?? "",
    profileColor: body.profileColor ?? "#4F46E5",
    createdAt: new Date().toISOString(),
  };

  cards.push(newCard);
  writeCards(cards);

  return NextResponse.json(newCard, { status: 201 });
}
