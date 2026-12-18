export const styles = `
[data-tab-order] {
  --dto-accent: var(--dsw-alias-state-business-primary);
  --dto-highlight: color-mix(in srgb, var(--dto-accent) 9%, transparent);
  --dto-quiet: var(--dsw-alias-label-secondary);
  container-type: inline-size;
  min-width: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 13.5px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
[data-tab-order] .dto-tools { display: flex; gap: 12px; align-items: center; padding: 4px 0 12px; }
[data-tab-order] h3 { font-size: 14px; font-weight: 500; line-height: 20px; margin: 0 0 4px; }
[data-dsh-aggregate-member] [data-tab-order] h3 { display: none; }
[data-tab-order] p, [data-tab-order] small {
  display: block; font-size: 12px; font-weight: 400; line-height: 18px; margin: 0; color: var(--dto-quiet);
}
[data-tab-order] p[role=alert] { color: var(--dsw-alias-state-error-primary); margin-block: 4px; }
[data-tab-order] .dto-tools > div { flex: 1; min-width: 0; }
[data-tab-order] button {
  display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  color: var(--dto-quiet); cursor: pointer; padding: 5px 8px; background: transparent; border-radius: 8px;
  border: none; font: inherit; font-size: 12px; line-height: 18px; white-space: normal;
  transition: color 120ms ease, background-color 120ms ease;
}
[data-tab-order] button svg { flex: none; }
[data-tab-order] button:disabled { cursor: default; opacity: .5; }
[data-tab-order] button[data-order-reset] { max-width: 43%; box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l3); }
[data-tab-order] button[data-order-handle] {
  padding: 0; cursor: grab; width: 34px; height: 34px; color: var(--dsw-alias-label-tertiary);
  flex: none; touch-action: none; user-select: none;
}
[data-tab-order] button[data-order-follow] { max-width: 46%; min-width: 30px; min-height: 30px; }
[data-tab-order] .dto-keys { display: none; }
[data-tab-order]:not([data-pointer-input]):has([data-order-handle]:focus-visible) .dto-keys { display: block; }
[data-tab-order]:not([data-pointer-input]):has([data-order-handle]:focus-visible) .dto-hint { display: none; }
[data-tab-order] button:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dto-accent));
  outline-offset: -2px;
}
[data-tab-order] .dto-track {
  display: flex; align-items: center; gap: 2px; padding: 3px; margin-bottom: 8px; overflow-x: auto;
  scrollbar-width: none; border-radius: 10px; background: var(--dsw-alias-bg-module-platform);
  font-size: 12px; line-height: 18px; color: var(--dto-quiet);
}
[data-tab-order] .dto-track span:not([data-insertion]) {
  flex: 1 1 auto; min-width: 2em; box-sizing: content-box; white-space: nowrap; text-align: center; overflow: hidden;
  text-overflow: ellipsis; padding: 4px 8px; border-radius: 7px;
}
[data-tab-order] .dto-track [data-insertion] {
  flex: none; margin-inline: 4px; height: 14px; border-inline-start: 1.5px dashed var(--dto-accent);
}
[data-tab-order] .dto-track span[data-brief] { flex-shrink: 0; }
[data-tab-order] .dto-track [data-emphasis]:not([data-insertion]) {
  background: var(--dsw-alias-bg-layer-3); color: var(--dto-accent); box-shadow: var(--dsw-elevation-soft);
}
[data-tab-order] .dto-track [data-insertion][data-emphasis] { border-width: 2px; height: 20px; }
[data-tab-order] .dto-stage { position: relative; isolation: isolate; user-select: none; }
[data-tab-order] [data-order-id] { border-radius: 8px; }
[data-tab-order] .dto-face {
  position: relative; display: flex; gap: 6px; align-items: center; padding: 5px 2px;
  border-radius: 8px; scroll-margin-block: 14px;
}
[data-tab-order] .dto-block + .dto-block > :first-child .dto-face::before {
  content: ''; position: absolute; inset: 0 4px auto 42px; height: .5px; background: var(--dsw-alias-border-l1);
}
[data-tab-order] .dto-name { flex: 1; min-width: 0; font-weight: 500; }
[data-tab-order] [data-unavailable] .dto-name { color: var(--dto-quiet); font-weight: 400; }
[data-tab-order] [data-order-id=""] .dto-face { color: var(--dto-accent); }
[data-tab-order] [data-order-id=""] .dto-name { flex: 0 1 auto; font-size: 12.5px; }
[data-tab-order] [data-order-id=""] .dto-face::after {
  content: ''; flex: 1; min-width: 15px; margin-inline: 4px 6px;
  border-top: 1px dashed color-mix(in srgb, var(--dto-accent) 55%, transparent);
}
[data-tab-order] .dto-count {
  min-width: 18px; padding: 0 4px; box-sizing: border-box; text-align: center; border-radius: 6px;
  font-size: 11px; line-height: 18px; font-variant-numeric: tabular-nums; background: var(--dto-highlight);
}
[data-tab-order] [data-following] .dto-face { padding-inline-start: 30px; }
[data-tab-order] [data-following] .dto-face::before {
  content: ''; position: absolute; inset: 0 auto 0 18px; width: 1px;
  background: color-mix(in srgb, var(--dto-accent) 28%, transparent);
}
[data-tab-order] [data-group-end] .dto-face::before {
  bottom: 50%; width: 9px; border: solid color-mix(in srgb, var(--dto-accent) 28%, transparent);
  border-width: 0 0 1px 1px; border-bottom-left-radius: 6px; background: none;
}
@media (hover: hover) {
  [data-tab-order] .dto-stage:not([data-moving]) .dto-face:hover { background: var(--dsw-alias-interactive-bg-hover); }
  [data-tab-order] button:enabled:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
  [data-tab-order] button[data-order-follow]:enabled:hover { color: var(--dto-accent); background: var(--dto-highlight); }
  [data-tab-order] .dto-face:not(:hover) [data-order-follow]:not(:focus) span,
  [data-tab-order] [data-moving] [data-order-follow] span { display: none; }
}
[data-tab-order] button:enabled:active { background: var(--dsw-alias-interactive-bg-active); }
[data-tab-order] [data-picked] button { cursor: grabbing; }
[data-tab-order] [data-moving] .dto-face {
  transform: translateY(var(--dto-shift, 0px)); transition: transform 150ms cubic-bezier(.2,.7,.24,1);
}
[data-tab-order] [data-picked] .dto-face { background: var(--dto-highlight); color: var(--dto-accent); }
[data-tab-order] .dto-face[data-drop] { box-shadow: inset 0 2px var(--dto-accent); }
[data-tab-order] .dto-face[data-floating] > *, [data-tab-order] .dto-face[data-floating]::after,
[data-tab-order] .dto-face[data-floating]::before { opacity: 0; }
[data-tab-order] [data-order-preview] {
  position: absolute; inset: 0 auto auto 0; z-index: 2; pointer-events: none; display: flex; align-items: center;
  gap: 10px; max-width: 100%; box-sizing: border-box; padding: 8px 14px 8px 9px;
  background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-primary);
  border: .5px solid color-mix(in srgb, var(--dto-accent) 36%, transparent); border-radius: 10px;
  box-shadow: var(--dsw-elevation-panel); font-weight: 500; will-change: transform;
}
[data-tab-order] [data-order-preview] svg { flex: none; color: var(--dto-accent); }
[data-tab-order] [data-order-preview] span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
[data-tab-order] .dto-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (pointer: coarse) {
  [data-tab-order] button[data-order-handle] { width: 44px; height: 44px; }
  [data-tab-order] button { min-height: 38px; }
}
@container (max-width: 360px) {
  [data-tab-order] .dto-track span:not([data-insertion]) { padding-inline: 3px; }
  [data-tab-order] .dto-tools { flex-wrap: wrap; gap: 6px; }
  [data-tab-order] .dto-tools > div { flex-basis: 100%; }
  [data-tab-order] button[data-order-reset] { max-width: 100%; margin-inline-start: auto; }
  [data-tab-order] button[data-order-follow] { padding-inline: 4px; }
}
@media (prefers-reduced-motion: reduce) {
  [data-tab-order] [data-moving] .dto-face, [data-tab-order] button { transition: none; }
}
`
