"use client";

import { checklist } from "@/lib/site";
import { usePreflightChecklist } from "@/hooks/usePreflightChecklist";
import PreflightChecklist from "./why/PreflightChecklist";
import PreflightStatus from "./why/PreflightStatus";
import { Eyebrow } from "./ui";

export default function Approach() {
  // One hook drives both components, so the status box follows every toggle instantly.
  const { checked, flash, toggle, panelRef } = usePreflightChecklist(checklist.length);

  return (
    <section id="about" className="relative flex min-h-[100svh] items-center py-20 sm:py-24 lg:pb-12 lg:pt-[100px]">
      <span id="why" className="absolute top-0" aria-hidden="true" />
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,560px)_minmax(0,692px)] lg:justify-between">
        <div>
          <Eyebrow label="Why Flyndev" />
          {/* Two set lines, so "journey." never ends up alone on a third line. */}
          <h2 className="h-display mt-4 text-[clamp(40px,4.6vw,66px)]">
            <span className="block sm:whitespace-nowrap">A different approach.</span>
            <span className="block sm:whitespace-nowrap">
              A better <span className="accent">journey.</span>
            </span>
          </h2>
          <p className="lede mt-6 max-w-[543px]">
            Choosing the right technology partner makes all the difference. At Flyndev, we believe great results come from
            understanding your business, making informed decisions and keeping everything transparent. From the first
            conversation to the final delivery, we put clarity, collaboration and purpose at the centre of every project.
          </p>
          <div className="mt-[30px]">
            <PreflightStatus checked={checked} total={checklist.length} />
          </div>
        </div>

        <PreflightChecklist items={checklist} checked={checked} flash={flash} onToggle={toggle} panelRef={panelRef} />
      </div>
    </section>
  );
}
