import { getProjects, getBlogs, SITE_URL } from '@/lib/api';

export default async function sitemap() {
  const [projects, blogs] = await Promise.all([getProjects(), getBlogs()]);

  const staticRoutes = ['', '/about', '/projects', '/skills', '/experience', '/blog', '/contact'].map(
    (route) => ({
      url: `${SITE_URL}${route}`,
      lastModified: new Date(),
    })
  );

  const projectRoutes = projects.map((p) => ({
    url: `${SITE_URL}/projects/${p.slug}`,
    lastModified: new Date(),
  }));

  const blogRoutes = blogs.map((b) => ({
    url: `${SITE_URL}/blog/${b.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...projectRoutes, ...blogRoutes];
}
