"use client";
import { useEffect, useState } from "react";

export default function DbStatus() {
  const [health, setHealth] = useState(null);
  useEffect(() => {
    fetch("/api/health").then((r) => r.json()).then(setHealth).catch(() => {});
  }, []);
  if (!health || health.database) return null;
  return (
    <div className="no-print bg-amber-100 px-4 py-2 text-center text-sm font-medium text-amber-900">
      Database setup is pending: add MONGODB_URI in Vercel Environment Variables and redeploy.
      Until then, student and teacher data cannot be saved.
    </div>
  );
}
