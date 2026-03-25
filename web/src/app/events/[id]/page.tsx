"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { use } from "react";

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
}

interface Registration {
  id: number;
  name: string;
  email: string;
  registered_at: string;
}

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [event, setEvent] = useState<Event | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/events/${id}`).then((r) => r.json()),
      fetch(`/api/events/${id}/registrations`).then((r) => r.json()),
    ]).then(([ev, regs]) => {
      setEvent(ev);
      setRegistrations(Array.isArray(regs) ? regs : []);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  if (!event || (event as unknown as { error: string }).error) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>❌</div>
          <h2>Événement introuvable</h2>
          <Link href="/" className="btn btn-primary" style={{ marginTop: 16 }}>← Retour</Link>
        </div>
      </div>
    );
  }

  const date = new Date(event.date);

  return (
    <>
      <nav className="navbar">
        <div className="container navbar-inner">
          <Link href="/" className="navbar-brand">⚡ EventHub</Link>
          <Link href="/" className="btn btn-ghost" style={{ fontSize: 13, padding: "8px 16px" }}>← Retour</Link>
        </div>
      </nav>

      <main className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
        {/* Event header */}
        <div className="card" style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
            <div
              style={{
                width: 72, height: 72, borderRadius: 16,
                background: "linear-gradient(135deg, var(--primary), var(--primary-dark))",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 36, flexShrink: 0,
              }}
            >🗓️</div>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>{event.title}</h1>
              {event.description && (
                <p style={{ color: "var(--text-muted)", fontSize: 15, lineHeight: 1.6, marginBottom: 16 }}>
                  {event.description}
                </p>
              )}
              <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                <div className="event-card-meta-item">
                  <span>📅</span>
                  <span style={{ fontWeight: 600 }}>
                    {date.toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                  </span>
                </div>
                <div className="event-card-meta-item">
                  <span>🕐</span>
                  <span>{date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>
                </div>
                {event.location && (
                  <div className="event-card-meta-item">
                    <span>📍</span>
                    <span>{event.location}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Registrations */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>
            Clients inscrits
            <span className="badge badge-primary" style={{ marginLeft: 12, fontSize: 13 }}>
              {registrations.length}
            </span>
          </h2>
        </div>

        {registrations.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 64, marginBottom: 16 }}>👥</div>
            <h3 style={{ fontSize: 20, marginBottom: 8, color: "var(--text)" }}>Aucun inscrit</h3>
            <p>Les clients pourront s&apos;inscrire via l&apos;application mobile.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Inscrit le</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg, i) => (
                  <tr key={reg.id}>
                    <td style={{ color: "var(--text-muted)" }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: "50%",
                          background: "linear-gradient(135deg, var(--primary), var(--primary-dark))",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 14, fontWeight: 700, color: "#fff", flexShrink: 0,
                        }}>
                          {reg.name[0].toUpperCase()}
                        </div>
                        {reg.name}
                      </div>
                    </td>
                    <td style={{ color: "var(--text-muted)" }}>{reg.email}</td>
                    <td style={{ color: "var(--text-muted)", fontSize: 13 }}>
                      {new Date(reg.registered_at).toLocaleDateString("fr-FR", {
                        day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
