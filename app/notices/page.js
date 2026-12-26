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
      <h1 className="text-2xl font-extrabold text-emerald-900">Notice Board</h1>
      <p className="mt-1 text-slate-500">All school notices also reach parents through the school message system.</p>
      <div className="mt-5 space-y-4">
        {notices.map((n) => (
          <article key={n.id} className="card">
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-bold">{n.title}</h2>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{n.date}</span>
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
