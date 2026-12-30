/**
 * Shared workflow store for multi-step project reviews:
 *   employee_pending -> manager_review -> accepted -> (finalized into /api/v1/reviews)
 *
 * In development (`import.meta.env.DEV`), syncs through Vite's `/__dev/review-workflows`
 * middleware so different browsers (Edge + Chrome) hitting the local dev server share the
 * exact same pending evaluations. Falls back to `localStorage` if unavailable (e.g. prod).
 */
import { useCallback, useEffect, useState } from 'react';

const KEY = 'profeed-review-workflows';
const EVENT = 'profeed:review-workflows';
const DEV_URL = '/__dev/review-workflows';
const USE_DEV_SYNC = Boolean(import.meta.env.DEV);

function readLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeLocal(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // ignore storage quota errors
  }
}

async function fetchRemote() {
  if (!USE_DEV_SYNC) return readLocal();
  try {
    const res = await fetch(DEV_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('Dev sync unavailable');
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    // Keep local cache mirrored so UI renders instantly on reload.
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
    return data;
  } catch {
    return readLocal();
  }
}

export function getReviewWorkflows() {
  return readLocal();
}

export function createReviewWorkflow(input) {
  const now = new Date().toISOString();
  const item = {
    id: `rw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    status: 'employee_pending', // employee_pending | manager_review | accepted
    employeeComment: '',
    rejectionNote: '',
    createdAt: now,
    updatedAt: now,
    ...input,
  };
  writeLocal([item, ...readLocal()]);

  if (USE_DEV_SYNC) {
    fetch(DEV_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    })
      .then(() => window.dispatchEvent(new Event(EVENT)))
      .catch(() => null);
  }
  return item;
}

export function updateReviewWorkflow(id, patch) {
  const next = readLocal().map((item) =>
    item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item,
  );
  writeLocal(next);

  if (USE_DEV_SYNC) {
    fetch(`${DEV_URL}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
      .then(() => window.dispatchEvent(new Event(EVENT)))
      .catch(() => null);
  }
  return next.find((item) => item.id === id) || null;
}

export function removeReviewWorkflow(id) {
  writeLocal(readLocal().filter((item) => item.id !== id));

  if (USE_DEV_SYNC) {
    fetch(`${DEV_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' })
      .then(() => window.dispatchEvent(new Event(EVENT)))
      .catch(() => null);
  }
}

export function useReviewWorkflows() {
  const [items, setItems] = useState(readLocal);

  useEffect(() => {
    let active = true;
    const syncLocal = () => {
      if (active) setItems(readLocal());
    };
    const syncRemote = async () => {
      const data = await fetchRemote();
      if (active) setItems(data);
    };

    syncRemote();
    const timer = USE_DEV_SYNC ? window.setInterval(syncRemote, 2000) : null;

    window.addEventListener(EVENT, syncLocal);
    window.addEventListener('storage', syncLocal);
    window.addEventListener('focus', syncRemote);
    return () => {
      active = false;
      if (timer) window.clearInterval(timer);
      window.removeEventListener(EVENT, syncLocal);
      window.removeEventListener('storage', syncLocal);
      window.removeEventListener('focus', syncRemote);
    };
  }, []);

  const create = useCallback((input) => createReviewWorkflow(input), []);
  const update = useCallback((id, patch) => updateReviewWorkflow(id, patch), []);
  const remove = useCallback((id) => removeReviewWorkflow(id), []);

  return { items, create, update, remove };
}
