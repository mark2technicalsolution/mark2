"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

interface Turnstile {
  render(element: HTMLElement, options: {
    sitekey: string;
    callback: (token: string) => void;
    "expired-callback": () => void;
    "error-callback": () => void;
    "response-field-name": string;
    size: "flexible";
  }): string;
  remove(id: string): void;
}

export function ContactCaptcha({ siteKey, onToken }: { siteKey: string; onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const widget = (window as Window & { turnstile?: Turnstile }).turnstile;
    if (!ready || !widget || !container.current) return;
    const id = widget.render(container.current, {
      sitekey: siteKey,
      size: "flexible",
      "response-field-name": "turnstileToken",
      callback: token => { setFailed(false); onToken(token); },
      "expired-callback": () => onToken(""),
      "error-callback": () => { setFailed(true); onToken(""); },
    });
    return () => widget.remove(id);
  }, [ready, siteKey, onToken]);

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setReady(true)} onError={() => setFailed(true)} />
      <div ref={container} />
      {failed && <p role="alert">Verification could not load. Refresh the page or contact us by email.</p>}
    </>
  );
}
