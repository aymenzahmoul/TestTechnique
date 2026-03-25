import { NextResponse } from "next/server";
import sql from "@/lib/db";
import { getTokenFromRequest } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = getTokenFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existing = await sql`
      SELECT id FROM registrations WHERE user_id = ${user.userId} AND event_id = ${id}
    `;
    if (existing.length > 0) {
      return NextResponse.json({ error: "Already registered" }, { status: 409 });
    }

    await sql`
      INSERT INTO registrations (user_id, event_id)
      VALUES (${user.userId}, ${id})
    `;
    return NextResponse.json({ message: "Registered successfully" }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
