/**
 * Aqua Medic Reefdoser EVO 1 / EVO 3 / EVO 5 views: a ReefDose look for the EVO.
 *
 * The pump picture fills the top of the box; under it, one bottle per head,
 * linked to the outlet pins of its head by a tube of the head colour, and the
 * queue of the doses still to come today on the right:
 *
 *   ┌──────────────────────────────────────┐
 *   │ ⏻                                  ⚙ │  power | settings
 *   │   ┌──────── pump picture ────────┐   │
 *   │   │   (2)       (4)              │   │  a circle on each rotor:
 *   │   │ (1)     (3)     (5)          │   │  dosed today / daily dose
 *   │   └──╥╥────╥╥──╥╥────╥╥──╥╥──────┘   │
 *   │      ╲╲     ╲╲   ╲╲    ╲╲   ╲╲        │  tubes, head colour
 *   │   ┌──┐  ┌──┐  ┌──┐  ┌──┐  ┌──┐  ┌───┐│
 *   │   │  │  │  │  │  │  │  │  │  │  │ q ││  bottles: level, days left
 *   │   └──┘  └──┘  └──┘  └──┘  └──┘  └───┘│  queue of the day
 *   └──────────────────────────────────────┘
 *
 * Everything is placed from a few points measured on the picture (`EvoModel`):
 * the centre of each rotor and the bottom of the two pins of its head. A head
 * is drawn in its own column of the box (the slot of its bottle), so the
 * points are turned into percentages of that column; the tubes are drawn in
 * the coordinates of the whole box (see `evo_pipe`).
 *
 * The head entities are named like the ReefDose ones (see the aliases in
 * evodoser.ts), so the elements are those of the ReefDose head.
 */
import { maintenance_shortcut } from "../../redsea/maintenance/maintenance.shortcut";

/** A head as measured on the picture, in % of its width and height. */
export interface EvoHeadPoints {
  /** Centre of the rotor */
  rotor: [number, number];
  /** Bottom of the pin the bottle is sucked from */
  suction: [number, number];
  /** Bottom of the pin going to the tank */
  outlet: [number, number];
}

/** What a model needs to be drawn. */
export interface EvoModel {
  model: string;
  image: URL;
  /** Height / width of the picture file */
  ratio: number;
  /** Height of the box, its width being 1 */
  box: number;
  /** Picture: width and left margin, in % of the box width; top in % of it too */
  width: number;
  left: number;
  top: number;
  /** Diameter of the circle drawn over a rotor, in % of the picture width */
  rotor_size: number;
  /** Width of a bottle, in % of its column */
  bottle_width: number;
  /** Top of the bottles, in % of the box height */
  bottle_top: number;
  heads: EvoHeadPoints[];
}

/** Columns of the bottles: the box minus the queue, on its right. */
const QUEUE_LEFT = 88;

/** Head colours, those of the ReefDose first, then two more. */
export const EVO_COLORS = [
  "140,67,148",
  "0,129,197",
  "0,130,100",
  "100,160,75",
  "240,143,55",
];

/** Width of the manual run button, as a share of the circle of its head. */
const MANUAL_RUN_SHARE = 0.28;

/**
 * Width of the circle of a ReefDose head, in % of its box: its labels
 * (1.2em and 0.8em) are scaled from it, so they fill an EVO circle alike.
 */
const REEFDOSE_CIRCLE = 17;

const round = (value: number) => Math.round(value * 100) / 100;

/** Column of the bottle of a head (0-based), in % of the box width. */
export function evo_slot(model: EvoModel, index: number) {
  const width = QUEUE_LEFT / model.heads.length;
  return { left: round(index * width), width: round(width) };
}

/**
 * A point of the picture, in % of the box: x of its width, y of its height.
 * @param model: the model
 * @param point: the point, in % of the picture
 */
export function evo_point(
  model: EvoModel,
  point: [number, number],
): [number, number] {
  const x = model.left + (model.width * point[0]) / 100;
  const y = model.top + (model.width * model.ratio * point[1]) / 100;
  return [round(x), round(y / model.box)];
}

/**
 * The tubes of a head, as SVG paths in the box coordinates (1000 units wide,
 * `box` × 1000 high): from the suction pin down to the cap of the bottle,
 * and a short tube leaving the outlet pin for the tank.
 * @param model: the model
 * @param index: the head (0-based)
 */
export function evo_pipe(model: EvoModel, index: number) {
  const height = model.box * 1000;
  const to_units = ([x, y]: [number, number]): [number, number] => [
    Math.round(x * 10),
    Math.round((y * height) / 100),
  ];
  const head = model.heads[index];
  const [sx, sy] = to_units(evo_point(model, head.suction));
  const [ox, oy] = to_units(evo_point(model, head.outlet));
  const slot = evo_slot(model, index);
  const bx = Math.round((slot.left + slot.width / 2) * 10);
  // A little into the cap, so the tube enters the bottle
  const by = Math.round(((model.bottle_top + 1.5) * height) / 100);
  const middle = Math.round((sy + by) / 2);
  return {
    view: [1000, Math.round(height)],
    paths: [
      `M ${sx},${sy} C ${sx},${middle} ${bx},${middle} ${bx},${by}`,
      `M ${ox},${oy} c 0,25 8,40 22,48`,
    ],
  };
}

/**
 * Configuration of one head: its column, and every point of the picture it
 * needs turned into % of that column.
 * @param model: the model
 * @param index: the head (0-based)
 */
export function evo_head_config(model: EvoModel, index: number) {
  const slot = evo_slot(model, index);
  const in_slot = (x: number) => round(((x - slot.left) * 100) / slot.width);
  const [rx, ry] = evo_point(model, model.heads[index].rotor);
  const size = (model.width * model.rotor_size) / 100;
  const circle = round((size * 100) / slot.width);
  // The ReefDose layout keeps the circle 55 % of its head: the labels are
  // scaled from that
  const pipe = evo_pipe(model, index);
  return {
    id: index + 1,
    color: EVO_COLORS[index],
    css: {
      left: slot.left + "%",
      width: slot.width + "%",
    },
    pump_state_head: {
      css: {
        width: circle + "%",
        left: round(in_slot(rx) - circle / 2) + "%",
        // The circle is square: its height is a share of the box height
        top: round(ry - (size / 2 / model.box) * 1) + "%",
      },
    },
    // The SVG covers the whole box: it starts at the left of the box
    pipe: {
      view: pipe.view,
      paths: pipe.paths,
      css: {
        position: "absolute",
        top: "0%",
        height: "100%",
        left: round((-slot.left * 100) / slot.width) + "%",
        width: round((100 * 100) / slot.width) + "%",
        "pointer-events": "none",
      },
    },
    // Bottom left of the circle, outside it: the labels stay clear
    manual_run_position: {
      width: round(circle * MANUAL_RUN_SHARE) + "%",
      left:
        round(in_slot(rx) - circle / 2 - circle * MANUAL_RUN_SHARE * 0.8) + "%",
      top:
        round(
          ry + size / model.box / 2 - (size * MANUAL_RUN_SHARE) / model.box,
        ) + "%",
    },
  };
}

/**
 * Font size of a circle label, the ReefDose one scaled to the circles of a
 * model.
 * @param model: the model
 * @param reefdose: the size on the ReefDose, in em
 */
export function evo_font(model: EvoModel, reefdose: number): string {
  const circle = (model.width * model.rotor_size) / 100;
  return round((reefdose * circle) / REEFDOSE_CIRCLE) + "em";
}

/**
 * Elements of a head, the ReefDose ones without what the EVO has not (manual
 * dose volume and counter, brine), plus the manual run of the channel.
 */
function head_elements(model: EvoModel) {
  return {
    supplement: {
      name: "supplement",
      label:
        "${stateObj.attributes.supplement.brand_name} - ${stateObj.attributes.supplement.name}",
      type: "common-sensor",
      put_in: "supplement_info",
      css: {
        position: "absolute",
        width: "80%",
        top: "30%",
        left: "12%",
        "text-align": "center",
        color: "white",
        "background-color": "rgba(0,0,0,0)",
      },
    },
    supplement_bottle: {
      name: "supplement_bottle",
      label: null,
      type: "common-button",
      put_in: "supplement",
      stateObj: null,
      css: {
        display: "block",
        width: "100%",
        height: "100%",
        position: "absolute",
        "background-color": "rgba(0,80,120,0)",
      },
      tap_action: {
        domain: "redsea_ui",
        action: "dialog",
        data: { type: "edit_container" },
      },
    },
    auto_dosed_today: {
      name: "auto_dosed_today",
      target: "daily_dose",
      force_integer: true,
      put_in: "pump_state_labels",
      class: "scheduler_label_middle",
      type: "common-sensor-target",
      css: {
        "text-align": "center",
        color: "white",
        "grid-column": "1",
        "grid-row": "2",
        "font-weight": "bold",
        "font-size": evo_font(model, 1.2),
        "margin-top": "0",
      },
    },
    doses_today: {
      name: "doses_today",
      target_attribute: "daily_doses",
      force_integer: true,
      put_in: "pump_state_labels",
      class: "scheduler_label_bottom",
      type: "common-sensor-target",
      unit: "${i18n._('doses')}",
      unit_css: {
        "font-size": "0.7em",
      },
      css: {
        "text-align": "center",
        color: "rgb(130,230,250)",
        "grid-column": "1",
        "grid-row": "3",
        "font-weight": "bold",
        "font-size": evo_font(model, 0.8),
        "margin-top": "0",
      },
    },
    // Along the left side of the bottle, like on the ReefDose
    container_volume: {
      name: "container_volume",
      target: "save_initial_container_volume",
      type: "progress-bar",
      class: "pg-container",
      put_in: "supplement",
      label: " ${entity.remaining_days.state} ${i18n._('days_left')}",
      disabled_if:
        "${entity.slm.state}=='off' || ${entity.daily_dose.state}==0 || ${entity.save_initial_container_volume.state}==0",
      css: {
        position: "absolute",
        transform: "rotate(-90deg)",
        "transform-origin": "center",
        top: "62%",
        left: "-95%",
        width: "200%",
      },
    },
    auto_dosed_today_circle: {
      name: "auto_dosed_today",
      target: "daily_dose",
      force_integer: true,
      type: "progress-circle",
      class: "today_dosing",
      put_in: "pump_state_labels",
      no_value: true,
      css: {
        position: "absolute",
        top: "-23%",
        left: "-23%",
        "aspect-ratio": "1/1",
        width: "140%",
      },
    },
    schedule_enabled: {
      alpha: 0,
      name: "schedule_enabled",
      master: true,
      type: "common-switch",
      class: "pump_state_head",
      style: "button",
      // Over the circle (placed by each head, see evo_config)
      css: {
        position: "absolute",
        "aspect-ratio": "1/1",
        "border-radius": "50%",
      },
      hold_action: {
        enabled: true,
        domain: "switch",
        action: "toggle",
        data: "default",
      },
      tap_action: {
        domain: "redsea_ui",
        action: "dialog",
        data: { type: "head_configuration" },
      },
    },
    // Manual run of the channel: the pump runs while it is on
    manual_run: {
      name: "manual_run",
      type: "common-button",
      icon: "mdi:hand-back-right",
      label: false,
      class: "${stateObj?.state === 'on' ? 'blink-fast' : ''}",
      css: {
        position: "absolute",
        "aspect-ratio": "1/1",
        "border-radius": "50%",
        "background-color": "$DEVICE-COLOR-ALPHA$",
        color: "white",
        "text-align": "center",
      },
      tap_action: {
        domain: "redsea_ui",
        action: "dialog",
        data: { type: "manual_run" },
      },
      hold_action: {
        enabled: true,
        domain: "switch",
        action: "toggle",
        data: "default",
      },
    },
  };
}

/**
 * Configuration of a Reefdoser EVO view.
 * @param model: the model
 */
export function evo_config(model: EvoModel) {
  const heads: Record<string, any> = {
    common: {
      alpha: "0.6",
      "shortcuts=": "",
      css: {
        top: "0%",
        position: "absolute",
        flex: "0 0 auto",
        height: "100%",
      },
      container: {
        css: {
          position: "absolute",
          top: model.bottle_top + "%",
          left: (100 - model.bottle_width) / 2 + "%",
          width: model.bottle_width + "%",
          "aspect-ratio": "1/3",
        },
      },
      warning: {
        css: {
          width: "58%",
          position: "absolute",
          left: "28%",
          top: "30%",
          animation: "blink 1s",
          "animation-iteration-count": "infinite",
        },
      },
      warning_label: {
        css: {
          width: "58%",
          position: "absolute",
          left: "28%",
          top: "47%",
          animation: "blink 1s",
          "animation-iteration-count": "infinite",
          "background-color": "#df1800",
          "text-align": "center",
          "border-radius": "20px",
          color: "#ffff00",
          "font-weight": "bold",
        },
      },
      pump_state_head: {
        css: {
          position: "absolute",
          "aspect-ratio": "1/1",
          "border-radius": "50%",
        },
      },
      pump_state_labels: {
        css: {
          "aspect-ratio": "1/1",
          width: "100%",
          display: "grid",
          "grid-template-columns": "1",
          // The ReefDose keeps its first row for the manual doses of the
          // day; the EVO has none: the daily dose and the doses are
          // centred in the circle instead
          "grid-template-rows": "auto",
          "align-content": "center",
          "box-sizing": "border-box",
          "padding-bottom": "6%",
          "grid-gap": "0px",
        },
      },
      elements: head_elements(model),
    },
  };
  model.heads.forEach((_head, index) => {
    const head = evo_head_config(model, index);
    const { manual_run_position, ...rest } = head;
    heads["head_" + (index + 1)] = {
      ...rest,
      elements: {
        schedule_enabled: {
          css: { ...head.pump_state_head.css },
        },
        manual_run: {
          css: { ...manual_run_position },
        },
      },
    };
  });

  return {
    name: null,
    model: model.model,
    background_img: model.image,
    heads_nb: model.heads.length,
    // Style of the picture
    css: {
      width: model.width + "%",
      "margin-left": model.left + "%",
      "margin-top": model.top + "%",
    },
    elements: {
      power: {
        name: "power",
        master: true,
        // Usable while the pump is off: it is how it is switched back on
        off_clickable: true,
        type: "common-switch",
        label: false,
        class: "on_off",
        style: "switch",
        tap_action: {
          domain: "switch",
          action: "toggle",
          data: "default",
        },
        css: {
          flex: "0 0 auto",
          position: "absolute",
          width: "5.5%",
          height: "2%",
          "border-radius": "50%",
          top: "1.5%",
          left: "2%",
        },
      },
      configuration: {
        name: "configuration",
        type: "click-image",
        // The power switch is in its dialog too
        off_clickable: true,
        icon: "mdi:cog",
        icon_color: "#ec2330",
        tap_action: {
          domain: "redsea_ui",
          action: "dialog",
          data: {
            type: "config",
          },
        },
        css: {
          flex: "0 0 auto",
          position: "absolute",
          top: "0%",
          right: "0%",
        },
      },
      // Raised by the pump: a wiring fault of a motor, or the Wi-Fi module
      // no longer talking to the board
      faults: {
        name: "faults",
        type: "common-button",
        stateObj: null,
        icon: "mdi:alert",
        label: false,
        class: "blink",
        disabled_if:
          "${entity.open_circuit?.state}!=='on' && ${entity.fault_uart?.state}!=='on'",
        css: {
          position: "absolute",
          top: "0%",
          right: "8%",
          color: "#df1800",
        },
        tap_action: {
          domain: "redsea_ui",
          action: "dialog",
          data: { type: "config" },
        },
      },
      maintenance_tasks: maintenance_shortcut({
        flex: "0 0 auto",
        position: "absolute",
        width: "5.5%",
        top: "6%",
        right: "0%",
      }),
    },
    dosing_queue: {
      type: "aquamedic-dosing-queue",
      name: "dosing_queue",
      stateObj: null,
      css: {
        "text-align": "center",
        border: "1px solid black",
        "border-radius": "15px",
        "background-color": "rgb(200,200,200)",
        position: "absolute",
        width: 100 - QUEUE_LEFT + "%",
        height: 96 - model.bottle_top + "%",
        left: QUEUE_LEFT + "%",
        top: model.bottle_top + "%",
        "font-size": "x-small",
        "overflow-x": "hidden",
        "overflow-y": "auto",
        "scrollbar-color": "gray rgb(255,255,255,0)",
      },
    },
    heads,
  };
}

/**
 * Reefdoser EVO 5: the picture (566 × 293) holds two rows of rotors; the
 * heads 1, 3 and 5 have long pins, 2 and 4 short ones between them.
 */
export const EVO5: EvoModel = {
  model: "Reefdoser EVO 5",
  image: new URL(
    "../../../img/aquamedic/am-reefdoser-evo5.png",
    import.meta.url,
  ),
  ratio: 293 / 566,
  box: 1.12,
  width: 94,
  left: 0,
  top: 4,
  rotor_size: 12,
  bottle_width: 82,
  bottle_top: 57,
  heads: [
    { rotor: [20.9, 48.3], suction: [18.4, 98.5], outlet: [24.4, 98.5] },
    { rotor: [35.5, 27.0], suction: [32.7, 77.5], outlet: [38.3, 77.5] },
    { rotor: [50.1, 48.3], suction: [46.5, 98.5], outlet: [53.2, 98.5] },
    { rotor: [64.8, 27.0], suction: [61.0, 77.5], outlet: [67.5, 77.5] },
    { rotor: [79.2, 48.3], suction: [75.8, 98.5], outlet: [82.0, 98.5] },
  ],
};

/** Reefdoser EVO 3: the picture (419 × 303), the middle head higher. */
export const EVO3: EvoModel = {
  model: "Reefdoser EVO 3",
  image: new URL(
    "../../../img/aquamedic/am-reefdoser-evo3.png",
    import.meta.url,
  ),
  ratio: 303 / 419,
  box: 1.22,
  width: 74,
  left: 7,
  top: 4,
  rotor_size: 16,
  bottle_width: 62,
  bottle_top: 55,
  heads: [
    { rotor: [24.7, 48.2], suction: [20.5, 98.0], outlet: [29.2, 98.0] },
    { rotor: [50.1, 26.4], suction: [45.3, 78.0], outlet: [54.7, 78.0] },
    { rotor: [75.4, 48.2], suction: [71.0, 98.0], outlet: [79.4, 98.0] },
  ],
};

/**
 * Reefdoser EVO 1: the picture (307 × 411), a single head. The pump is drawn
 * narrow, above its bottle, so the box keeps the height of the other models.
 */
export const EVO1: EvoModel = {
  model: "Reefdoser EVO 1",
  image: new URL(
    "../../../img/aquamedic/am-reefdoser-evo1.png",
    import.meta.url,
  ),
  ratio: 411 / 307,
  box: 1.12,
  width: 36,
  left: 26,
  top: 4,
  rotor_size: 34,
  bottle_width: 17,
  bottle_top: 57,
  heads: [{ rotor: [50.5, 44.8], suction: [40.4, 99.0], outlet: [59.6, 99.0] }],
};

export const config5 = evo_config(EVO5);
export const config3 = evo_config(EVO3);
export const config1 = evo_config(EVO1);
