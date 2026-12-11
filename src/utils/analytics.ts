import { BASE_URL } from '@/api/client';

const VID_KEY = 'propportal_vid';
// Dashboards are never tracked; the server also ignores them.
const UNTRACKED = /^\/(admin|agent)(\/|$)/;

function visitorId(): string | null {
  try {
    let id = localStorage.getItem(VID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VID_KEY, id);
    }
    return id;
  } catch {
    return null; // storage blocked: skip tracking rather than invent an id
  }
}

let last = { path: '', at: 0 };

/** Fire-and-forget page view. Never throws, never blocks the UI, honours Do Not Track. */
export function trackPageView(pathname: string): void {
  if (UNTRACKED.test(pathname) || navigator.doNotTrack === '1') return;
  const now = Date.now();
  if (last.path === pathname && now - last.at < 2000) return; // React StrictMode / double navigation
  last = { path: pathname, at: now };
  const id = visitorId();
  if (!id) return;
  void fetch(`${BASE_URL}/analytics/pageview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: pathname, visitorId: id }),
    keepalive: true,
  }).catch(() => undefined);
}
