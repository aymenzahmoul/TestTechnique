import { NextResponse } from "next/server";
import sql, { initDB } from "@/lib/db";

export async function GET() {
  try {
    await initDB();
    const events = await sql`SELECT * FROM events ORDER BY date ASC`;
    return NextResponse.json(events);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await initDB();
    const { title, description, date, location } = await request.json();

    if (!title || !date) {
      return NextResponse.json({ error: "Title and date are required" }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO events (title, description, date, location)
      VALUES (${title}, ${description || null}, ${date}, ${location || null})
      RETURNING *
    `;
    return NextResponse.json(result[0], { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
