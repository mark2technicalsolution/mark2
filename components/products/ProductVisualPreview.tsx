"use client";

import { useState } from "react";
import {
  Activity,
  Database,
  Lock,
  ShieldCheck,
  Terminal,
  Layers,
} from "lucide-react";

interface ProductVisualPreviewProps {
  productName: string;
  category: string;
  demoUrl?: string;
}

export function ProductVisualPreview({
  productName,
  category,
}: ProductVisualPreviewProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "security" | "api">("overview");

  return (
    <section className="section-padding border-b border-[var(--color-border)] bg-surface-2/40">
      <div className="container-site">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-1 text-text-muted text-xs font-mono mb-3 uppercase tracking-widest border border-[var(--color-border)] shadow-xs">
            <Activity size={12} className="text-[var(--color-accent)]" />
            Architecture Overview
          </div>
          <h2 className="text-display-sm md:text-display-md font-bold font-display text-text-primary mb-3">
            Built for Reliability &amp; Ownership
          </h2>
          <p className="text-text-secondary text-base md:text-lg font-light">
            Explore the core architecture capabilities available in {productName}.
          </p>
        </div>

        <div className="max-w-5xl mx-auto bg-surface-1 rounded-[var(--radius-xl)] border border-[var(--color-border)] shadow-xl overflow-hidden">
          <div className="bg-surface-2 px-3.5 sm:px-6 py-3 sm:py-4 border-b border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-400/80" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-400/80" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-400/80" />
              </div>
              <div className="h-4 w-[1px] bg-[var(--color-border)] mx-1 shrink-0" />
              <span className="text-[11px] sm:text-xs font-mono font-medium text-text-secondary flex items-center gap-1.5 truncate">
                <Layers size={12} className="text-[var(--color-accent-dark)] shrink-0" />
                {productName} · {category}
              </span>
            </div>

            <div className="flex items-center gap-1 bg-surface-1 p-1 rounded-lg border border-[var(--color-border)] text-xs font-mono overflow-x-auto max-w-full">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`px-2.5 sm:px-3 py-1 rounded-md transition-colors whitespace-nowrap min-h-[32px] ${
                  activeTab === "overview"
                    ? "bg-text-primary text-surface-1 font-semibold"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("security")}
                className={`px-2.5 sm:px-3 py-1 rounded-md transition-colors whitespace-nowrap min-h-[32px] ${
                  activeTab === "security"
                    ? "bg-text-primary text-surface-1 font-semibold"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                Security &amp; RBAC
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("api")}
                className={`px-2.5 sm:px-3 py-1 rounded-md transition-colors whitespace-nowrap min-h-[32px] ${
                  activeTab === "api"
                    ? "bg-text-primary text-surface-1 font-semibold"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                API Integration
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-6 md:p-10 bg-surface-1">
            {activeTab === "overview" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-xl bg-surface-2 border border-[var(--color-border)] space-y-2">
                  <Database size={18} className="text-[var(--color-accent-dark)]" />
                  <h3 className="text-sm font-bold text-text-primary">Relational Data Core</h3>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Structured PostgreSQL schema with transactional integrity, indexes, and backup-ready exports.
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-surface-2 border border-[var(--color-border)] space-y-2">
                  <Layers size={18} className="text-[var(--color-accent-dark)]" />
                  <h3 className="text-sm font-bold text-text-primary">Modular Architecture</h3>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Enable only the modules your team needs today and extend cleanly as operations grow.
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-surface-2 border border-[var(--color-border)] space-y-2">
                  <Activity size={18} className="text-[var(--color-accent-dark)]" />
                  <h3 className="text-sm font-bold text-text-primary">Operational Visibility</h3>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Clean dashboards, structured logs, and exportable reports built around real workflows.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "security" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-5 rounded-xl bg-surface-2 border border-[var(--color-border)]">
                  <ShieldCheck size={18} className="text-emerald-600 mb-2" />
                  <div className="font-bold text-text-primary text-sm">Encrypted Transport</div>
                  <div className="text-text-secondary mt-1 leading-relaxed">
                    HTTPS/TLS enforced in production with secure, HttpOnly session cookies.
                  </div>
                </div>
                <div className="p-5 rounded-xl bg-surface-2 border border-[var(--color-border)]">
                  <Lock size={18} className="text-[var(--color-accent-dark)] mb-2" />
                  <div className="font-bold text-text-primary text-sm">Role-Based Access</div>
                  <div className="text-text-secondary mt-1 leading-relaxed">
                    Server-side authorization enforcing permissions across admin and staff roles.
                  </div>
                </div>
                <div className="p-5 rounded-xl bg-surface-2 border border-[var(--color-border)]">
                  <Database size={18} className="text-blue-600 mb-2" />
                  <div className="font-bold text-text-primary text-sm">Schema Validation</div>
                  <div className="text-text-secondary mt-1 leading-relaxed">
                    Strict server-side input validation and sanitized output rendering.
                  </div>
                </div>
              </div>
            )}

            {activeTab === "api" && (
              <div className="p-5 rounded-xl bg-surface-2 border border-[var(--color-border)] text-xs space-y-3">
                <div className="flex items-center gap-2 text-text-primary font-semibold">
                  <Terminal size={15} className="text-[var(--color-accent-dark)]" />
                  <span>Standard REST / JSON Integration</span>
                </div>
                <p className="text-text-secondary leading-relaxed">
                  Connect {productName} with existing ERPs, mobile apps, payment gateways, and internal tools using documented REST/JSON endpoints secured with server-side authentication.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
