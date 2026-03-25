import { NextResponse } from "next/server";
import sql from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const registrations = await sql`
      SELECT u.id, u.name, u.email, r.registered_at
      FROM registrations r
      JOIN users u ON u.id = r.user_id
      WHERE r.event_id = ${id}
      ORDER BY r.registered_at ASC
    `;
    return NextResponse.json(registrations);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
