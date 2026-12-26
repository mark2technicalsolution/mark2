"use client";

import { MessageCircle } from "lucide-react";

interface WhatsAppButtonProps {
  enabled?: boolean;
  phoneNumber?: string;
  message?: string;
}

export function WhatsAppButton({
  enabled = false,
  phoneNumber = "",
  message = "Hi! I'd like to discuss a project with MARK2.",
}: WhatsAppButtonProps) {
  const digits = phoneNumber.replace(/\D/g, "");
  if (!enabled || digits.length < 8) return null;

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white shadow-lg hover:shadow-xl transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
    >
      <MessageCircle size={20} strokeWidth={2} aria-hidden="true" />
      <span className="hidden sm:inline text-xs font-semibold tracking-wide">
        WhatsApp
      </span>
    </a>
  );
}
