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
 * Coverage matrix (4 widths × 3 states = 12 snapshots + 1 determinism):
 *   widths : 240px, 280px, 320px, 360px
 *   states : default, input-focused, prompt-pill-hovered
 *
 * The input has no onFocus inline-style mutation, so its focus snapshot
 * primarily protects against accidental focus-related re-renders, focus
 * ring class changes, or auto-injected focus-visible attrs. The pills DO
 * mutate inline `background` / `borderColor` / `color` on `mouseenter`,
 * so the hover snapshot captures those exact rgba triplets — any palette
 * tweak (or accidental removal of the hover handler) will diff cleanly.
 *
 * To intentionally update the baseline after a deliberate design change:
 *   bunx vitest run -u src/components/__tests__/EventaDentAI.chatPanel.snapshot.test.tsx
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
    if (el.getAttribute("class") === "") el.removeAttribute("class");
    for (const child of Array.from(el.children)) walk(child);
  };
  walk(clone);

  return clone.outerHTML.replace(/></g, ">\n<");
};

const setupPanel = (width: number) => {
  const host = document.createElement("div");
  host.style.width = `${width}px`;
  document.body.appendChild(host);
  render(<ChatWidget />, { container: host });
  openPanel(host);
  return host;
};

describe("EventaDent chat panel — DOM snapshot regression", () => {
  beforeEach(() => cleanup());

  // --------------------------------------------------------------------
  // Default (resting) state
  // --------------------------------------------------------------------
  for (const width of WIDTHS) {
    it(`matches default snapshot at ${width}px`, () => {
      const host = setupPanel(width);
      expect(serializePanel(host)).toMatchSnapshot();
    });
  }

  // --------------------------------------------------------------------
  // Input focused state
  //
  // Captures the panel after the user tabs/clicks into the input.
  // jsdom honors `.focus()` and `:focus` matching, and any focus-driven
  // attribute (autofocus, focus ring class toggles, aria-activedescendant
  // wiring, etc.) will be reflected in the serialized tree.
  // --------------------------------------------------------------------
  for (const width of WIDTHS) {
    it(`matches input-focused snapshot at ${width}px`, () => {
      const host = setupPanel(width);
      const input = host.querySelector(
        "input[placeholder='Ask anything...']"
      ) as HTMLInputElement;
      expect(input).toBeTruthy();
      input.focus();
      // Sanity: focus actually landed where we expect.
      expect(document.activeElement).toBe(input);
      expect(serializePanel(host)).toMatchSnapshot();
    });
  }

  // --------------------------------------------------------------------
  // Prompt-pill hover state
  //
  // Pills mutate inline `background` / `borderColor` / `color` via
  // onMouseEnter. We fire `mouseenter` on the first pill and snapshot
  // the whole panel — this captures the exact rgba values used for the
  // hover treatment so any palette drift (or accidental removal of the
  // handler) shows up as a clean diff against this baseline.
  // --------------------------------------------------------------------
  for (const width of WIDTHS) {
    it(`matches pill-hovered snapshot at ${width}px`, () => {
      const host = setupPanel(width);
      const pills = Array.from(
        host.querySelectorAll("button")
      ).filter((b) =>
        /max-w-full/.test(b.className) && /whitespace-normal/.test(b.className)
      ) as HTMLButtonElement[];
      expect(pills.length).toBeGreaterThan(0);
      // Hover the first pill only — snapshotting the full panel proves
      // sibling pills retain their resting state (no leaked hover style).
      fireEvent.mouseEnter(pills[0]);
      expect(serializePanel(host)).toMatchSnapshot();
    });
  }

  // --------------------------------------------------------------------
  // Determinism guard — cheap insurance against flaky snapshots.
  // --------------------------------------------------------------------
  it("snapshots are stable across renders (determinism check)", () => {
    const renderOnce = () => {
      cleanup();
      const host = setupPanel(280);
      return serializePanel(host);
    };
    expect(renderOnce()).toBe(renderOnce());
  });
});
