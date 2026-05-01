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
    });
  }
});
