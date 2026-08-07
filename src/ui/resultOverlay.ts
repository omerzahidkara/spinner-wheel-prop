import type { WheelItem, WheelResult } from "../contracts/types";
import { createConfetti, type ConfettiController } from "../render/confetti";

export type ResultImageResolver = (imageKey: string) => string | undefined;

export interface ResultOverlayOptions {
  /** Stable mount point, normally the #result-overlay-root element. */
  root: HTMLElement;
  /** Called after the overlay has closed through any user dismissal action. */
  onClose?: () => void;
  /** Resolves an existing local object URL; storage remains outside this module. */
  imageResolver?: ResultImageResolver;
  /** Optional test/integration override for the media-query result. */
  reducedMotion?: boolean;
  /** Allows an integrator to turn celebration off without changing presentation. */
  confetti?: boolean;
}

export interface ResultOverlayController {
  show(result: WheelResult, items: readonly WheelItem[]): void;
  close(): void;
  destroy(): void;
  isOpen(): boolean;
}

const FOCUSABLE_SELECTOR = "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])";

function isReducedMotion(root: HTMLElement, override: boolean | undefined): boolean {
  if (override !== undefined) {
    return override;
  }

  return root.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function addTextElement<T extends keyof HTMLElementTagNameMap>(
  documentRef: Document,
  tagName: T,
  className: string,
  text: string,
): HTMLElementTagNameMap[T] {
  const element = documentRef.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function focusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
}

/**
 * Mount a result presentation controller without owning selection, storage, or
 * wheel animation. The caller supplies the already-selected result.
 */
export function createResultOverlay(options: ResultOverlayOptions): ResultOverlayController {
  const { root, imageResolver, onClose } = options;
  const documentRef = root.ownerDocument;
  let open = false;
  let previousFocus: HTMLElement | null = null;
  let previousBodyOverflow = "";
  let confetti: ConfettiController | undefined;

  const restoreFocus = (): void => {
    if (previousFocus?.isConnected) {
      previousFocus.focus();
    }
    previousFocus = null;
  };

  const closeInternal = (notify: boolean): void => {
    if (!open) {
      return;
    }

    confetti?.stop();
    confetti = undefined;
    root.replaceChildren();
    root.classList.remove("result-overlay-root", "is-reduced-motion");
    root.setAttribute("aria-hidden", "true");
    root.ownerDocument.body.style.overflow = previousBodyOverflow;
    previousBodyOverflow = "";
    open = false;
    restoreFocus();

    if (notify) {
      onClose?.();
    }
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (!open) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeInternal(true);
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const elements = focusableElements(root);
    if (elements.length === 0) {
      event.preventDefault();
      root.querySelector<HTMLElement>("[role=dialog]")?.focus();
      return;
    }

    const first = elements[0];
    const last = elements[elements.length - 1];
    if (event.shiftKey && documentRef.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && documentRef.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  root.addEventListener("keydown", handleKeyDown);

  const show = (result: WheelResult, items: readonly WheelItem[]): void => {
    closeInternal(false);
    previousFocus = documentRef.activeElement instanceof HTMLElement ? documentRef.activeElement : null;
    previousBodyOverflow = documentRef.body.style.overflow;
    documentRef.body.style.overflow = "hidden";
    open = true;

    const reducedMotion = isReducedMotion(root, options.reducedMotion);
    const item = result.type === "item" ? items.find((candidate) => candidate.id === result.itemId) : undefined;
    const hasValidItem = result.type === "item" && item !== undefined;
    const titleText = result.type === "pass" ? "PASS" : item?.name ?? "Result unavailable";
    const descriptionText = result.type === "pass" ? "No winner this time." : "Your selected result";

    root.classList.add("result-overlay-root");
    if (reducedMotion) {
      root.classList.add("is-reduced-motion");
    }
    root.setAttribute("aria-hidden", "false");

    const backdrop = documentRef.createElement("div");
    backdrop.className = "result-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.addEventListener("click", () => closeInternal(true));

    const dialog = documentRef.createElement("section");
    dialog.className = `result-dialog${result.type === "pass" ? " is-pass" : ""}`;
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "result-overlay-title");
    dialog.setAttribute("aria-describedby", "result-overlay-description");
    dialog.tabIndex = -1;

    const closeButton = addTextElement(documentRef, "button", "result-close", "Close");
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close result");
    closeButton.addEventListener("click", () => closeInternal(true));

    const content = documentRef.createElement("div");
    content.className = "result-content";
    const title = addTextElement(documentRef, "h2", "result-title", titleText);
    title.id = "result-overlay-title";
    const description = addTextElement(documentRef, "p", "result-description", descriptionText);
    description.id = "result-overlay-description";
    content.append(title, description);

    if (hasValidItem && item?.imageKey && imageResolver) {
      const imageUrl = imageResolver(item.imageKey);
      if (imageUrl) {
        const image = documentRef.createElement("img");
        image.className = "result-image";
        image.src = imageUrl;
        image.alt = item.name;
        image.decoding = "async";
        content.insertBefore(image, title);
      }
    }

    const actions = documentRef.createElement("div");
    actions.className = "result-actions";
    const spinAgainButton = addTextElement(documentRef, "button", "result-spin-again", "Spin again");
    spinAgainButton.type = "button";
    spinAgainButton.addEventListener("click", () => closeInternal(true));
    actions.append(spinAgainButton);

    dialog.append(closeButton, content, actions);
    root.append(backdrop, dialog);

    if (hasValidItem && options.confetti !== false && !reducedMotion) {
      confetti = createConfetti({ container: root, reducedMotion });
      confetti.start();
    }

    closeButton.focus();
  };

  return {
    show,
    close: () => closeInternal(true),
    destroy: () => {
      closeInternal(false);
      root.removeEventListener("keydown", handleKeyDown);
    },
    isOpen: () => open,
  };
}

/** Convenience helper for one-shot presentation. */
export function showResultOverlay(
  result: WheelResult,
  items: readonly WheelItem[],
  options: ResultOverlayOptions,
): ResultOverlayController {
  const controller = createResultOverlay(options);
  controller.show(result, items);
  return controller;
}
