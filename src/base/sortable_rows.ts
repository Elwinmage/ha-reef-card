/**
 * Rows the user puts in order in a visual editor: with Home Assistant's own
 * `ha-sortable` (a drag handle, as in the entities card editor) when the
 * frontend has loaded it, else with up and down buttons.
 */
import { css, html, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { mdiArrowDown, mdiArrowUp, mdiDrag } from "@mdi/js";

import i18n from "../translations/myi18n";

export const style_sortable = css`
  .handle {
    cursor: grab;
    color: var(--secondary-text-color);
    display: flex;
    align-items: center;
  }
  .move {
    display: flex;
    flex-direction: column;
  }
  .move button {
    border: none;
    background: none;
    padding: 0;
    cursor: pointer;
    color: var(--secondary-text-color);
    line-height: 0;
  }
  .move button:disabled {
    opacity: 0.3;
    cursor: default;
  }
  .move svg {
    width: 16px;
    height: 16px;
    fill: currentColor;
  }
`;

type Move = (from: number, to: number) => void;

/** What moves a row: the handle `ha-sortable` drags, or two buttons. */
function mover(index: number, count: number, sortable: boolean, move: Move) {
  if (sortable)
    return html`<div class="handle">
      <ha-svg-icon .path=${mdiDrag}></ha-svg-icon>
    </div>`;
  const button = (css: string, title: string, path: string, to: number) =>
    html`<button
      type="button"
      class=${css}
      title=${i18n._(title)}
      ?disabled=${to < 0 || to >= count}
      @click=${() => move(index, to)}
    >
      <svg viewBox="0 0 24 24"><path d=${path}></path></svg>
    </button>`;
  return html`<div class="move">
    ${button("up", "parameters_editor_move_up", mdiArrowUp, index - 1)}
    ${button("down", "parameters_editor_move_down", mdiArrowDown, index + 1)}
  </div>`;
}

/**
 * The rows of a list, reorderable.
 * @param keys: the items, in order
 * @param row: draws an item, with what moves it
 * @param move: called with the old and the new place of an item
 */
export function sortable_rows<T extends string>(
  keys: T[],
  row: (key: T, mover: TemplateResult, index: number) => unknown,
  move: Move,
): TemplateResult {
  const sortable = customElements.get("ha-sortable") !== undefined;
  const rows = html`<div class="followed">
    ${repeat(
      keys,
      (key) => key,
      (key, index) =>
        row(key, mover(index, keys.length, sortable, move), index),
    )}
  </div>`;
  if (!sortable) return rows;
  return html`<ha-sortable
    handle-selector=".handle"
    @item-moved=${(e: CustomEvent) =>
      move(Number(e.detail?.oldIndex), Number(e.detail?.newIndex))}
  >
    ${rows}
  </ha-sortable>`;
}
