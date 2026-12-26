import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getAbout, SITE_URL } from '@/lib/api';

export async function generateMetadata() {
  const about = await getAbout();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${about.full_name} — ${about.subheadline || 'Portfolio'}`,
      template: `%s | ${about.full_name}`,
    },
    description: about.bio,
    openGraph: {
      title: `${about.full_name} — Portfolio`,
      description: about.bio,
      type: 'website',
    },
  };
}

export default async function RootLayout({ children }) {
  const about = await getAbout();

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Navbar brandName={about.full_name} />
        <main className="flex-1">{children}</main>
        <Footer about={about} />
      </body>
    </html>
  );
}
