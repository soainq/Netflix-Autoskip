# Netflix AutoSkip Private

A private Firefox extension for Netflix that:
- auto-skips intros
- auto-skips recaps
- can optionally dismiss the “Continue watching?” prompt

## Security choices
- No remote scripts
- No tracking / analytics
- Minimal permissions (`storage` only)
- Only injects on `https://www.netflix.com/*`

## Install temporarily in Firefox
1. Open `about:debugging`
2. Click **This Firefox**
3. Click **Load Temporary Add-on**
4. Select `manifest.json` from this folder

## Package notes
- This folder can be zipped into an `.xpi` for distribution.
- Firefox Release/Beta require signed extensions for permanent installation.

## Caveat
Netflix can change its DOM and labels at any time, so selectors may need small updates later.


## Firefox data collection manifest
This extension declares:
- `browser_specific_settings.gecko.data_collection_permissions.required = ["none"]`

That means the extension declares that it does not collect or transmit user data outside the add-on or the local browser.


## AMO compatibility note
For Firefox signing / AMO validation:
- Desktop minimum version is set to `140.0`
- Android minimum version is set to `142.0`
- `data_collection_permissions` is declared as `{"required": ["none"]}`

This matches Firefox support for the built-in data collection consent manifest key.
