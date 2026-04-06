import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Formblatt Kalkulation',
  description: 'Web-App zur Kalkulation von Formblatt 221, 222 und 223'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>
        <div className="shell">
          <header className="topbar">
            <div>
              <h1>Formblatt Kalkulation</h1>
              <p>MVP für 221 / 222 / 223 mit Plausibilitätsprüfung</p>
            </div>
            <nav>
              <a href="/">Dashboard</a>
              <a href="/projects/new">Neues Projekt</a>
            </nav>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
