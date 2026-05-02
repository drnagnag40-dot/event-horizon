/**
 * Visual regression snapshot guards for the compact Siri-inspired chat panel.
 *
 * Why DOM snapshots and not pixel snapshots?
 * ------------------------------------------
 * Real pixel diffing requires a headless browser (Playwright/Puppeteer),
 * which is not available in this Vitest+jsdom environment. DOM snapshots
 * are the next best thing: they serialize the *complete rendered structure*
 * — every Tailwind class, every inline style, every text node — at each
 * supported width.
 *
 * Any subtle readability regression (font shrinks from text-[12px] to
 * text-[11px], padding drops from py-1.5 to py-0.5, a max-w cap is removed,
 * a flex-wrap is dropped, etc.) will produce a different serialized tree
 * and fail the snapshot. That gives us coverage well beyond the explicit
 * class-name assertions in `EventaDentAI.chatPanel.test.tsx`.
 *
 * Coverage: 240px, 280px, 320px, 360px (the four canonical widths).
 *
 * To intentionally update the baseline after a deliberate design change,
 * run: `bunx vitest run -u src/components/__tests__/EventaDentAI.chatPanel.snapshot.test.tsx`
 */
import { describe, it, expect, beforeEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { fireEvent } from "@testing-library/dom";
import { ChatWidget } from "../EventaDentAI";

const WIDTHS = [240, 280, 320, 360] as const;

const openPanel = (root: HTMLElement) => {
  const fab = root.querySelector(
    "button[title='EventaDent AI Assistant']"
  ) as HTMLElement | null;
  if (!fab) throw new Error("FAB not found — panel cannot be opened");
  fireEvent.click(fab);
};

/**
 * Stable serializer for the panel's DOM. We strip volatile attributes
 * (data-state ids, aria ids generated per-render, react-internal markers)
 * so the snapshot is deterministic across runs but still captures every
 * class and inline style that affects readability/layout.
 */
const serializePanel = (root: HTMLElement): string => {
  const card = root.querySelector(".siri-panel-card");
  if (!card) throw new Error("Chat panel not rendered");

  const clone = card.cloneNode(true) as HTMLElement;

  // Strip volatile attributes that change per render but don't affect layout.
  const VOLATILE_ATTRS = [
    "id",
    "aria-controls",
    "aria-labelledby",
    "aria-describedby",
    "data-radix-collection-item",
    "data-state",
  ];
  const walk = (el: Element) => {
    for (const attr of VOLATILE_ATTRS) el.removeAttribute(attr);
    // Drop empty class="" artifacts so diffs stay focused.
    if (el.getAttribute("class") === "") el.removeAttribute("class");
    for (const child of Array.from(el.children)) walk(child);
  };
  walk(clone);

  // Pretty-print: each tag on its own line for readable snapshot diffs.
  // We use outerHTML and inject newlines between tags so vitest's diff
  // viewer highlights exactly which class/style changed.
  return clone.outerHTML.replace(/></g, ">\n<");
};

describe("EventaDent chat panel — DOM snapshot regression", () => {
  beforeEach(() => cleanup());

  for (const width of WIDTHS) {
    it(`matches snapshot at ${width}px`, () => {
      const host = document.createElement("div");
      host.style.width = `${width}px`;
      document.body.appendChild(host);
      render(<ChatWidget />, { container: host });
      openPanel(host);

      const serialized = serializePanel(host);
      expect(serialized).toMatchSnapshot();
    });
  }

  it("snapshots are stable across renders (determinism check)", () => {
    // Render the panel twice at the same width and ensure the serialized
    // output is byte-identical. If this ever fails, our serializer is
    // capturing volatile state and snapshot tests will be flaky.
    const renderOnce = () => {
      cleanup();
      const host = document.createElement("div");
      host.style.width = "280px";
      document.body.appendChild(host);
      render(<ChatWidget />, { container: host });
      openPanel(host);
      return serializePanel(host);
    };
    expect(renderOnce()).toBe(renderOnce());
  });
});
