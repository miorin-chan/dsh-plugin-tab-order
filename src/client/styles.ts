export const styles = `
[data-tab-order] {
  container-type: inline-size;
  min-width: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 13.5px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
[data-tab-order] .dto-tools { display: flex; gap: 12px; align-items: center; padding: 4px 0 10px; }
[data-tab-order] h3 { font-size: 14px; font-weight: 500; line-height: 20px; margin: 0 0 4px; }
[data-dsh-aggregate-member] [data-tab-order] h3 { display: none; }
[data-tab-order] p, [data-tab-order] small {
  display: block; font-size: 12px; font-weight: 400; line-height: 18px;
  margin: 0; color: var(--dsw-alias-label-secondary);
}
[data-tab-order] p[role=alert] { color: var(--dsw-alias-state-error-primary); margin-block: 4px; }
[data-tab-order] .dto-tools > div { flex: 1; min-width: 0; }
[data-tab-order] button {
  color: inherit; cursor: pointer; padding: 4px 9px; background: transparent; border-radius: 7px;
  border: 1px solid transparent; font: inherit; font-size: 12px; line-height: 18px; white-space: normal;
}
[data-tab-order] button:disabled { cursor: default; opacity: .48; }
[data-tab-order] button[data-order-reset] { border-color: var(--dsw-alias-border-l2); max-width: 43%; }
[data-tab-order] button[data-order-handle] {
  display: grid; place-items: center; padding: 0; cursor: grab; width: 34px; height: 34px;
  flex: none; touch-action: none; user-select: none; color: var(--dsw-alias-label-secondary);
}
[data-tab-order] button[data-order-follow] {
  color: var(--dsw-alias-label-secondary); max-width: 46%; border-color: var(--dsw-alias-border-l2);
}
[data-tab-order] .dto-keys { display: none; }
[data-tab-order]:has([data-order-handle]:focus-visible) .dto-keys { display: block; }
[data-tab-order]:has([data-order-handle]:focus-visible) .dto-hint { display: none; }
[data-tab-order] button:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));
  outline-offset: -2px;
}
@media (hover: hover) {
  [data-tab-order] button:enabled:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
}
[data-tab-order] button:enabled:active { background: var(--dsw-alias-interactive-bg-active); }
[data-tab-order] .dto-list { user-select: none; }
[data-tab-order] .dto-block { position: relative; scroll-margin-block: 50px; }
[data-tab-order] .dto-block + .dto-block { border-top: .5px solid var(--dsw-alias-border-l1); }
[data-tab-order] [data-order-id] { display: flex; gap: 7px; padding-block: 5px; align-items: center; }
[data-tab-order] .dto-name { flex: 1; min-width: 0; font-weight: 500; }
[data-tab-order] [data-unavailable] .dto-name { color: var(--dsw-alias-label-secondary); font-weight: 400; }
[data-tab-order] [data-order-id=""] .dto-name { flex: 0 1 auto; color: var(--dsw-alias-brand-primary); }
[data-tab-order] [data-order-id=""]::after {
  content: ''; flex: 1; min-width: 15px; margin-inline: 3px 6px; border-top: 1px dashed var(--dsw-alias-brand-primary);
}
[data-tab-order] [data-following] { margin-inline-start: 16px; padding: 2px 0 3px 14px; border-inline-start: 1px solid var(--dsw-alias-border-l2); }
[data-tab-order] [data-picked] { background: var(--dsw-alias-interactive-bg-active); border-radius: 7px; }
[data-tab-order] [data-picked] button { cursor: grabbing; }
[data-tab-order] .dto-block[data-drop]::before {
  content: ''; position: absolute; inset: -1px 0 auto; height: 2px; background: var(--dsw-alias-brand-primary);
  border-radius: 2px; z-index: 1;
}
[data-tab-order] .dto-block[data-drop="after"]::before { top: auto; bottom: -1px; }
[data-tab-order] .dto-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (pointer: coarse) {
  [data-tab-order] button[data-order-handle] { width: 44px; height: 44px; }
  [data-tab-order] button { min-height: 38px; }
}
@container (max-width: 360px) {
  [data-tab-order] .dto-tools { flex-wrap: wrap; gap: 6px; }
  [data-tab-order] .dto-tools > div { flex-basis: 100%; }
  [data-tab-order] button[data-order-reset] { max-width: 100%; margin-inline-start: auto; }
  [data-tab-order] button[data-order-follow] { padding-inline: 4px; }
}
`
