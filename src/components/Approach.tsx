"use client";

import { checklist } from "@/lib/site";
import { usePreflightChecklist } from "@/hooks/usePreflightChecklist";
import PreflightChecklist from "./why/PreflightChecklist";
import PreflightStatus from "./why/PreflightStatus";
import { SectionLabel } from "./ui";

export default function Approach() {
  // One hook drives both components, so the status box follows every toggle instantly.
  const { checked, flash, toggle, panelRef } = usePreflightChecklist(checklist.length);

  return (
    <section id="about" className="section">
      <span id="why" className="absolute top-0" aria-hidden="true" />
      <div className="wrap grid items-center gap-12 lg:grid-cols-2 xl:gap-20">
        <div>
          <SectionLabel index="05" label="Why Flyndev" meta="Pre-flight checklist" />
          {/* Two set lines, so "journey." never ends up alone on a third line. */}
          <h2 className="h-section mt-6">
            <span className="block">A different approach.</span>
            <span className="block">
              A better <span className="accent">journey.</span>
            </span>
          </h2>
          <p className="lede mt-5">
            Choosing the right technology partner makes all the difference. At Flyndev, we believe great results come from
            understanding your business, making informed decisions and keeping everything transparent. From the first
            conversation to the final delivery, we put clarity, collaboration and purpose at the centre of every project.
          </p>
          <div className="mt-8">
            <PreflightStatus checked={checked} total={checklist.length} />
          </div>
        </div>

        <PreflightChecklist items={checklist} checked={checked} flash={flash} onToggle={toggle} panelRef={panelRef} />
      </div>
    </section>
  );
}
