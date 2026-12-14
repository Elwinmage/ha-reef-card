/**
 * @file Dialog system for device interactions
 * @module base.dialog
 */

//----------------------------------------------------------------------------//
//   IMPORT
//----------------------------------------------------------------------------//
import { LitElement } from "lit";

import {
  RSHTMLElement,
  HassConfig,
  DialogConfig,
  DialogElement,
} from "../types/index";

import { SafeEval, SafeEvalContext } from "../utils/SafeEval";
import i18n from "../translations/myi18n.js";

import { MyElement } from "./element";
import { run_action } from "../utils/actions";

import style_dialog from "./dialog.styles";
import style_click_image from "./click_image.styles";

//----------------------------------------------------------------------------//

/**
 * Dialog component for
 * @class Dialog
 * @extends {LitElement}
 */
export class Dialog extends LitElement {
  static override styles = [style_dialog, style_click_image];

  static override get properties() {
    return {
      _shadowRoot: {},
      to_render: {},
      elt: {},
    };
  }

  protected _hass: HassConfig | null = null;
  protected _shadowRoot: ShadowRoot | null = null;
  protected config: Record<string, any> | null = null;
  protected elt: DialogElement | null = null;
  protected elts: any[] = [];
  protected extends_to_re_render: any[] = [];
  // Entity cards of the open dialog, with the entity ids they were built on
  protected live_contents: { content: any; conf: any; ids: string }[] = [];
  // Which items of the open dialog's content are shown, one flag per item
  protected shown: string = "";
  protected to_render: any = null;
  protected overload_quit: any = null;
  protected evalCtx: SafeEvalContext;

  // Initialize component
  constructor() {
    super();
    this._hass = null;
    this._shadowRoot = null;
    this.config = null;
    this.elt = null;
    this.elts = [];
    this.extends_to_re_render = [];
    this.live_contents = [];
    this.to_render = null;
    this.overload_quit = null;
  }

  createContext() {
    if (!this.evalCtx) {
      const entitiesObj = MyElement.createEntitiesContext(
        this.elt?.device,
        this._hass,
      );
      const context = {
        config: this.elt.device.config,
        // The element behind the dialog, for titles computed by the device
        // (a probe's name in the card's language, say)
        device: this.elt.device,
        i18n: i18n,
        entity: entitiesObj,
      };
      this.evalCtx = new SafeEval(context);
    }
  }

  evaluate(expression: string) {
    this.createContext();
    return this.evalCtx.evaluate(expression);
  }

  init(hass: HassConfig, shadowRoot: ShadowRoot): void {
    this._hass = hass;
    this._shadowRoot = shadowRoot;
    // Inject the dialog shell once - never rebuilt after this
    const tpl = document.createElement("template");
    tpl.innerHTML = this.render_shell();
    this._shadowRoot.appendChild(tpl.content.cloneNode(true));
  }

  display(conf: DialogConfig): void {
    if (!this._shadowRoot) return;
    const box = this._shadowRoot.querySelector(
      "#window-mask",
    ) as HTMLElement | null;
    if (!box) return;
    // A dialog type absent from the configuration would crash
    // _fill_content(); report it and leave the current screen alone.
    if (!this.config?.[conf.type]) {
      console.warn("Dialog: unknown dialog type", conf.type);
      return;
    }
    this.elt = conf.elt;
    this.to_render = this.config?.[conf.type];
    this.overload_quit = conf.overload_quit;
    this.evalCtx = null;
    // Only fill content, never rebuild the shell
    this._fill_content();
    box.style.display = "flex";
  }

  quit(): void {
    if (this.overload_quit) {
      const event = { type: this.overload_quit, elt: this.elt };
      this.display(event);
    } else {
      if (this._shadowRoot) {
        const box = this._shadowRoot.querySelector(
          "#window-mask",
        ) as HTMLElement | null;
        if (box) box.style.display = "none";
      }
      this.elt = null;
      this.to_render = null;
    }
  }

  // Update Home Assistant instance
  set hass(obj: HassConfig) {
    this._hass = obj;
    if (this.elts) {
      for (const elt of this.elts) {
        elt.hass = this._hass_for(elt);
      }
    }
    // An item shown or hidden after an entity (the mode of a dose head
    // switching between schedule and brine, say): the dialog is rebuilt
    if (this.to_render && this.elt && this._visibility() !== this.shown) {
      this.evalCtx = null;
      this._fill_content();
      return;
    }
    this._refresh_live_contents();
    if (this.to_render && this.extends_to_re_render) {
      for (const _elt of this.extends_to_re_render) {
        run_action(
          _elt.package,
          _elt.function_name,
          this.elt,
          this._hass,
          this._shadowRoot,
        );
      }
    }
  }

  set_conf(config: unknown): void {
    this.config = config;
  }

  // Merge new dialog definitions into the existing config so that
  // sub-devices (e.g. pumps) can register their own dialogs without
  // overwriting the parent device's dialogs.
  merge_conf(config: unknown): void {
    this.config = { ...(this.config as any), ...(config as any) };
  }

  create_form(content_conf: any[]): HTMLElement[] {
    const elements: HTMLElement[] = [];

    for (const input of content_conf) {
      if (!this._shadowRoot) continue;
      const doc = this._shadowRoot.ownerDocument;
      if (!doc) continue;
      const elt = doc.createElement(input.type);
      elt.id = input.id;
      elements.push(elt);
    }

    return elements;
  }

  render_dialog(elements: any[]): void {
    if (!this.to_render) return;

    for (const element of this.to_render.elements || []) {
      const tag_name = element.type;

      const r_element = elements.find((el: any) => el.name === element.name);
      if (!r_element) continue;

      const Element = customElements.get(tag_name);

      if (Element) {
        const elt = new (Element as any)() as HTMLElement & {
          setConfig?: (c: unknown) => void;
          hass?: any;
          device?: any;
        };
        elt.setConfig?.(element);
        elt.hass = this._hass;
        elt.device = this.elt?.device;
        this.elts.push(elt);
        if (this._shadowRoot) {
          this._shadowRoot.appendChild(elt);
        }
      }
    }
  }

  /**
   * Whether an item of the dialog's content is hidden by its `disabled_if`.
   *
   * Common buttons hide themselves with the `disabled_if` of their own
   * configuration; this one, next to `view`, applies to any item, cards and
   * extensions included. Evaluated against the current states, not the
   * context cached for the title.
   * @param content_conf: an item of the dialog's content
   * @return true when the item is not to be shown
   */
  _hidden(content_conf: any): boolean {
    if (!content_conf?.disabled_if) {
      return false;
    }
    const device = this.elt?.device;
    return new SafeEval({
      config: device?.config,
      device,
      i18n,
      entity: MyElement.createEntitiesContext(device, this._hass),
    } as SafeEvalContext).evaluateCondition(content_conf.disabled_if);
  }

  /**
   * The items of the open dialog shown, as one comparable string.
   * @return a "1" (shown) or "0" (hidden) per item
   */
  _visibility(): string {
    const content = this.to_render?.content;
    if (!Array.isArray(content)) {
      return "";
    }
    return content.map((c: any) => (this._hidden(c) ? "0" : "1")).join("");
  }

  _render_content(content_conf) {
    let content = null;
    if (content_conf.view === "common-button") {
      content = MyElement.create_element(
        this._hass,
        content_conf.conf,
        this.elt.device,
      );
    } else if (content_conf.view === "text") {
      content = document.createElement("p");
      this._shadowRoot.appendChild(content);
      try {
        content.innerHTML = this.evaluate(content_conf.value);
      } catch (error) {
        console.error("ERROR", error);
        content.innerHTML = content_conf.value;
      }
    } else if (content_conf.view === "extend") {
      run_action(
        content_conf.extend,
        this.to_render.name,
        this.elt,
        this._hass,
        this._shadowRoot,
      );

      if (content_conf.re_render) {
        this.extends_to_re_render.push({
          package: content_conf.extend,
          function_name: this.to_render.name,
        });
      }
      return;
    } else {
      const r_element = customElements.get(content_conf.view);
      content = new r_element();

      const clone = this._resolve_entities(content_conf.conf);
      if (!clone) {
        return;
      }
      // Row options may depend on the device — an icon reflecting what is
      // plugged into a socket, say. Only `entity` was ever rewritten, so
      // anything else had to be a constant.
      Dialog.evaluate_conf(clone, this.elt);
      content._press_messages = Dialog.extract_press_messages(clone);

      content.setConfig(clone);
      content.hass = this._hass_for(content);
      content.device = this.elt.device;
      if ("entities" in content_conf.conf || "entity" in content_conf.conf) {
        this.live_contents.push({
          content,
          conf: content_conf.conf,
          ids: Dialog.entity_ids(clone),
        });
      }
      // A picture of a dialog illustrates what to do: always in colour. Built
      // here rather than by MyElement.create_element, it would otherwise
      // keep the default "off" state and be greyed out.
      if (content_conf.view === "click-image") {
        content.stateOn = true;
      }
    }
    this.elts.push(content);
    this._shadowRoot.querySelector("#dialog-content").appendChild(content);
  }

  /**
   * Turn the translation keys of a card configuration into entity ids.
   *
   * Rows whose entity cannot be found are dropped so the card does not
   * crash. A card naming a single entity that cannot be found is not built.
   * @param conf: the card configuration from the dialog definition
   * @param quiet: do not warn about missing entities (already reported)
   * @return the resolved copy, or null when its single entity is missing
   */
  _resolve_entities(conf: any, quiet: boolean = false): any {
    const clone = structuredClone(conf);
    if ("entities" in conf) {
      for (const pos in conf.entities) {
        // Skip dividers, section labels and other non-entity elements
        if (
          conf.entities[pos]?.type === "divider" ||
          conf.entities[pos]?.type === "section"
        ) {
          continue;
        }
        try {
          if (typeof clone.entities[pos] === "string") {
            clone.entities[pos] = this.elt.get_entity(
              conf.entities[pos],
            ).entity_id;
          } else {
            clone.entities[pos].entity = this.elt.get_entity(
              conf.entities[pos].entity,
            ).entity_id;
          }
        } catch (e) {
          // `catch` binds unknown: a thrown non-Error has no `.message`,
          // and reading it blind would replace a useful warning with a
          // TypeError.
          if (!quiet) {
            console.warn(
              "Dialog: skipping unresolved entity",
              conf.entities[pos],
              e instanceof Error ? e.message : e,
            );
          }
          // Remove unresolvable entity from the clone so the card doesn't crash
          delete clone.entities[pos];
        }
      }
      // Clean up gaps left by deleted entries
      if (Array.isArray(clone.entities)) {
        clone.entities = clone.entities.filter(Boolean);
      }
    } else if ("entity" in conf) {
      try {
        clone.entity = this.elt.get_entity(conf.entity).entity_id;
      } catch (e) {
        if (!quiet) {
          console.warn(
            "Dialog: skipping unresolved entity",
            conf.entity,
            e instanceof Error ? e.message : e,
          );
        }
        return null;
      }
    }
    return clone;
  }

  /**
   * Entity ids a resolved card configuration shows, as one comparable string.
   * @param conf: a resolved card configuration
   * @return the ids, in row order
   */
  static entity_ids(conf: any): string {
    if (Array.isArray(conf?.entities)) {
      return conf.entities
        .map((row: any) =>
          typeof row === "string" ? row : (row?.entity ?? "-"),
        )
        .join(",");
    }
    return String(conf?.entity ?? "");
  }

  /**
   * Rebuild the entity cards whose entities changed while the dialog is open.
   *
   * A key can stand for several entities of which only one is usable at a
   * time: the range bounds of an EC probe exist once per display unit, and
   * only those of the selected unit are available. Changing the unit from
   * the dialog must swap the bounds it shows, without closing it.
   */
  _refresh_live_contents(): void {
    if (!this.elt || !this.live_contents.length) {
      return;
    }
    // A device whose entities are sorted at render time (the probes of a
    // ReefControl) re-reads them now, so the rows below see this update
    (this.elt as any).device?.refresh_entities?.(this._hass);
    for (const live of this.live_contents) {
      const clone = this._resolve_entities(live.conf, true);
      if (!clone) {
        continue;
      }
      const ids = Dialog.entity_ids(clone);
      if (ids === live.ids) {
        continue;
      }
      live.ids = ids;
      Dialog.evaluate_conf(clone, this.elt);
      live.content._press_messages = Dialog.extract_press_messages(clone);
      live.content.setConfig(clone);
      live.content.hass = this._hass_for(live.content);
    }
  }

  /**
   * Take the `press_message` of the rows of a resolved card configuration.
   *
   * A button row (the record or apply button of the assisted dosing, say)
   * gives no sign that its press was taken into account. The row may name
   * a message, shown once the press has been carried out. The option is
   * removed from the row: Home Assistant does not know it.
   * @param conf: a resolved card configuration, changed in place
   * @return the messages, by entity id (null when there is none)
   */
  static extract_press_messages(conf: any): Record<string, string> | null {
    if (!Array.isArray(conf?.entities)) {
      return null;
    }
    let messages: Record<string, string> | null = null;
    for (const row of conf.entities) {
      if (row && typeof row === "object" && "press_message" in row) {
        if (row.entity) {
          messages = messages ?? {};
          messages[row.entity] = String(row.press_message);
        }
        delete row.press_message;
      }
    }
    return messages;
  }

  /**
   * The Home Assistant object given to an item of the dialog.
   *
   * For a card with press messages, button presses go through a wrapper
   * that shows the message once Home Assistant has carried out the press.
   * A failed press is already reported by Home Assistant itself: nothing
   * is added then.
   * @param content: an item of the dialog
   * @return the Home Assistant object to give it
   */
  _hass_for(content: any): any {
    const hass: any = this._hass;
    const messages = content?._press_messages;
    if (!hass || !messages || typeof hass.callService !== "function") {
      return hass;
    }
    return {
      ...hass,
      callService: (
        domain: string,
        service: string,
        data?: any,
        ...rest: any[]
      ) => {
        const result = hass.callService(domain, service, data, ...rest);
        const entity_id = data?.entity_id;
        const message =
          domain === "button" && service === "press" && entity_id
            ? messages[entity_id]
            : undefined;
        if (message) {
          Promise.resolve(result).then(
            () => Dialog.notify(content, message),
            () => undefined,
          );
        }
        return result;
      },
    };
  }

  /**
   * Show a Home Assistant notification (toast).
   * @param from: an element in the document, the event bubbles up from it
   * @param message: the text to show
   */
  static notify(from: EventTarget, message: string): void {
    from.dispatchEvent(
      new CustomEvent("hass-notification", {
        bubbles: true,
        composed: true,
        detail: { message },
      }),
    );
  }

  /**
   * Resolve `${…}` expressions anywhere in a card configuration.
   *
   * Walks the cloned configuration in place, so nested row options are
   * covered too. `entity` is skipped: it was already turned into an
   * entity_id above, and re-evaluating it would only risk undoing that.
   *
   * @param node: the configuration fragment to walk
   * @param elt: the element providing the evaluation context
   */
  static evaluate_conf(node: any, elt: any): void {
    if (
      !node ||
      typeof node !== "object" ||
      typeof elt?.evaluate !== "function"
    ) {
      return;
    }
    for (const key of Object.keys(node)) {
      const value = node[key];
      if (typeof value === "string") {
        if (key !== "entity" && value.includes("${")) {
          node[key] = elt.evaluate(value);
        }
      } else if (typeof value === "object") {
        Dialog.evaluate_conf(value, elt);
      }
    }
  }

  /**
   * Returns the static HTML shell of the dialog.
   * Called ONCE by init() - never called again to avoid flickering.
   */
  render_shell(): string {
    return `
<div id="window-mask">
<div id="dialog">
<div id="dialog-close"></div>
<div id="dialog-title"></div>
<div id="dialog-content"></div>
<div id="dialog-buttons">
<div id="bt_left"></div>
<div id="bt_center"></div>
<div id="bt_right"></div>
</div>
</div>
</div>`;
  }

  /**
   * Fills the dialog slots with current content.
   * Called by display() each time a dialog is shown - does NOT touch the shell structure.
   */
  _fill_content(): void {
    const close_conf = {
      image: new URL("../img/close_cross.svg", import.meta.url),
      type: "common-button",
      stateObj: null,
      tap_action: {
        domain: "redsea_ui",
        action: "exit-dialog",
      },
      label: "${i18n._('exit')}",
      class: "dialog_button",
      "elt.css": {
        "background-color": "rgba(0,0,0,0)",
      },
    };
    if (this.to_render !== null) {
      let submit_conf = close_conf;
      let cancel_conf = null;
      if ("validate" in this.to_render) {
        this.to_render.validate["elt.css"] = {
          "background-color": "rgba(0,0,0,0)",
        };
        submit_conf = this.to_render.validate;
      }
      if ("cancel" in this.to_render && this.to_render.cancel) {
        cancel_conf = close_conf;
        cancel_conf.label = "${i18n._('cancel')}";
        cancel_conf.css = { left: "-30%" };
      }

      this._shadowRoot.querySelector("#dialog-close").innerHTML = "";
      this._shadowRoot.querySelector("#dialog-title").innerHTML = "";
      this._shadowRoot.querySelector("#dialog-content").innerHTML = "";
      this._shadowRoot.querySelector("#bt_left").innerHTML = "";
      this._shadowRoot.querySelector("#bt_center").innerHTML = "";
      this._shadowRoot.querySelector("#bt_right").innerHTML = "";

      if (!("close_cross" in this.to_render && !this.to_render.close_cross)) {
        const close_cross_class = customElements.get("click-image");
        const close_cross = new close_cross_class();
        (close_cross as RSHTMLElement).conf = close_conf;
        (close_cross as RSHTMLElement).hass = this._hass;
        this._shadowRoot
          .querySelector("#dialog-close")
          .appendChild(close_cross);
      }

      this._shadowRoot.querySelector("#dialog-title").innerHTML = this.evaluate(
        this.to_render.title_key,
      );

      this.elts = [];
      this.extends_to_re_render = [];
      this.live_contents = [];
      this.shown = this._visibility();
      this.to_render.content
        .filter((c) => !this._hidden(c))
        .map((c) => this._render_content(c));

      // Check if submit button has a timer (now handled in run_actions via action.timer)
      const submit_button = MyElement.create_element(
        this._hass,
        submit_conf,
        this.elt.device,
      );
      this._shadowRoot.querySelector("#bt_right").appendChild(submit_button);

      if (this.to_render.other) {
        const other_button = MyElement.create_element(
          this._hass,
          this.to_render.other.conf,
          this.elt.device,
        );
        this._shadowRoot.querySelector("#bt_center").appendChild(other_button);
      }

      if (cancel_conf) {
        const cancel_button = MyElement.create_element(
          this._hass,
          cancel_conf,
          this.elt.device,
        );
        this._shadowRoot.querySelector("#bt_left").appendChild(cancel_button);
      }
    }
  }
}
