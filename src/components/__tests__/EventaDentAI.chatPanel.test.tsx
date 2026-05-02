/**
 * Visual regression guards for the compact Siri-inspired chat panel.
 *
 * jsdom does not compute real CSS layout, so true pixel diffing requires a
 * headless browser. Instead, these tests render the panel at multiple
 * container widths and assert the *structural CSS guards* that prevent
 * wrapping/overflow regressions at 280px (the panel's design width):
 *
 *   - bubbles cap at max-w-[85%] and use overflow-wrap: anywhere
 *   - the prompt-pill row uses flex-wrap and pills can shrink/wrap
 *   - the input row uses min-w-0 so the input shrinks inside its flex parent
 *   - the panel itself is exactly 280px wide and clips with overflow-hidden
 *
 * If a future edit removes any of these guards, this test fails — which is
 * the same regression we just fixed manually in the browser.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { screen, fireEvent } from "@testing-library/dom";
import { ChatWidget } from "../EventaDentAI";

const WIDTHS = [240, 260, 280, 300, 320, 360];

const openPanel = () => {
  // The FAB is the only <button> rendered initially.
  const fab = document.querySelector("button[title='EventaDent AI Assistant']");
  expect(fab).toBeTruthy();
  fireEvent.click(fab as Element);
};

describe("EventaDent compact chat panel — wrapping/overflow guards", () => {
  beforeEach(() => cleanup());

  for (const width of WIDTHS) {
    describe(`at container width ${width}px`, () => {
      beforeEach(() => {
        // Constrain the rendering tree so any future width:auto regression
        // would be caught by the structural assertions below.
        const host = document.createElement("div");
        host.style.width = `${width}px`;
        document.body.appendChild(host);
        render(<ChatWidget />, { container: host });
        openPanel();
      });

      it("panel card is fixed at 280px and clips overflow", () => {
        const card = document.querySelector(".siri-panel-card") as HTMLElement;
        expect(card).toBeTruthy();
        expect(card.className).toMatch(/w-\[280px\]/);
        expect(card.className).toMatch(/overflow-hidden/);
      });

      it("message bubbles cap width and break long unbreakable strings", () => {
        // The welcome assistant bubble is rendered on open.
        const bubble = screen.getByText(/Welcome to EventaDent/i);
        expect(bubble.className).toMatch(/max-w-\[85%\]/);
        expect(bubble.className).toMatch(/whitespace-pre-wrap/);
        // overflowWrap / wordBreak are applied via inline style.
        expect(bubble.style.overflowWrap).toBe("anywhere");
        expect(bubble.style.wordBreak).toBe("break-word");
      });

      it("quick-prompt row wraps and pills cannot exceed panel width", () => {
        const pill = screen.getByRole("button", {
          name: /Find implant congresses in 2025/i,
        });
        // Pill itself
        expect(pill.className).toMatch(/max-w-full/);
        expect(pill.className).toMatch(/break-words/);
        expect(pill.className).toMatch(/whitespace-normal/);
        // Parent row must be flex-wrap so pills flow to a new line at 280px.
        const row = pill.parentElement as HTMLElement;
        expect(row.className).toMatch(/flex-wrap/);
      });

      it("input row uses min-w-0 so the input shrinks inside flex", () => {
        const input = screen.getByPlaceholderText(
          "Ask anything..."
        ) as HTMLInputElement;
        expect(input.className).toMatch(/min-w-0/);
        expect(input.className).toMatch(/flex-1/);
        // Send button must be flex-shrink-0 so it never gets squeezed off.
        const sendBtn = input.parentElement?.querySelector(
          "button"
        ) as HTMLElement;
        expect(sendBtn.className).toMatch(/flex-shrink-0/);
      });

      // ---------------------------------------------------------------
      // Readability + sizing guards
      // ---------------------------------------------------------------
      // These assertions ensure that even at the narrowest supported width
      // (240px), the input field and prompt pills retain a legible font size
      // and reasonable touch target padding — and never exceed the panel.
      it("input remains readable: font >= 12px, rounded, padded", () => {
        const input = screen.getByPlaceholderText(
          "Ask anything..."
        ) as HTMLInputElement;
        // Font size must be >= 12px so the placeholder/text stays legible.
        const fontMatch = input.className.match(/text-\[(\d+(?:\.\d+)?)px\]/);
        expect(fontMatch).toBeTruthy();
        const fontPx = parseFloat(fontMatch![1]);
        expect(fontPx).toBeGreaterThanOrEqual(12);
        // Pill-shaped input with horizontal padding — prevents the caret from
        // hugging the edge and keeps the field tappable.
        expect(input.className).toMatch(/rounded-full/);
        expect(input.className).toMatch(/px-3/);
        expect(input.className).toMatch(/py-1\.5/);
        // The input must never render wider than its 280px panel parent.
        // (jsdom doesn't lay out, but offsetWidth defaults to 0, so we
        // assert via the structural cap: flex-1 + min-w-0 + parent overflow.)
        const row = input.parentElement as HTMLElement;
        expect(row.className).toMatch(/flex/);
      });

      it("send button is a fixed, tappable circle (>= 24px)", () => {
        const input = screen.getByPlaceholderText(
          "Ask anything..."
        ) as HTMLInputElement;
        const sendBtn = input.parentElement?.querySelector(
          "button"
        ) as HTMLElement;
        // Hard-coded square dimensions — must not collapse at 240px.
        const wMatch = sendBtn.className.match(/w-(\d+)/);
        const hMatch = sendBtn.className.match(/h-(\d+)/);
        expect(wMatch).toBeTruthy();
        expect(hMatch).toBeTruthy();
        // Tailwind w-7 = 28px, w-6 = 24px. Require at least 24px.
        expect(parseInt(wMatch![1], 10) * 4).toBeGreaterThanOrEqual(24);
        expect(parseInt(hMatch![1], 10) * 4).toBeGreaterThanOrEqual(24);
        expect(sendBtn.className).toMatch(/rounded-full/);
      });

      it("prompt pills stay readable: font >= 10px, padded, pill-shaped", () => {
        const pill = screen.getByRole("button", {
          name: /Find implant congresses in 2025/i,
        });
        // Font size guard — pills must not shrink below 10px.
        const fontMatch = pill.className.match(/text-\[(\d+(?:\.\d+)?)px\]/);
        expect(fontMatch).toBeTruthy();
        const fontPx = parseFloat(fontMatch![1]);
        expect(fontPx).toBeGreaterThanOrEqual(10);
        // Pill shape and padding for tap target + visual rhythm.
        expect(pill.className).toMatch(/rounded-full/);
        expect(pill.className).toMatch(/px-2\.5/);
        expect(pill.className).toMatch(/py-1/);
        // Tight leading so wrapped pill text still fits vertically.
        expect(pill.className).toMatch(/leading-tight/);
        // Left-aligned wrapped text reads better than centered ragged lines.
        expect(pill.className).toMatch(/text-left/);
      });

      it("all prompt pills share the readability contract", () => {
        // Every quick-prompt button (not just the first) must satisfy the
        // same readability guards — protects against per-pill drift.
        const pills = screen
          .getAllByRole("button")
          .filter((b) =>
            /max-w-full/.test(b.className) &&
            /whitespace-normal/.test(b.className)
          );
        expect(pills.length).toBeGreaterThanOrEqual(2);
        for (const pill of pills) {
          expect(pill.className).toMatch(/rounded-full/);
          expect(pill.className).toMatch(/break-words/);
          expect(pill.className).toMatch(/max-w-full/);
          const fontMatch = pill.className.match(
            /text-\[(\d+(?:\.\d+)?)px\]/
          );
          expect(fontMatch).toBeTruthy();
          expect(parseFloat(fontMatch![1])).toBeGreaterThanOrEqual(10);
        }
      });

      it("message bubble text size stays readable (>= 12px)", () => {
        // Bubbles share the input's readability floor so conversation copy
        // never drops below 12px even when the panel is narrow.
        const bubble = screen.getByText(/Welcome to EventaDent/i);
        const fontMatch = bubble.className.match(
          /text-\[(\d+(?:\.\d+)?)px\]/
        );
        expect(fontMatch).toBeTruthy();
        expect(parseFloat(fontMatch![1])).toBeGreaterThanOrEqual(12);
      });
    });
  }
});
