"use client";

import TargetCursor from "./ui/TargetCursor";

/** The site's mouse cursor: a spinning reticle that locks onto anything clickable. Touch screens keep their own. */
export default function SiteCursor() {
  return (
    <TargetCursor
      targetSelector=".cursor-target, a[href], button:not(:disabled), summary"
      cursorColor="#141414"
      cursorColorOnTarget="#f4511e"
      blendMode="normal"
      spinDuration={2}
      hideDefaultCursor
      parallaxOn
    />
  );
}
