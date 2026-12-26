const crypto = require('crypto');

function safeJsonParse(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `item-${Date.now()}`;
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function calculateReadingTime(content) {
  const words = String(content || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function formatAbout(row) {
  if (!row) return null;
  return {
    id: row.id,
    full_name: row.full_name,
    headline: row.headline,
    subheadline: row.subheadline,
    bio: row.bio,
    extended_bio: row.extended_bio,
    location: row.location,
    email: row.email,
    phone: row.phone,
    availability: row.availability,
    avatar_url: row.avatar_url,
    resume_url: row.resume_url,
    years_experience: Number(row.years_experience || 0),
    projects_completed: Number(row.projects_completed || 0),
    happy_clients: Number(row.happy_clients || 0),
    social_links: safeJsonParse(row.social_links_json, {}),
    updated_at: row.updated_at,
  };
}

function formatProject(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    description: row.description,
    tech_stack: safeJsonParse(row.tech_stack_json, []),
    category: row.category,
    live_url: row.live_url,
    github_url: row.github_url,
    image_url: row.image_url,
    featured: Boolean(row.featured),
    status: row.status,
    sort_order: Number(row.sort_order || 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function formatBlog(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    cover_image: row.cover_image,
    tags: safeJsonParse(row.tags_json, []),
    category: row.category,
    reading_time: Number(row.reading_time || 1),
    published: Boolean(row.published),
    published_at: row.published_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function formatExperience(row) {
  if (!row) return null;
  return {
    id: row.id,
    role: row.role,
    company: row.company,
    location: row.location,
    start_date: row.start_date,
    end_date: row.end_date,
    is_current: Boolean(row.is_current),
    description: row.description,
    highlights: safeJsonParse(row.highlights_json, []),
    type: row.type,
    sort_order: Number(row.sort_order || 0),
    created_at: row.created_at,
  };
}

function formatTestimonial(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    company: row.company,
    quote: row.quote,
    rating: Number(row.rating || 5),
    avatar_url: row.avatar_url,
    featured: Boolean(row.featured),
    sort_order: Number(row.sort_order || 0),
    created_at: row.created_at,
  };
}

function formatService(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    icon: row.icon,
    features: safeJsonParse(row.features_json, []),
    price_label: row.price_label,
    sort_order: Number(row.sort_order || 0),
    created_at: row.created_at,
  };
}

function formatMessage(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    status: row.status,
    email_sent: Boolean(row.email_sent),
    created_at: row.created_at,
  };
}

module.exports = {
  safeJsonParse,
  slugify,
  hashToken,
  calculateReadingTime,
  formatAbout,
  formatProject,
  formatBlog,
  formatExperience,
  formatTestimonial,
  formatService,
  formatMessage,
};
