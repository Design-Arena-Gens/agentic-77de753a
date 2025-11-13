import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Viral Shorts Agent',
  description: 'Generate viral YouTube Shorts scripts, hooks, captions, and more.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="header">
            <h1>Viral Shorts Agent</h1>
            <p className="tagline">From idea to viral-ready YouTube Short in seconds</p>
          </header>
          <main>{children}</main>
          <footer className="footer">
            <p>Built for creators. Deploy on Vercel.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
