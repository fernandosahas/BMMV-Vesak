import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin — Vesak Lantern Competition 2026',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-vesak-bg">{children}</div>;
}
