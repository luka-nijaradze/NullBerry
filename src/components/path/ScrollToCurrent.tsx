"use client";

import { useEffect } from "react";

/** On load, scrolls the current lesson into view if it's further down the page. */
export function ScrollToCurrent({ id }: { id: string }) {
  useEffect(() => {
    const element = document.getElementById(id);
    if (!element) return;
    if (element.getBoundingClientRect().top > window.innerHeight * 0.75) {
      element.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [id]);
  return null;
}
