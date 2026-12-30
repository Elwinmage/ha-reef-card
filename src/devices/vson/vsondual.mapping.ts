/**
 * VSON WP8615 dual-port feeder (ha-vson-component, domain `vson_cloud`).
 *
 * Same view as the WP8621 cloud feeder, with its own picture and one set of
 * controls per port (see vsondual.ts). The options are those of the other
 * VSON cloud feeders.
 */
import { config as config_cloud } from "./vsoncloud.mapping";

export const config = {
  ...config_cloud,
  // Only one picture: the trap and the reserve are not visible from outside.
  // Also used by the aquarium view.
  background_img: new URL("../../img/vson/WP8615/wp8615.webp", import.meta.url),
  images: undefined,
};
