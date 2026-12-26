"use client";
// Data store backed by MongoDB through /api/data/<collection>.
// Nothing is kept in the browser except the login session display info.
import { useEffect, useState } from "react";

const EMPTY = {
  students: [], teachers: [], admissions: [], payments: [],
  attendance: {}, marks: [], notices: [], messages: [],
  homework: [], issues: [], books: [], exams: [], examSchedule: [], timetable: [],
  busRoutes: [], salary: [], settings: [], feeStructure: [], emailLog: [],
};

export async function fetchCollection(key) {
  const res = await fetch("/api/data/" + key);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Could not load data.");
  }
  return res.json();
}

export async function saveCollection(key, value) {
  const res = await fetch("/api/data/" + key, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    alert(data.error || "Could not save. Please login again.");
  }
}

export function useStore(key, initial) {
  const [value, setValue] = useState(initial ?? EMPTY[key]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    fetchCollection(key)
      .then((data) => setValue(data))
      .catch((e) => setError(e.message))
      .finally(() => setReady(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function update(next) {
    setValue(next);
    saveCollection(key, next);
  }
  return [value, update, ready, error];
}

// Message log entry saved in the database (Admin > Messages).
export async function logMessage(to, phone, type, text, currentMessages, setMessages) {
  const entry = {
    id: Date.now() + Math.random(),
    to, phone, type, text,
    channel: "Message log (WhatsApp API not connected)",
    date: new Date().toISOString().slice(0, 10),
    time: new Date().toTimeString().slice(0, 5),
  };
  if (currentMessages && setMessages) {
    setMessages([entry, ...currentMessages]);
  } else {
    try {
      const messages = await fetchCollection("messages");
      await saveCollection("messages", [entry, ...messages]);
    } catch (e) {}
  }
  return entry;
}

// Automatic email through the server (Brevo). Honest status is kept
// in the email log on the server.
export function sendEmailEvent(to, toName, type, subject, text, data) {
  if (!to) return Promise.resolve("skipped");
  return fetch("/api/email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ to, toName, type, subject, text, ...(data || {}) }),
  })
    .then((res) => res.json().catch(() => ({})))
    .then((data) => data.status || "failed")
    .catch(() => "failed");
}
