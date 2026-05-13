const API_BASE = '/api';

export async function createPoll(title, options) {
  const res = await fetch(`${API_BASE}/polls`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, options }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getPoll(shareCode) {
  const res = await fetch(`${API_BASE}/polls/${encodeURIComponent(shareCode)}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function addOption(shareCode, label) {
  const res = await fetch(`${API_BASE}/polls/${encodeURIComponent(shareCode)}/options`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ label }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getMatchup(shareCode) {
  const res = await fetch(`${API_BASE}/polls/${encodeURIComponent(shareCode)}/matchup`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function submitResult(shareCode, matchupId, winnerId) {
  const res = await fetch(`${API_BASE}/polls/${encodeURIComponent(shareCode)}/result`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ matchupId, winnerId }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getRankings(shareCode) {
  const res = await fetch(`${API_BASE}/polls/${encodeURIComponent(shareCode)}/rankings`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
