"use client";
// Small localStorage-backed store. All demo data lives in the browser so the
// whole system can be tested end to end without a database. When a real
// backend is added, replace these helpers with API calls.
import { useEffect, useState } from "react";
import { seedStudents, TEACHERS, SEED_NOTICES } from "./data";

const KEYS = {
  students: "a2ps_students",
  teachers: "a2ps_teachers",
  admissions: "a2ps_admissions",
  payments: "a2ps_payments",
  attendance: "a2ps_attendance",
  marks: "a2ps_marks",
  notices: "a2ps_notices",
  messages: "a2ps_messages",
  homework: "a2ps_homework",
  issues: "a2ps_issues",
};

const DEFAULTS = {
  students: seedStudents,
  teachers: () => TEACHERS,
  admissions: () => [],
  payments: () => [],
  attendance: () => ({}),
  marks: () => [],
  notices: () => SEED_NOTICES,
  messages: () => [],
  homework: () => [],
  issues: () => [],
};

export function load(key) {
  try {
    const raw = localStorage.getItem(KEYS[key]);
    if (raw !== null) return JSON.parse(raw);
  } catch (e) {}
  return DEFAULTS[key]();
}

export function save(key, value) {
  try {
    localStorage.setItem(KEYS[key], JSON.stringify(value));
  } catch (e) {}
}

// React hook: state persisted to localStorage under the given key
export function useStore(key, initial) {
  const [value, setValue] = useState(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setValue(load(key));
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function update(next) {
    setValue(next);
    save(key, next);
  }
  return [value, update, ready];
}

export function logMessage(to, phone, type, text) {
  const messages = load("messages");
  messages.unshift({
    id: Date.now() + Math.random(),
    to,
    phone,
    type,
    text,
    channel: "WhatsApp (log only - API not connected)",
    date: new Date().toISOString().slice(0, 10),
    time: new Date().toTimeString().slice(0, 5),
  });
  save("messages", messages);
  return messages;
}

export function nextApplicationNo() {
  const admissions = load("admissions");
  const students = load("students");
  const seq = admissions.length + 7;
  return "A2PS/2026/" + String(seq).padStart(4, "0");
}
