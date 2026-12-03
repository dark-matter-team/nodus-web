const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5033'
).replace(/\/+$/, '');

export async function fetchPublicRoadmaps({
  search = '',
  tag = '',
  level = '',
  page = 1,
  pageSize = 12,
  signal,
} = {}) {
  const params = new URLSearchParams();

  if (search.trim()) params.set('search', search.trim());
  if (tag.trim()) params.set('tag', tag.trim());
  if (level) params.set('level', level);
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));

  const response = await fetch(
    `${API_BASE_URL}/api/public-roadmaps?${params.toString()}`,
    { signal }
  );

  if (!response.ok) {
    let message = `Failed to load catalog (${response.status})`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
    } catch {
      // Ignore non-JSON error bodies
    }
    throw new Error(message);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}