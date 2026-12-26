export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

export const ADMIN_URL = (
  process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:5173'
).replace(/\/+$/, '');

async function fetchCms(endpoint, fallback) {
  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      cache: 'no-store',
    });
    if (!res.ok) return fallback;
    return await res.json();
  } catch {
    return fallback;
  }
}

export const defaultAbout = {
  full_name: 'Alex Mercer',
  headline: 'I build fast, resilient web products & custom developer tools.',
  subheadline: 'Full-Stack Engineer & Creative Systems Architect',
  bio: 'Full-stack software engineer specializing in Next.js, Node.js, distributed APIs, and custom content platforms.',
  extended_bio: 'Connect the custom CMS backend on port 5000 to load live editable content.',
  location: 'San Francisco, CA',
  email: 'hello@alexmercer.dev',
  availability: 'Open for select projects',
  years_experience: 6,
  projects_completed: 34,
  happy_clients: 22,
  social_links: {
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    twitter: 'https://x.com',
  },
};

export async function getAbout() {
  return fetchCms('/about', defaultAbout);
}

export async function getSkills() {
  return fetchCms('/skills', []);
}

export async function getProjects(query = '') {
  return fetchCms(`/projects${query}`, []);
}

export async function getProjectBySlug(slug) {
  return fetchCms(`/projects/${encodeURIComponent(slug)}`, null);
}

export async function getBlogs() {
  return fetchCms('/blogs', []);
}

export async function getBlogBySlug(slug) {
  return fetchCms(`/blogs/${encodeURIComponent(slug)}`, null);
}

export async function getExperience() {
  return fetchCms('/experience', []);
}

export async function getTestimonials() {
  return fetchCms('/testimonials', []);
}

export async function getServices() {
  return fetchCms('/services', []);
}

export async function submitContact(payload) {
  const res = await fetch(`${API_BASE_URL}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.details?.[0]?.message || 'Unable to send message.');
  }
  return data;
}
