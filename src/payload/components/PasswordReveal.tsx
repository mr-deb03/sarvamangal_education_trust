"use client";

import { Eye, EyeOff } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Every password box in the admin: sign-in, first account, reset password, Account → change password. */
const PASSWORD_INPUTS = ".field-type.password input";

type Slot = { input: HTMLInputElement; host: HTMLElement };

/**
 * An eye button inside each admin password box that shows or hides what's typed (owner, 3 Dec 2026).
 *
 * Payload's password field has no such option, so this provider (admin.components.providers — it
 * wraps every admin screen, the sign-in one included) watches the page for password boxes and puts
 * a small button right after each one, rendered through a portal. Showing the password switches
 * the box's `type` to text, and keeps it there while shown (React sets type="password" again on
 * every redraw); a box that's replaced gets a fresh button.
 */
export function PasswordReveal({ children }: { children?: ReactNode }) {
  const hosts = useRef(new Map<HTMLInputElement, HTMLElement>());
  const [slots, setSlots] = useState<Slot[]>([]);

  useEffect(() => {
    const known = hosts.current;
    const scan = () => {
      let changed = false;
      // Boxes that left the page take their button with them.
      for (const [input, host] of known) {
        if (!input.isConnected) {
          host.remove();
          known.delete(input);
          changed = true;
        }
      }
      for (const input of document.querySelectorAll<HTMLInputElement>(PASSWORD_INPUTS)) {
        if (known.has(input)) continue;
        const host = document.createElement("span");
        host.className = "sm-reveal";
        input.after(host);
        known.set(input, host);
        changed = true;
      }
      if (changed) setSlots(Array.from(known, ([input, host]) => ({ input, host })));
    };
    scan();
    // Our own changes trigger it too, but then nothing is new, so it settles at once.
    const observer = new MutationObserver(scan);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      for (const host of known.values()) host.remove();
      known.clear();
    };
  }, []);

  return (
    <>
      {children}
      {slots.map(({ input, host }) => createPortal(<RevealButton input={input} />, host, input.id || input.name))}
    </>
  );
}

function RevealButton({ input }: { input: HTMLInputElement }) {
  const [shown, setShown] = useState(false);
  // Read by the watcher below. Set before the click changes the type, so hiding isn't undone by
  // the watcher, which sees that change before React has re-rendered and stopped it.
  const showing = useRef(false);

  // React sets the box's type again each time Payload redraws it (every keystroke): while the
  // password is shown, put it straight back to text — same frame, so it never flickers.
  useEffect(() => {
    if (!shown) return;
    const keep = new MutationObserver(() => {
      if (showing.current && input.getAttribute("type") !== "text") input.setAttribute("type", "text");
    });
    keep.observe(input, { attributes: true, attributeFilter: ["type"] });
    return () => keep.disconnect();
  }, [shown, input]);

  return (
    <button
      type="button"
      className="sm-reveal__button"
      aria-label={shown ? "Hide password" : "Show password"}
      title={shown ? "Hide password" : "Show password"}
      // Not tied to the box's disabled state: Payload disables the boxes while the form starts up,
      // and a button copied from that moment stayed disabled.
      onClick={() => {
        const next = !shown;
        showing.current = next;
        // The box is Payload's, not ours: switch its type attribute (not a prop of this component).
        input.setAttribute("type", next ? "text" : "password");
        setShown(next);
      }}
    >
      {shown ? <EyeOff aria-hidden size={18} /> : <Eye aria-hidden size={18} />}
    </button>
  );
}
