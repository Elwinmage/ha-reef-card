/**
 * Seneye monitors (krisrice1990-alt/seneye, domain `seneye`): Home, Pond
 * and Reef share one view. The picture is the monitor without the printed
 * icons (nor the brand) of its face: the view draws them, coloured by the state of each
 * reading (see seneye.ts).
 *
 * Positions are percentages of the picture (116 x 372 px).
 */
import { maintenance_shortcut } from "../redsea/maintenance/maintenance.shortcut";

/** Style of the dials drawn on the face (device option `display_style`). */
export const SENEYE_STYLES = ["rings", "gauges"] as const;
export type SeneyeStyle = (typeof SENEYE_STYLES)[number];

/** Look of the readings beside the monitor (device option `side_style`). */
export const SIDE_STYLES = ["list", "gauges"] as const;

/** Where the icons of the face are, centre x/y in % of the picture. */
export const FACE = {
  power: { x: 23, y: 42.3 },
  cloud: { x: 76.1, y: 42.3 },
  /** The four dials, from top to bottom. */
  slots: [
    { x: 49.7, y: 48.9 },
    { x: 49.7, y: 61.2 },
    { x: 49.7, y: 73.3 },
    { x: 49.7, y: 87.1 },
  ],
  /** Diameter of a dial, in % of the picture width. */
  dial: 34,
  /** Diameter of the two small icons. */
  small: 16,
};

export const config = {
  name: null,
  // The HA model ("Seneye Reef", ...) names the view: see config_model()
  model: null,
  // Thumbnail (aquarium view, RSPower sockets): the monitor as sold
  background_img: new URL("../../img/seneye/seneye.png", import.meta.url),
  // The face without its icons and its brand, drawn on by the view
  face_img: new URL("../../img/seneye/seneye.webp", import.meta.url),
  display_style: "rings" as SeneyeStyle,
  color: "0,150,136",
  alpha: 1,
  elements: {
    maintenance_tasks: maintenance_shortcut(
      {
        flex: "0 0 auto",
        position: "absolute",
        top: "8px",
        right: "8px",
        "z-index": "2",
      },
      "var(--secondary-text-color, #727272)",
    ),
  },
};
