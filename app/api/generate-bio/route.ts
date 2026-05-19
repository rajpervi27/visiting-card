import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { name, designation } = await request.json();

  if (!name || !designation) {
    return NextResponse.json({ error: "name and designation are required" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY not configured" }, { status: 500 });
  }

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-opus-4-7",
      max_tokens: 150,
      messages: [
        {
          role: "user",
          content: `Write a single-line professional tagline for a person named "${name}" who works as a "${designation}". Keep it concise (under 15 words), punchy, and suitable for a digital visiting card. Return only the tagline text, no quotes, no extra commentary.`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    return NextResponse.json({ error: `Claude API error: ${err}` }, { status: 502 });
  }

  const data = await response.json();
  const bio = data.content?.[0]?.text?.trim() ?? "";

  return NextResponse.json({ bio });
}
