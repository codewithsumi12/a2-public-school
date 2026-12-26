"use client";
import { useEffect, useState } from "react";
import { fetchCollection } from "../../lib/store";

export default function NoticesPage() {
  const [notices, setNotices] = useState([]);
  useEffect(() => {
    fetchCollection("notices").then(setNotices).catch(() => setNotices([]));
  }, []);
  return (
    <div>
      <span className="eyebrow">Announcements</span>
      <h1 className="section-title">Notice Board</h1>
      <p className="section-sub">All school notices also reach parents through the school message system.</p>
      <div className="reveal mt-6 space-y-4">
        {notices.map((n) => (
          <article key={n.id} className="card card-hover border-l-4 !border-l-emerald-600">
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-extrabold">{n.title}</h2>
              <span className="chip">{n.date}</span>
            </div>
            <p className="mt-2 text-slate-600">{n.body}</p>
            <p className="mt-2 text-xs text-slate-400">For: {n.audience || "All"}</p>
          </article>
        ))}
        {notices.length === 0 && <p className="card">No notices yet.</p>}
      </div>
    </div>
  );
}
