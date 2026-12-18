# Plugin tab order

[简体中文](README.zh.md)

Arrange **Installed** and tabs from other plugins on the **Plugins** page.
Your default tab stays the same.

## Arrange tabs

On the **Plugins** page, select the opposing arrows at the right of the tabs to open **Plugin tab order**.
Closing the dialog keeps you on the same tab.
You can also expand this member in **Plugin Modular Improvement Plan** or open the plugin’s details
for a standalone install.

Drag a row by its handle. Other rows make space, and the preview above the list shows the resulting tab order.
Drop to save or press Esc to cancel.
With reduced motion enabled, the preview and drop position remain visible.

To keep a tab on the far right, put its row last and drag **New tabs go here** just above it.
New tabs appear indented under the dashed line and move with it.
Drag a tab out of the group to place it separately.
Select the bent arrow at the end of its row, **Group with new tabs**, to put it back.

With the handle focused, press Space to pick up a row, Up or Down to move it, and Enter or Space to drop it.
Press Esc to cancel.

The first move saves the order in this browser.
A tab with its own position keeps that spot while unavailable.
A grouped tab returns wherever the dashed line is now.
Disabling the plugin keeps your order.
**Restore defaults** clears it, including positions reserved for unavailable tabs.

## Install

Requires DeepSeek Harness `>=0.3.0-rc.4 <0.3.1-0`.
For a standalone install, run `pnpm install --frozen-lockfile` in this checkout,
then select it in **Plugins → Add plugin**.
Use only one installation per profile.

[Project documentation](docs/README.md)
