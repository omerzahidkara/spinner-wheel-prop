import { MAX_WHEEL_ITEMS } from "../contracts/constants";
import type { WheelItem } from "../contracts/types";
import { openItemEditor, type ItemEditorDraft } from "./itemEditor";
import { createItemList } from "./itemList";
export interface AppShellCallbacks { getNewItemMax(): number; getExistingItemMax(itemId: string): number; saveItem(draft: ItemEditorDraft): void | Promise<void>; deleteItem(itemId: string): void | Promise<void>; thumbnailUrl?(item: WheelItem): string | undefined; }
export interface AppShell { update(items: readonly WheelItem[]): void; setStatus(message: string, kind?: "error" | "info"): void; }
export function mountAppShell(callbacks: AppShellCallbacks): AppShell {
  const add = required<HTMLButtonElement>("add-item-button"); const summary = required<HTMLElement>("wheel-summary"); const modal = required<HTMLElement>("modal-root"); const status = required<HTMLElement>("status-message");
  const list = createItemList(required("item-list"), { thumbnailUrl: callbacks.thumbnailUrl, onEdit: (item) => openItemEditor({ root: modal, item, maxAllowed: callbacks.getExistingItemMax(item.id), imageUrl: callbacks.thumbnailUrl?.(item), onSave: callbacks.saveItem, onCancel: () => undefined }), onDelete: async (item) => { if (window.confirm(`Delete “${item.name}”? This changes the wheel probabilities.`)) await callbacks.deleteItem(item.id); } });
  add.addEventListener("click", () => openItemEditor({ root: modal, maxAllowed: callbacks.getNewItemMax(), onSave: callbacks.saveItem, onCancel: () => undefined }));
  return { update(items) { const assigned = items.reduce((total, item) => total + item.percentage, 0); summary.textContent = `Assigned: ${assigned}% · PASS: ${100 - assigned}%`; add.disabled = items.length >= MAX_WHEEL_ITEMS; add.title = add.disabled ? "A wheel can contain up to 30 entries." : ""; list.render(items); }, setStatus(message, kind = "info") { status.textContent = message; status.dataset.kind = kind; } };
}
function required<T extends HTMLElement = HTMLElement>(id: string): T { const element = document.getElementById(id); if (!element) throw new Error(`Missing required app-shell element: #${id}`); return element as T; }
