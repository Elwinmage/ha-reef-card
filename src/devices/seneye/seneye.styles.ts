import { css } from "lit";

export default css`
  .sn-root {
    --sn-ok: var(--success-color, #43a047);
    --sn-warn: var(--warning-color, #ffa000);
    --sn-bad: var(--error-color, #db4437);
    --sn-off: var(--disabled-text-color, #9e9e9e);
    --sn-muted: var(--secondary-text-color, #727272);
    --sn-line: var(--divider-color, rgba(0, 0, 0, 0.12));
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    width: 100%;
    color: var(--primary-text-color, #212121);
  }

  .lv-ok {
    color: var(--sn-ok);
  }
  .lv-warn {
    color: var(--sn-warn);
  }
  .lv-bad {
    color: var(--sn-bad);
  }
  .lv-off {
    color: var(--sn-off);
  }

  /* A value nothing judges: plain, not grey as a missing one */
  .lv-none {
    color: var(--sn-ink, var(--primary-text-color, #212121));
  }
  .sn-dial svg .lv-none {
    opacity: 0.3;
  }

  /* ── The monitor ─────────────────────────────────────────────────────── */

  .sn-stage {
    position: relative;
    flex: 0 1 180px;
    min-width: 120px;
    display: flex;
    justify-content: center;
    padding: 8px 0;
  }

  /* Everything on the face is placed in % of the picture and sized in cqw,
     so that it scales with it. */
  .sn-pic {
    position: relative;
    /* The height of the picture, not of a longer list beside it: the dials
       are placed in % of it */
    align-self: start;
    width: 100%;
    max-width: 160px;
    container-type: inline-size;
    /* The monitor is white whatever the theme: what is written on it cannot
       take the text colours of a dark one. */
    --sn-ink: #424242;
    --sn-muted: #424242;
    --sn-off: #757575;
    --sn-line: rgba(0, 0, 0, 0.12);
  }

  .sn-img {
    display: block;
    width: 100%;
    filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.18));
  }

  .sn-pic.water .sn-img {
    filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.18)) saturate(0.6) sepia(0.2)
      hue-rotate(170deg);
  }

  .sn-pic.maintenance .sn-dial,
  .sn-pic.maintenance .sn-small {
    opacity: 0.45;
  }

  .sn-dial,
  .sn-small {
    position: absolute;
    transform: translate(-50%, -50%);
    aspect-ratio: 1;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .sn-dial svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .sn-dial ha-icon {
    --mdc-icon-size: 15cqw;
  }

  .sn-small ha-icon {
    --mdc-icon-size: 12cqw;
  }

  .sn-label {
    position: relative;
    font-size: 9cqw;
    font-weight: 600;
    line-height: 1;
  }

  .sn-label sub {
    font-size: 6cqw;
  }

  .sn-dial.gauges .sn-label {
    font-size: 8cqw;
    color: var(--sn-ink);
  }

  .sn-dial.gauges .sn-label.lv-off {
    color: var(--sn-off);
  }

  /* Trend beside a dial */
  .sn-trend {
    position: absolute;
    left: 100%;
    top: 50%;
    transform: translate(1cqw, -50%);
    --mdc-icon-size: 13cqw;
    color: var(--sn-muted);
  }

  /* What a gauge measures, beside it */
  .sn-mark {
    position: absolute;
    right: 100%;
    top: 50%;
    transform: translate(-1.5cqw, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1cqw;
    font-size: 8cqw;
    line-height: 1;
    color: var(--sn-muted);
  }

  .sn-mark b {
    font-weight: 600;
  }

  .sn-mark sub {
    font-size: 6cqw;
    line-height: 0;
  }

  .sn-dial .sn-mark ha-icon {
    --mdc-icon-size: 12cqw;
  }

  .sn-unit {
    font-size: 7cqw;
  }

  /* On the top of the body, above the power and cloud icons */
  .sn-alert {
    position: absolute;
    left: 50%;
    top: 37.5%;
    transform: translate(-50%, -50%);
    --mdc-icon-size: 15cqw;
    color: #1e88e5;
  }

  .sn-maint {
    position: absolute;
    left: 50%;
    top: 37.5%;
    transform: translate(-50%, -50%);
    --mdc-icon-size: 13cqw;
    color: var(--sn-muted);
  }

  /* ── Side panel ──────────────────────────────────────────────────────── */

  .sn-panel {
    flex: 1 1 180px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px 4px;
  }

  .sn-title {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 8px;
    font-weight: 500;
  }

  .sn-chip {
    font-size: 0.8em;
    padding: 1px 8px;
    border-radius: 10px;
    background: var(--secondary-background-color, #eee);
    color: var(--sn-muted);
  }

  .sn-chip.lv-bad {
    color: var(--sn-bad);
  }

  .sn-chip.lv-warn {
    color: var(--sn-warn);
  }

  .sn-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 3px 0;
    border-bottom: 1px solid var(--sn-line);
    cursor: pointer;
  }

  .sn-row ha-icon {
    --mdc-icon-size: 18px;
  }

  .sn-row .sn-name {
    flex: 1;
    color: var(--sn-muted);
  }

  .sn-row .sn-value {
    font-variant-numeric: tabular-nums;
  }

  .sn-row .sn-none {
    color: var(--sn-muted);
    font-style: italic;
  }

  .sn-row .sn-row-trend {
    --mdc-icon-size: 16px;
    color: var(--sn-muted);
  }

  /* Gauges beside the monitor: the dials of its face, in the colours of the
     theme */
  .sn-cells {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
    gap: 10px 6px;
    --sn-ink: var(--primary-text-color, #212121);
  }

  .sn-cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    text-align: center;
  }

  .sn-cell .sn-dial {
    position: relative;
    transform: none;
    width: 58px;
  }

  .sn-cell .sn-dial .sn-label {
    font-size: 14px;
  }

  .sn-cell .sn-label sub {
    font-size: 10px;
  }

  .sn-cell .sn-trend {
    --mdc-icon-size: 16px;
    transform: translate(2px, -50%);
  }

  .sn-cell .sn-name {
    font-size: 0.8em;
    line-height: 1.25;
    color: var(--sn-muted);
  }

  .sn-cell .sn-name ha-icon {
    --mdc-icon-size: 14px;
  }

  .sn-cell .sn-name i {
    font-style: normal;
    white-space: nowrap;
  }

  /* Light spectrum: three bars, as Seneye reports them */
  .sn-spectrum {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 4px 8px;
    padding: 3px 0 6px;
    border-bottom: 1px solid var(--sn-line);
  }

  .sn-spectrum-title {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .sn-spectrum ha-icon {
    --mdc-icon-size: 18px;
  }

  .sn-spectrum .sn-name {
    color: var(--sn-muted);
  }

  .sn-channel {
    display: contents;
    cursor: pointer;
  }

  .sn-channel .sn-name {
    padding-left: 26px;
    font-size: 0.9em;
  }

  .sn-channel .sn-value {
    font-size: 0.9em;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .sn-bar {
    height: 8px;
    border-radius: 4px;
    background: var(--sn-line);
    overflow: hidden;
  }

  .sn-bar i {
    display: block;
    height: 100%;
    background: var(--sn-channel);
  }

  .sn-graph {
    grid-column: 1 / -1;
    display: block;
    width: 100%;
  }

  .sn-grid {
    stroke: var(--sn-line);
  }

  .sn-tick {
    font-size: 9px;
    fill: var(--sn-muted);
  }

  .sn-area {
    opacity: 0.3;
  }

  .sn-line {
    fill: none;
    stroke-width: 2.5;
  }

  .sn-point {
    cursor: pointer;
    fill: var(--sn-channel);
    font-size: 11px;
    font-weight: 600;
  }

  .channel-red {
    --sn-channel: #e53935;
  }

  .channel-green {
    --sn-channel: #43a047;
  }

  .channel-blue {
    --sn-channel: #1e88e5;
  }

  .sn-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
    flex: none;
  }

  .sn-editor select {
    margin-left: 8px;
  }

  .sn-check {
    margin-right: 16px;
  }

  .sn-option {
    margin: 8px 0;
  }

  .sn-reading {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .sn-reading label {
    flex: 0 1 220px;
  }

  .sn-place {
    font-size: 0.85em;
    color: var(--secondary-text-color, #727272);
  }

  .sn-readings .reset {
    border: none;
    background: none;
    cursor: pointer;
    color: var(--secondary-text-color, #727272);
  }

  .sn-bounds {
    display: flex;
    align-items: center;
    gap: 4px;
    margin: 4px 0;
    --sn-ok: var(--success-color, #43a047);
    --sn-warn: var(--warning-color, #ffa000);
    --sn-bad: var(--error-color, #db4437);
  }

  .sn-bounds span {
    flex: 0 0 130px;
  }

  .sn-bounds input {
    flex: 1 1 0;
    min-width: 0;
  }

  .sn-bounds button {
    border: none;
    background: none;
    cursor: pointer;
    color: var(--secondary-text-color, #727272);
  }

  .sn-bounds button:disabled {
    visibility: hidden;
  }
`;
