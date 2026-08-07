import type { WheelItem } from "../contracts/types";
export interface ItemListOptions { onEdit(item: WheelItem): void; onDelete(item: WheelItem): void; thumbnailUrl?(item: WheelItem): string | undefined; }
export interface ItemList { render(items: readonly WheelItem[]): void; }
export function createItemList(container: HTMLElement, options: ItemListOptions): ItemList {
  return { render(items) { container.replaceChildren(); if (!items.length) return; const list = document.createElement("ol"); list.className = "item-list"; items.forEach((item, index) => list.append(createRow(item, index + 1, options))); container.append(list); } };
}
function createRow(item: WheelItem, number: number, options: ItemListOptions): HTMLLIElement {
  const row = document.createElement("li"); row.className = "item-row";
  const imageUrl = options.thumbnailUrl?.(item); const image = imageUrl ? `<img class="item-row__thumbnail" src="${escapeHtml(imageUrl)}" alt="">` : "";
  row.innerHTML = `<span class="item-row__number" aria-label="Entry ${number}">${number}</span>${image}<span class="item-row__details"><strong title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</strong><span>${item.percentage}%</span></span><span class="item-row__actions"><button type="button" data-action="edit">Edit</button><button type="button" data-action="delete">Delete</button></span>`;
  row.querySelector<HTMLButtonElement>('[data-action="edit"]')!.addEventListener("click", () => options.onEdit(item)); row.querySelector<HTMLButtonElement>('[data-action="delete"]')!.addEventListener("click", () => options.onDelete(item)); return row;
}
function escapeHtml(value: string): string { const node = document.createElement("span"); node.textContent = value; return node.innerHTML.replaceAll('"', "&quot;"); }
