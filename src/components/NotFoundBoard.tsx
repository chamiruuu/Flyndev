"use client";

import { usePathname } from "next/navigation";
import FlapText from "@/components/ui/flap";

/** The 404 departures board: one row for the page that was asked for, cancelled. */
export default function NotFoundBoard() {
  const path = usePathname() || "/";
  const dest = path.replace(/^\/+/, "").split("/")[0]?.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12) || "UNKNOWN";

  return (
    <div className="overflow-hidden rounded-card border border-line bg-paper shadow-float">
      <div className="flex items-center justify-between bg-ink px-5 py-3 font-mono text-micro text-canvas">
        <span>DEPARTURES · CMB</span>
        <span className="text-orange">● 1 DELAYED</span>
      </div>
      {/* wide screens: a full board row; phones: the same facts stacked */}
      <div className="hidden grid-cols-[110px_minmax(0,1fr)_70px_140px] gap-4 border-b border-line px-5 py-2.5 font-mono text-micro text-faint sm:grid">
        <span>FLIGHT</span>
        <span>DESTINATION</span>
        <span>GATE</span>
        <span>STATUS</span>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-4 px-5 py-5 sm:grid-cols-[110px_minmax(0,1fr)_70px_140px] sm:items-center">
        <div>
          <p className="mb-1.5 font-mono text-micro text-faint sm:hidden">FLIGHT</p>
          <FlapText slim text="FD-404" />
        </div>
        <div className="min-w-0">
          <p className="mb-1.5 font-mono text-micro text-faint sm:hidden">DESTINATION</p>
          <FlapText text={dest} />
        </div>
        <div>
          <p className="mb-1.5 font-mono text-micro text-faint sm:hidden">GATE</p>
          <FlapText slim text="--" />
        </div>
        <div>
          <p className="mb-1.5 font-mono text-micro text-faint sm:hidden">STATUS</p>
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-orange-soft px-2 py-1 font-mono text-micro text-orange-ink">
            <i className="size-[6px] rounded-full bg-orange" />
            CANCELLED
          </span>
        </div>
      </div>
      <p className="border-t border-dashed border-line-strong bg-canvas px-5 py-3 font-mono text-micro text-muted">
        REQUESTED <span className="break-all text-ink">{path}</span> · NO SUCH ROUTE
      </p>
      <span className="sr-only">The page {path} could not be found.</span>
    </div>
  );
}
