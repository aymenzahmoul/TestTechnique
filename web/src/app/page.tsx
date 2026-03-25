"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  created_at: string;
}

function Navbar() {
  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="navbar-brand">⚡ EventHub</Link>
      </div>
    </nav>
  );
}

function AddEventModal({ onClose, onCreated }: { onClose: () => void; onCreated: (e: Event) => void }) {
  const [form, setForm] = useState({ title: "", description: "", date: "", location: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur lors de la création");
      onCreated(data);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>✨ Nouvel événement</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: "6px 12px" }}>✕</button>
        </div>
        {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="form-group">
            <label>Titre *</label>
            <input className="input" placeholder="Nom de l'événement" required value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="textarea" placeholder="Description de l'événement..." value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Date *</label>
            <input className="input" type="datetime-local" required value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Lieu</label>
            <input className="input" placeholder="Paris, France" value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Création..." : "Créer l'événement"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EventCard({ event, onDelete }: { event: Event; onDelete: (id: number) => void }) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm(`Supprimer "${event.title}" ?`)) return;
    setDeleting(true);
    try {
      await fetch(`/api/events/${event.id}`, { method: "DELETE" });
      onDelete(event.id);
    } catch {
      setDeleting(false);
    }
  }

  const date = new Date(event.date);
  const isUpcoming = date > new Date();

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <span className={`badge ${isUpcoming ? "badge-primary" : ""}`}
          style={!isUpcoming ? { background: "rgba(148,163,184,0.1)", color: "var(--text-muted)", border: "1px solid rgba(148,163,184,0.2)" } : {}}>
          {isUpcoming ? "À venir" : "Passé"}
        </span>
      </div>
      <h3 className="event-card-title">{event.title}</h3>
      {event.description && (
        <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 12, lineHeight: 1.6 }}>
          {event.description.length > 100 ? event.description.slice(0, 100) + "..." : event.description}
        </p>
      )}
      <div className="event-card-meta">
        <div className="event-card-meta-item">
          <span>📅</span>
          <span>{date.toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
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
      <div className="event-card-actions">
        <Link href={`/events/${event.id}`} className="btn btn-primary" style={{ fontSize: 13, padding: "8px 16px" }}>
          Voir les inscrits →
        </Link>
        <button className="btn btn-danger" style={{ fontSize: 13, padding: "8px 16px" }}
          onClick={handleDelete} disabled={deleting}>
          {deleting ? "..." : "🗑 Supprimer"}
        </button>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetch("/api/events")
      .then((r) => r.json())
      .then((data) => { setEvents(Array.isArray(data) ? data : []); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <section className="hero">
          <div className="container">
            <h1>Gérez vos événements<br />avec style</h1>
            <p>Créez, organisez et suivez vos événements. Consultez les participants en temps réel.</p>
            <button className="btn btn-primary" style={{ fontSize: 16, padding: "14px 28px" }} onClick={() => setShowModal(true)}>
              + Créer un événement
            </button>
          </div>
        </section>

        <div className="container">
          {loading ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
              <p>Chargement des événements...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: 64, marginBottom: 16 }}>🗓️</div>
              <h3 style={{ fontSize: 20, marginBottom: 8, color: "var(--text)" }}>Aucun événement</h3>
              <p>Commencez par créer votre premier événement.</p>
            </div>
          ) : (
            <div className="events-grid">
              {events.map((ev) => (
                <EventCard key={ev.id} event={ev} onDelete={(id) => setEvents(events.filter((e) => e.id !== id))} />
              ))}
            </div>
          )}
        </div>
      </main>

      {showModal && (
        <AddEventModal
          onClose={() => setShowModal(false)}
          onCreated={(ev) => setEvents([ev, ...events])}
        />
      )}
    </>
  );
}
