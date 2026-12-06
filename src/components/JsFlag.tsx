"use client";

import { useLayoutEffect } from "react";

/**
 * Keeps the "js" class on <html>. The inline script in layout.tsx adds it before paint, but when the first
 * render cannot be reused (a browser extension that edits the page before React starts is enough), React
 * redraws the document and drops any class it did not set itself. Without "js" the page falls back to its
 * no-JavaScript versions (the static Process route, visible reveals). This puts it back straight away.
 */
export default function JsFlag() {
  useLayoutEffect(() => {
    const html = document.documentElement;
    const ensure = () => {
      if (!html.classList.contains("js")) html.classList.add("js");
    };
    ensure();
    const mo = new MutationObserver(ensure);
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return null;
}
