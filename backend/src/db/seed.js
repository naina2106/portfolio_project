const bcrypt = require('bcryptjs');
const config = require('../config/env');
const { initDb, queryOne, run } = require('./database');

async function seedDatabase({ force = false } = {}) {
  await initDb();

  // 1. Seed default Admin user
  const existingAdmin = queryOne('SELECT id FROM users WHERE email = ?', [config.adminEmail.toLowerCase()]);
  if (!existingAdmin) {
    const hash = await bcrypt.hash(config.adminPassword, 10);
    run(
      'INSERT INTO users (name, email, password_hash, role, avatar_url) VALUES (?, ?, ?, ?, ?)',
      [config.adminName, config.adminEmail.toLowerCase(), hash, 'admin', '']
    );
  }

  // 2. Seed About profile (singleton row id = 1)
  const existingAbout = queryOne('SELECT id FROM about WHERE id = 1');
  if (!existingAbout || force) {
    if (existingAbout && force) {
      run('DELETE FROM about WHERE id = 1');
    }
    const socialLinks = JSON.stringify({
      github: 'https://github.com/alexmercer',
      linkedin: 'https://linkedin.com/in/alexmercer',
      twitter: 'https://x.com/alexmercer',
      website: 'https://alexmercer.dev',
    });
    run(
      `INSERT INTO about (
        id, full_name, headline, subheadline, bio, extended_bio, location, email, phone,
        availability, avatar_url, resume_url, years_experience, projects_completed, happy_clients,
        social_links_json
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'Alex Mercer',
        'I build fast, resilient web products & custom developer tools.',
        'Full-Stack Engineer & Creative Systems Architect',
        'Full-stack software engineer specializing in Next.js, Node.js, distributed APIs, and custom content platforms. Over the past 6 years I have shipped production SaaS dashboards, commerce engines, and bespoke design systems for ambitious startups.',
        'My work sits at the intersection of clean systems engineering and tactile product design. Whether architecting a zero-downtime REST API, modeling relational data schemas, or tuning Core Web Vitals and micro-interactions, I obsess over reliability and speed.\n\nOutside of client work I write deep-dive engineering essays, maintain open-source tooling, and mentor junior developers moving from prototypes to production.',
        'San Francisco, CA (Remote Worldwide)',
        'hello@alexmercer.dev',
        '+1 (415) 555-0194',
        'Open for freelance & advisory work',
        '',
        '/resume',
        6,
        34,
        22,
        socialLinks,
      ]
    );
  }

  // 3. Seed Skills
  const skillCount = queryOne('SELECT COUNT(*) AS count FROM skills').count;
  if (skillCount === 0 || force) {
    if (force) run('DELETE FROM skills');
    const skills = [
      ['TypeScript', 'Frontend', 95, 'code', 1],
      ['React & Next.js', 'Frontend', 96, 'layers', 2],
      ['Tailwind CSS', 'Frontend', 94, 'palette', 3],
      ['Framer Motion', 'Frontend', 85, 'sparkles', 4],
      ['Node.js & Express', 'Backend', 94, 'server', 5],
      ['PostgreSQL & SQLite', 'Backend', 90, 'database', 6],
      ['REST & GraphQL APIs', 'Backend', 93, 'network', 7],
      ['JWT & Auth Security', 'Backend', 89, 'shield', 8],
      ['Docker & CI/CD', 'DevOps', 82, 'box', 9],
      ['Vercel / Railway / Render', 'DevOps', 90, 'cloud', 10],
      ['Redis & Caching', 'DevOps', 78, 'zap', 11],
      ['System Design & UI/UX', 'Design', 86, 'layout', 12],
    ];
    skills.forEach((s) => {
      run(
        'INSERT INTO skills (name, category, proficiency, icon, sort_order) VALUES (?, ?, ?, ?, ?)',
        s
      );
    });
  }

  // 4. Seed Projects
  const projectCount = queryOne('SELECT COUNT(*) AS count FROM projects').count;
  if (projectCount === 0 || force) {
    if (force) run('DELETE FROM projects');
    const projects = [
      [
        'Atlas Custom CMS',
        'atlas-custom-cms',
        'A lightweight headless CMS built from scratch with Node.js, Express, JWT refresh tokens, media management, and a React studio.',
        'Atlas was designed for teams that want full ownership of their content models without third-party SaaS lock-in.\n\nIt features role-based JWT authentication with rotating refresh tokens, Zod schema validation on every endpoint, local and cloud-ready file uploads via Multer, and a snappy admin studio built with React and Tailwind CSS.\n\nKey highlights:\n• Zero external headless CMS dependencies\n• Portable relational schema compatible with SQLite & PostgreSQL\n• Integrated contact inbox with SMTP notifications\n• Clean REST API consumed directly by Next.js App Router pages',
        JSON.stringify(['Next.js', 'React', 'Node.js', 'Express', 'SQLite', 'PostgreSQL', 'JWT', 'Tailwind CSS']),
        'Full-Stack',
        'https://atlas-cms.example.com',
        'https://github.com/alexmercer/atlas-cms',
        'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
        1,
        'published',
        1,
      ],
      [
        'PulseMetrics Analytics',
        'pulsemetrics-analytics',
        'Real-time SaaS revenue and product telemetry dashboard handling 250k+ daily events with sub-100ms filtered queries.',
        'PulseMetrics consolidates billing events, activation funnels, and retention cohorts into a single executive view.\n\nBuilt with materialized rollups in PostgreSQL, incremental Next.js static rendering, and accessible keyboard-first filters for product managers.',
        JSON.stringify(['TypeScript', 'Next.js', 'PostgreSQL', 'Node.js', 'Chart.js', 'Docker']),
        'SaaS',
        'https://pulsemetrics.example.com',
        'https://github.com/alexmercer/pulsemetrics',
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
        1,
        'published',
        2,
      ],
      [
        'Fieldnote Editorial Engine',
        'fieldnote-editorial-engine',
        'Markdown-first publishing platform with instant search, custom typography presets, and automated social card generation.',
        'Fieldnote lets independent writers publish long-form technical essays with zero JavaScript bloat on reader pages.\n\nScores 100/100 across Lighthouse Performance, Accessibility, Best Practices, and SEO.',
        JSON.stringify(['Next.js', 'Tailwind CSS', 'MDX', 'Express', 'SEO']),
        'Web App',
        'https://fieldnote.example.com',
        'https://github.com/alexmercer/fieldnote',
        'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
        1,
        'published',
        3,
      ],
      [
        'Northstar Commerce Kit',
        'northstar-commerce-kit',
        'Headless storefront and inventory API built for boutique hardware brands with multi-currency checkout flows.',
        'Designed to replace sluggish monolithic themes with edge-cached catalog pages, optimistic cart updates, and a crisp inventory management console.',
        JSON.stringify(['React', 'Node.js', 'Stripe', 'PostgreSQL', 'Tailwind CSS']),
        'E-Commerce',
        'https://northstar.example.com',
        'https://github.com/alexmercer/northstar-commerce',
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
        0,
        'published',
        4,
      ],
    ];
    projects.forEach((p) => {
      run(
        `INSERT INTO projects (
          title, slug, summary, description, tech_stack_json, category,
          live_url, github_url, image_url, featured, status, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        p
      );
    });
  }

  // 5. Seed Blogs
  const blogCount = queryOne('SELECT COUNT(*) AS count FROM blogs').count;
  if (blogCount === 0 || force) {
    if (force) run('DELETE FROM blogs');
    const blogs = [
      [
        'Building a Custom Headless CMS From Scratch in 14 Days',
        'building-custom-headless-cms-14-days',
        'Why rolling a lean Express + SQL CMS beats bloated SaaS platforms when you need full ownership over schema, auth, and deployment.',
        `Modern headless CMS platforms are powerful, yet for client portfolios and focused product sites they often bring heavy pricing tiers, opaque query languages, and vendor lock-in.\n\n## 1. Model Content Around Clear Contracts\n\nStart with ten core tables: users, refresh_tokens, about, skills, projects, blogs, experience, testimonials, services, messages, and media. Every resource exposes predictable REST endpoints with strict Zod validation.\n\n## 2. Treat Authentication Seriously\n\nPair short-lived JWT access tokens (1 hour) with rotating refresh tokens stored hashed in the database. That gives your admin studio seamless silent renewal without sacrificing revocation.\n\n## 3. Keep Media Uploads Simple\n\nMulter with MIME allow-listing, size limits, and randomized filenames covers 95% of needs locally—and wraps cleanly behind a single storage adapter when you graduate to S3 or Cloudinary.\n\n## 4. Connect Next.js With Graceful Fallbacks\n\nFetching dynamically with short revalidation keeps content fresh while ensuring search engines receive complete, indexable HTML on the very first byte.`,
        'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
        JSON.stringify(['CMS', 'Node.js', 'Architecture', 'Next.js']),
        'Architecture',
        6,
        1,
        '2026-12-10',
      ],
      [
        'Designing Resilient JWT Access + Refresh Token Flows',
        'designing-resilient-jwt-refresh-flows',
        'A practical walkthrough of hashed refresh tokens, axios/fetch interceptors, and preventing silent logout loops in React admin panels.',
        `Many tutorials stop after issuing a single 30-day JWT. In production admin panels, you want short-lived access tokens paired with a clean refresh mechanism.\n\n## Store Only Token Hashes\n\nNever store raw refresh tokens in your database. Hash them with SHA-256 before persistence so a read-only database leak cannot mint valid sessions.\n\n## Deduplicate Concurrent Refresh Calls\n\nWhen a dashboard loads five widgets simultaneously with an expired access token, queue all pending requests behind a single in-flight refresh promise. Once the fresh token arrives, replay them cleanly.\n\n## Revoke On Logout\n\nAlways delete the refresh token hash server-side when the user signs out, and clear local state immediately.`,
        'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&q=80',
        JSON.stringify(['Security', 'JWT', 'Express', 'React']),
        'Security',
        5,
        1,
        '2026-11-28',
      ],
      [
        'Core Web Vitals Checklist for Content-Driven Portfolios',
        'core-web-vitals-checklist-portfolios',
        'Practical layout, image, and rendering patterns that push developer portfolios cleanly into the 98–100 Lighthouse range.',
        `A portfolio is your first technical impression. Slow hero animations, un-sized images, and heavy client bundles immediately undercut your credibility.\n\n## Reserve Layout Space Early\n\nUse explicit aspect ratios on project thumbnails and blog covers to keep Cumulative Layout Shift (CLS) near zero.\n\n## Server-Render Critical Copy\n\nRender your headline, summary, and project titles on the server so users and crawlers see real content immediately.\n\n## Animate Compositor-Only Properties\n\nStick to transform and opacity for scroll reveals and hover lifts—never animate width, height, or top/left.`,
        'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1200&q=80',
        JSON.stringify(['Performance', 'SEO', 'Frontend', 'Next.js']),
        'Performance',
        4,
        1,
        '2026-11-12',
      ],
    ];
    blogs.forEach((b) => {
      run(
        `INSERT INTO blogs (
          title, slug, excerpt, content, cover_image, tags_json, category,
          reading_time, published, published_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        b
      );
    });
  }

  // 6. Seed Experience
  const expCount = queryOne('SELECT COUNT(*) AS count FROM experience').count;
  if (expCount === 0 || force) {
    if (force) run('DELETE FROM experience');
    const experience = [
      [
        'Senior Full-Stack Engineer',
        'Linearity Labs',
        'San Francisco, CA (Remote)',
        '2024-02',
        '',
        1,
        'Leading architecture for multi-tenant SaaS workspaces, custom CMS tooling, and customer-facing analytics dashboards.',
        JSON.stringify([
          'Reduced median API latency from 240ms to 68ms via query optimization and smart caching',
          'Built a custom React + Express publishing platform replacing two paid third-party tools',
          'Mentored 4 engineers across TypeScript, API design, and automated integration testing',
        ]),
        'work',
        1,
      ],
      [
        'Full-Stack Software Engineer',
        'Harbor Commerce',
        'Seattle, WA',
        '2021-08',
        '2024-01',
        0,
        'Engineered storefront apps, checkout APIs, and internal operations dashboards powering 120+ boutique brands.',
        JSON.stringify([
          'Migrated legacy storefront pages to Next.js App Router, lifting conversion by 18%',
          'Designed webhook retry queues ensuring 99.98% order fulfillment reliability',
        ]),
        'work',
        2,
      ],
      [
        'Frontend Developer',
        'Studio Drift',
        'Austin, TX',
        '2019-06',
        '2021-07',
        0,
        'Crafted interactive marketing sites, design systems, and bespoke portfolio experiences for venture-backed startups.',
        JSON.stringify([
          'Delivered 16 responsive client launches with consistent 95+ Lighthouse scores',
          'Authored reusable Tailwind component library adopted across all agency projects',
        ]),
        'work',
        3,
      ],
      [
        'B.S. in Computer Science',
        'University of Washington',
        'Seattle, WA',
        '2015-09',
        '2019-05',
        0,
        'Focused on distributed systems, human-computer interaction, and relational databases.',
        JSON.stringify(['Graduated with Honors', 'Teaching Assistant — Web Engineering']),
        'education',
        4,
      ],
    ];
    experience.forEach((e) => {
      run(
        `INSERT INTO experience (
          role, company, location, start_date, end_date, is_current,
          description, highlights_json, type, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        e
      );
    });
  }

  // 7. Seed Testimonials
  const testimonialCount = queryOne('SELECT COUNT(*) AS count FROM testimonials').count;
  if (testimonialCount === 0 || force) {
    if (force) run('DELETE FROM testimonials');
    const testimonials = [
      [
        'Maya Patel',
        'VP of Product',
        'Linearity Labs',
        'Alex combines rare architectural rigor with sharp visual taste. Our custom CMS shipped weeks ahead of schedule and our content team genuinely loves using it every day.',
        5,
        '',
        1,
        1,
      ],
      [
        'Daniel Brooks',
        'Founder & CEO',
        'Harbor Commerce',
        'When our checkout latency threatened a major holiday launch, Alex diagnosed the bottleneck in an afternoon and re-architected our API cleanly with zero downtime.',
        5,
        '',
        1,
        2,
      ],
      [
        'Elena Novak',
        'Creative Director',
        'Studio Drift',
        'Every handoff feels effortless. Animations stay silky smooth, responsive layouts never break, and the underlying code is crystal clear for future maintainers.',
        5,
        '',
        1,
        3,
      ],
    ];
    testimonials.forEach((t) => {
      run(
        `INSERT INTO testimonials (
          name, role, company, quote, rating, avatar_url, featured, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        t
      );
    });
  }

  // 8. Seed Services
  const serviceCount = queryOne('SELECT COUNT(*) AS count FROM services').count;
  if (serviceCount === 0 || force) {
    if (force) run('DELETE FROM services');
    const services = [
      [
        'Full-Stack Web Applications',
        'End-to-end engineering of fast, maintainable React / Next.js applications backed by clean Node.js REST APIs and relational databases.',
        'code',
        JSON.stringify(['Next.js App Router & SSR', 'REST API Architecture', 'Automated Validation & Error Handling', 'Production Deployment']),
        'From $4,500',
        1,
      ],
      [
        'Custom CMS & Admin Studios',
        'Tailor-made content management platforms built from scratch with JWT security, media libraries, and zero recurring SaaS vendor fees.',
        'layers',
        JSON.stringify(['Custom Content Models', 'JWT Access + Refresh Auth', 'Media Upload System', 'Role-Ready Admin UI']),
        'From $3,800',
        2,
      ],
      [
        'Performance & SEO Audits',
        'Deep diagnostics and hands-on optimization to elevate Core Web Vitals, accessibility, metadata structure, and API response times.',
        'zap',
        JSON.stringify(['Core Web Vitals Tuning', 'SQL & API Profiling', 'Technical SEO & Sitemaps', 'Bundle Reduction']),
        'From $1,500',
        3,
      ],
    ];
    services.forEach((s) => {
      run(
        `INSERT INTO services (
          title, description, icon, features_json, price_label, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        s
      );
    });
  }

  // 9. Seed sample Contact Messages
  const messageCount = queryOne('SELECT COUNT(*) AS count FROM messages').count;
  if (messageCount === 0) {
    run(
      'INSERT INTO messages (name, email, subject, message, status, email_sent) VALUES (?, ?, ?, ?, ?, ?)',
      [
        'Jordan Lee',
        'jordan@northstar.io',
        'Custom CMS + Portfolio Redesign',
        'Hi Alex! Loved your Atlas CMS write-up. We are looking to rebuild our studio portfolio with a lightweight custom backend in Q1. Would you be open to a quick scoping call?',
        'unread',
        0,
      ]
    );
    run(
      'INSERT INTO messages (name, email, subject, message, status, email_sent) VALUES (?, ?, ?, ?, ?, ?)',
      [
        'Priya Sharma',
        'priya@craftops.dev',
        'API Performance Review',
        'Our Express API slows down under concurrent dashboard loads. Would love to book a 1-week performance audit.',
        'read',
        0,
      ]
    );
  }
}

if (require.main === module) {
  const force = process.argv.includes('--force');
  seedDatabase({ force })
    .then(() => {
      console.log(`Database seeded successfully${force ? ' (force reset)' : ''}.`);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to seed database:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
