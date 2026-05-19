import type { Metadata } from 'next';
import { Cinzel, Cormorant_Garamond } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const cinzel = Cinzel({ subsets: ['latin'], variable: '--font-cinzel', weight: ['400', '600', '700', '900'] });
const cormorant = Cormorant_Garamond({ subsets: ['latin'], variable: '--font-cormorant', weight: ['300', '400', '500', '600'], style: ['normal', 'italic'] });

export const metadata: Metadata = {
  title: 'Vesak Lantern Competition 2026 | Badulla Central College',
  description: 'Vote for the best Vesak lantern at Badulla Central College Vesak Lantern Competition 2026. Cast your votes and celebrate the sacred festival of lights.',
  keywords: ['Vesak', 'lantern', 'competition', 'Badulla Central College', '2026', 'Sri Lanka', 'Buddhism'],
  openGraph: {
    title: 'Vesak Lantern Competition 2026 | Badulla Central College',
    description: 'Vote for the best Vesak lantern at Badulla Central College.',
    type: 'website',
    locale: 'en_LK',
  },
  themeColor: '#0a0608',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${cormorant.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="bg-vesak-bg text-gold-100 font-body antialiased min-h-screen">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: '#1a0e15',
              color: '#f4c542',
              border: '1px solid #2a1f25',
              fontFamily: 'var(--font-cormorant)',
              fontSize: '1rem',
            },
          }}
        />
      </body>
    </html>
  );
}
