/**
 * Global constants used across the application
 */

/**
 * Color used when device/element is OFF or disabled
 * RGB format: "R,G,B"
 */
export const OFF_COLOR = "150,150,150";

/**
 * Default alpha (opacity) value for colors
 */
export const DEFAULT_ALPHA = 0.5;

// ─── Maintenance overview ─────────────────────────────────────────────────────

/**
 * Virtual device id used to select the maintenance overview in the card.
 * It is deliberately language independent so a stored configuration keeps
 * working when the user switches the Home Assistant language.
 */
export const MAINTENANCE_DEVICE_ID = "__maintenance__";

/**
 * Custom element tag of the maintenance overview.
 */
export const MAINTENANCE_TAG = "redsea-maintenance";

/**
 * Prefix of the `reef_role` attribute exposed by ha-reefbeat-component on
 * maintenance button entities (see maintenance.py ROLE_PREFIX).
 */
export const MAINTENANCE_ROLE_PREFIX = "maint_";

/**
 * Suffix of the `reef_role` carried by the per-task notification switch
 * (see MaintenanceNotifySwitchEntity in the integration).
 */
export const MAINTENANCE_NOTIFY_SUFFIX = "_notify";

/**
 * Infix of the `reef_role` carried by the per-task interval number
 * ("maint_<task>_interval_<unit>", see MaintenanceIntervalNumberEntity).
 * The display unit is whatever follows it.
 */
export const MAINTENANCE_INTERVAL_INFIX = "_interval_";

/**
 * Fraction of the interval below which a task is displayed as "due soon".
 */
export const MAINTENANCE_WARNING_RATIO = 0.2;

// ─── Energy backup ────────────────────────────────────────────────────────────

/**
 * `model_id` published by reefbeatEnergyBackup for its Home Assistant device
 * (see MODEL_ID in its device_info.py). It never changes, whatever the
 * battery or the display name.
 */
export const ENERGY_BACKUP_MODEL_ID = "reefbeat-energy-backup";

/**
 * Model the energy backup view is registered under: its custom element tag
 * derives from it ("reefbeat-energybackup"), and so does the key of its
 * options in the card configuration.
 */
export const ENERGY_BACKUP_MODEL = "ENERGYBACKUP";

/** Custom element of Power Flow Card Plus, which draws the power flows. */
export const POWER_FLOW_CARD_TAG = "power-flow-card-plus";

/** Project page of Power Flow Card Plus. */
export const POWER_FLOW_CARD_URL =
  "https://github.com/flixlix/power-flow-card-plus";

/** Link opening Power Flow Card Plus in the HACS of the user. */
export const POWER_FLOW_CARD_HACS_URL =
  "https://my.home-assistant.io/redirect/hacs_repository/?owner=flixlix&repository=power-flow-card-plus&category=plugin";

// ─── VSON fish feeder (ESPHome) ───────────────────────────────────────────────

/**
 * ESPHome project name the hacked VSON fish feeder firmware declares
 * (`esphome: project: name:`). Home Assistant splits it into the
 * manufacturer ("vson") and the model ("fish_feeder") of the device, which
 * is the only stable way to recognise it: ESPHome devices carry no
 * identifier tuple, only a MAC address connection.
 */
export const VSON_FEEDER_PROJECT = "vson.fish_feeder";

/**
 * Model the fish feeder view is registered under: its custom element tag
 * derives from it ("esphome-vsonfeeder"), and so does the key of its
 * options in the card configuration.
 */
export const VSON_FEEDER_MODEL = "VSONFEEDER";

/** Number of feeding slots the firmware exposes. */
export const VSON_FEEDER_SLOTS = 5;

/** Highest number of portions a slot accepts (see the firmware numbers). */
export const VSON_FEEDER_MAX_PORTIONS = 10;

// ─── VSON cloud feeder (ha-vson-component, domain `vson_cloud`) ───────────────

/**
 * Models the cloud VSON feeder view is registered under. The device model
 * comes straight from ha-vson-component (device_info: "WP8621" for the base
 * family, "WP8621A" for the 8622/86221 classic family), so the custom
 * element tag derives from it ("vson-wp8621", "vson-wp8621a"). Both tags map
 * to the same VSONCloudFeeder view. "WP8615", the dual-port feeder, has its
 * own one (VSONDualFeeder).
 */
export const VSON_CLOUD_MODELS = ["WP8621", "WP8621A", "WP8615"] as const;

// ─── Chihiros dosing pumps (chihiros integration, through reeftank) ──────────

/** Link opening ha-reeftank-component in the HACS of the user. */
export const REEFTANK_HACS_URL =
  "https://my.home-assistant.io/redirect/hacs_repository/?owner=Elwinmage&repository=ha-reeftank-component&category=integration";

/** Link starting the set-up of the reeftank integration. */
export const REEFTANK_SETUP_URL =
  "https://my.home-assistant.io/redirect/config_flow_start/?domain=reeftank";

/** Link to the reeftank integration page (reload, logs). */
export const REEFTANK_INTEGRATION_URL =
  "https://my.home-assistant.io/redirect/integration/?domain=reeftank";

/**
 * Manufacturer and model the chihiros integration (TheMicDiet/chihiros-led-
 * control) registers its dosing pumps under. Like ESPHome, it gives them no
 * identifier tuple (a Bluetooth connection only): the pair is how they are
 * recognised, the lamps and stirrers of the same integration left out.
 */
export const CHIHIROS_DOSER_PROJECT = "chihiros.dosing pump";

/** Raw model of a Chihiros dosing pump (see CHIHIROS_DOSER_PROJECT). */
export const CHIHIROS_DOSER_RAW_MODEL = "Dosing Pump";

/**
 * Model of the views, by number of heads. The heads are counted by reeftank
 * (its `doser_heads` sensor on the pump's device, see ModelOverride): the
 * integration exposes 2, 4 or 8 of them; 8 is drawn as 4 for now.
 */
export const CHIHIROS_DOSER_MODEL = "CHIHIROSDOSER";
export const CHIHIROS_DOSER2_MODEL = "CHIHIROSDOSER2";
export const CHIHIROS_DOSER4_MODEL = "CHIHIROSDOSER4";

// ─── Device domains ───────────────────────────────────────────────────────────

/**
 * How to resolve an ambiguous model to a concrete one via a role entity.
 * Aqua Medic's "DC Runner" model, for instance, covers both the return pump
 * and the skimmer — same firmware, same Gizwits product key, API cannot
 * tell them apart — so the user declares which one through a `pump_role`
 * select entity, and the card reads it back to pick the right display.
 *
 * The integration also records that role as the `model_id` of the device
 * in the registry: an entity has no state once its device is disabled in
 * Home Assistant, the registry entry is still there. The card falls back
 * on it (see utils/common role_of()), so `role_to_model` keys are matched
 * against both.
 */
export interface ModelOverride {
  /** `translation_key` of the entity carrying the role (ex: "pump_role") */
  role_translation_key: string;
  /** Maps the role entity's state to the concrete model. An unmapped state
   *  (ex: "unknown", before the user has made a choice) keeps the raw model. */
  role_to_model: Record<string, string>;
}

/**
 * An integration whose devices are offered as top-level, user-selectable
 * devices in the card (the device dropdown, and RSDevice.tag_for_model()).
 */
export interface KnownDeviceDomain {
  /** Prefix used to build the custom element tag, ex: "aquamedic" -> "aquamedic-smartdrift" */
  tag_prefix: string;
  /** Identifier fragments marking a sub-device to leave out of the main list (a dose head, a pump...) */
  sub_device_markers?: string[];
  /** `device.model` values standing for a virtual/cloud aggregator device rather than a real appliance */
  excluded_models?: string[];
  /** Raw model -> how to resolve it to a concrete one (see ModelOverride) */
  model_overrides?: Record<string, ModelOverride>;
  /**
   * Whether devices sharing the same config entry should be merged into one
   * selectable device. Red Sea needs this: one physical RSRun or RSDose is
   * split across several hass device-registry rows (a main device plus its
   * pumps or dose heads) that all share one config entry and must be
   * reassembled. Defaults to false: each hass device row is its own
   * selectable device, keyed by its own id — the right default for an
   * integration whose config entry covers a whole account rather than a
   * single appliance (Aqua Medic can register several independent pumps
   * under one config entry), where grouping by config entry would merge
   * unrelated devices into one and make the dropdown always show whichever
   * one happened to be pushed first.
   */
  group_by_config_entry?: boolean;
  /**
   * `translation_key` of the entity is_on() and the "disabled/maintenance"
   * overlay read to tell a device on from off. Defaults to "device_state"
   * (Red Sea's convention) when a domain does not declare its own.
   */
  power_translation_key?: string;
  /**
   * `model_id` of the devices to keep, mapped to the model their view is
   * registered under. A domain shared with unrelated devices needs this:
   * `mqtt` covers every MQTT device of the installation, and only the ones
   * publishing a known `model_id` are ours. When declared, a device whose
   * `model_id` is not listed is ignored, and the mapped model replaces the
   * free-text `model`, which a publisher may reword at any time.
   */
  model_ids?: Record<string, string>;
  /**
   * ESPHome style recognition, for devices registered without any
   * identifier tuple: the "<manufacturer>.<model>" pair Home Assistant
   * derives from the firmware project name, mapped to the model their view
   * is registered under. Matched case-insensitively. When declared, a
   * device of the domain whose pair is not listed is ignored.
   */
  project_names?: Record<string, string>;
}

/**
 * Registry of integrations this card knows how to list devices for.
 *
 * Adding a new manufacturer is a one line addition here — nothing else in
 * the card needs to know the domain name, since `DeviceList` and
 * `RSDevice.tag_for_model()` both read it from this table.
 */
export const KNOWN_DEVICE_DOMAINS: Record<string, KnownDeviceDomain> = {
  redsea: {
    tag_prefix: "redsea",
    sub_device_markers: ["_head_", "_pump"],
    excluded_models: ["ReefBeat"],
    group_by_config_entry: true,
  },
  aquamedic: {
    tag_prefix: "aquamedic",
    // Aqua Medic exposes the on/off switch as "power", not "device_state"
    // (see ha-aquamedic-component switch.py) — is_on() reads through this.
    power_translation_key: "power",
    model_overrides: {
      "DC Runner": {
        role_translation_key: "pump_role",
        role_to_model: {
          return: "DC Runner",
          skimmer: "DC Skimmer",
        },
      },
    },
  },
  // reefbeatEnergyBackup publishes its entities over MQTT discovery, so its
  // device belongs to the `mqtt` domain along with every other MQTT device:
  // the stable `model_id` it publishes (see device_info.py) tells it apart.
  mqtt: {
    tag_prefix: "reefbeat",
    model_ids: {
      [ENERGY_BACKUP_MODEL_ID]: ENERGY_BACKUP_MODEL,
    },
  },
  // ESPHome registers its devices with a MAC connection and no identifier:
  // they are recognised by the project name their firmware declares (see
  // project_names), every other ESPHome device is left out.
  esphome: {
    tag_prefix: "esphome",
    project_names: {
      [VSON_FEEDER_PROJECT]: VSON_FEEDER_MODEL,
    },
  },
  // chihiros (TheMicDiet/chihiros-led-control): dosing pumps only, known by
  // their manufacturer and model (no identifier tuple). The view depends on
  // the number of heads reeftank counts; without reeftank, the raw model
  // names a view saying it is needed.
  chihiros: {
    tag_prefix: "chihiros",
    project_names: {
      [CHIHIROS_DOSER_PROJECT]: CHIHIROS_DOSER_RAW_MODEL,
    },
    power_translation_key: "doser_heads",
    model_overrides: {
      [CHIHIROS_DOSER_RAW_MODEL]: {
        role_translation_key: "doser_heads",
        role_to_model: {
          "2": CHIHIROS_DOSER2_MODEL,
          "4": CHIHIROS_DOSER4_MODEL,
          "8": CHIHIROS_DOSER4_MODEL,
        },
      },
    },
  },
  // seneye (krisrice1990-alt/seneye, cloud): one device per tank, carrying a
  // ("seneye", <account>_<id>) identifier, so recognised by domain; the
  // model ("Seneye Reef", "Seneye Home", "Seneye Pond") names the view.
  // One config entry covers the whole account: never grouped by it.
  seneye: {
    tag_prefix: "seneye",
  },
  // ha-vson-component (cloud). Devices carry a ("vson_cloud", <id>)
  // identifier, so they are recognised by domain; the model
  // ("WP8621"/"WP8621A"/"WP8615") names the view directly (see VSON_CLOUD_MODELS).
  vson_cloud: {
    tag_prefix: "vson",
  },
  // Legacy domain of ha-vson-component, renamed to `vson_cloud`. Kept so that
  // an installation still running a release of the integration older than the
  // rename keeps its feeder view. Can be dropped once nobody runs those.
  vson: {
    tag_prefix: "vson",
  },
};
