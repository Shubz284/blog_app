import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-body' });
const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-heading' });

export const metadata: Metadata = {
  title: 'Blog Manager',
  description: 'Full-stack blog management application',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${grotesk.variable}`}>
        <header className="header">
          <Link href="/" className="logo">Blog Manager</Link>
          <Link href="/posts/new" className="btn btn-primary">Add post</Link>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}