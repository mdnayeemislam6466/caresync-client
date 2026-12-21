import Link from "next/link";
import { Logo } from "./logo";

const XIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
);

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-md text-sm text-muted-foreground">
            CareSync connects patients with verified medical specialists for in-person and online consultations.
          </p>
          <p className="mt-4 max-w-md rounded-xl bg-muted p-3 text-xs text-muted-foreground">
            <strong>Medical disclaimer:</strong> CareSync is a booking and information platform. Content here, including the AI assistant, is not medical advice and
            is not a substitute for a qualified clinician. In an emergency, contact your local emergency services immediately.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {[["/doctors", "Find Specialists"], ["/departments", "Clinics & Departments"], ["/how-it-works", "How It Works"], ["/ai-assistant", "AI Health Assistant"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="hover:text-primary">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold">Company</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/about" className="hover:text-primary">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-primary">Contact Us</Link></li>
          </ul>
          <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="CareSync on X" className="mt-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-muted"><XIcon /></a>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} CareSync. All rights reserved.</div>
    </footer>
  );
}
