"use client";
import Script from "next/script";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    google?: { accounts: { id: { initialize: (c: unknown) => void; renderButton: (el: HTMLElement, o: unknown) => void } } };
  }
}

export function GoogleButton({ onToken }: { onToken: (idToken: string) => void }) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef(onToken);
  cb.current = onToken;

  const init = () => {
    if (!clientId || !window.google || !ref.current) return;
    window.google.accounts.id.initialize({ client_id: clientId, callback: (r: { credential: string }) => cb.current(r.credential) });
    window.google.accounts.id.renderButton(ref.current, { theme: "outline", size: "large", width: 340, text: "continue_with" });
  };
  useEffect(init);

  if (!clientId) return <p className="text-center text-xs text-muted-foreground">Google sign-in is not configured for this environment.</p>;
  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onLoad={init} />
      <div ref={ref} className="flex justify-center" />
    </>
  );
}
