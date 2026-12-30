import { css } from "lit";

/**
 * Small additions on top of the shared feeder styles: the cloud view adds a
 * refresh button the ESPHome one does not have, and the dual-port feeder
 * (WP8615) has one block of controls per port.
 */
export default css`
  .ff-refresh {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 4px 8px;
    margin-top: 4px;
    border: none;
    border-radius: 8px;
    background: var(--secondary-background-color, #e0e0e0);
    color: var(--secondary-text-color, #727272);
    cursor: pointer;
  }
  .ff-refresh:hover {
    filter: brightness(0.95);
  }

  /* ── Dual-port feeder (WP8615) ──────────────────────────────────────── */

  /* Room under the feeder for the pellets */
  .ff-stage.dual {
    padding-bottom: 56px;
  }

  /* The outlets are under the body, side by side */
  .ff-stage.dual .ff-pellets {
    top: 97%;
    width: 9%;
  }

  .ff-stage.dual .ff-pellets.left {
    left: 27%;
  }

  .ff-stage.dual .ff-pellets.right {
    left: 42%;
  }

  .ff-ports {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: 8px;
  }

  .ff-port {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    padding: 10px;
    border: 1px solid var(--ff-line);
    border-radius: 12px;
    background: var(--ff-surface);
  }

  .ff-port-name {
    font-weight: 500;
    text-align: center;
  }

  .ff-port-last,
  .ff-version {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 0.9em;
    font-variant-numeric: tabular-nums;
    color: var(--ff-muted);
    cursor: pointer;
  }

  .ff-version {
    justify-content: flex-start;
  }

  .ff-port-last ha-icon,
  .ff-version ha-icon {
    --mdc-icon-size: 18px;
  }

  .ff-port-schedule {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px;
    border: 1px solid var(--ff-line);
    border-radius: 10px;
    font: inherit;
    color: var(--ff-muted);
    background: transparent;
    cursor: pointer;
  }

  .ff-port-schedule.on {
    color: var(--ff-ok);
    border-color: var(--ff-ok);
  }

  .ff-port .ff-feed {
    padding: 10px 8px;
  }
`;
