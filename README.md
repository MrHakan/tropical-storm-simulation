# TRS Simulator

An interactive tropical revolving storm (TRS) trainer for deck officers and cadets, in English and Turkish. You take barometer, wind and swell observations from a ship near a storm. From whether the wind veers or backs you work out which part of the storm you are in, find the centre, and choose the avoiding action. It covers both hemispheres. The rules it teaches come from the standard maritime texts listed under [Sources](#sources).

**Live:** https://mrhakan.github.io/tropical-storm-simulation/

## What it does

- **Assess in four steps.** The Assess tab follows the order you would work in on the bridge:
  1. Observe: heave to and log the wind and barometer for 2–3 hours.
  2. Read the wind shift: veering or backing gives the semicircle; a steady wind with a falling barometer puts you in the path.
  3. Locate the centre: Buys Ballot's law, swell direction, and how far and how fast the barometer has fallen.
  4. Take avoiding action: the relative wind to hold, the course that gives it, and whether the NP100 trigger to act has been reached.
- **Instrument console.** Three instruments sit under the chart:
  - a barometer with a barograph strip
  - a wind-shift rose that plots your logged wind directions and draws the sweep between them, clockwise for veering and anticlockwise for backing
  - a view of the ship from above with the relative wind and the sector the rule wants it in
- **Storm chart.** It shows wind strength, isobars, wind arrows or barbs, the dangerous and navigable semicircles, the dangerous quadrant, the 72 h forecast track and an optional 1-2-3 rule danger area. Your own observations and the Buys Ballot bearing line are drawn in cyan.
- **Drills.** A storm is placed at random and hidden. You say where the ship is and pick the avoiding action from your own observations, and your answers are scored. Five fixed scenarios are also included.
- **Both hemispheres.** Switching hemisphere mirrors the rotation, the dangerous side and every rule.
- **English and Turkish.** The language switch is in the header. Your choice, the hemisphere and the drill score are kept in the browser.
- **Handbook.** Veering and backing explained with a diagram, a quick-reference table, when to act, signs of an approaching storm, Piddington's rate-of-fall table, the forecast danger area, and the sources.
- **Works offline.** After the first visit the simulator keeps working without a connection, and it can be installed as an app.

Keys: `Space` plays or pauses, `O` takes an observation, `→` advances one hour. You can drag the ship and the storm centre on the chart.

## Avoiding action

Northern Hemisphere; the Southern Hemisphere is the mirror image.

| Where you are | Action | Source |
|---|---|---|
| Dangerous (right) semicircle | Wind on the starboard bow, about 045° relative (NP100: 10°–45°, depending on speed); best speed away. Heave to head to sea. | Bowditch 2019 §3915; NHC 2023; NP100 |
| Navigable (left) semicircle | Wind on the starboard quarter, about 135° relative; best speed. Heave to stern to sea. | Bowditch 2019; NHC 2023 |
| In the path, ahead of the centre | Wind 2 points on the starboard quarter, about 160° relative, into the navigable semicircle; then follow that rule. | Bowditch 2019; NHC 2023; Kotsch |
| In the path, behind the centre | Avoid the centre by the best course, allowing for recurvature to the north and east. | Bowditch 2019 |

The books differ on what to do as the wind shifts. Bowditch holds the course; NP100 alters course to keep the same relative wind. The *Keep rule* button does the NP100 version.

## Model

- **Pressure and wind.** These follow the Holland (1980) profile. Holland's B is chosen so the maximum wind matches the Atkinson & Holliday (1977) western North Pacific pressure–wind relation. That relation gives 1-min winds; the simulator converts them to the 10-min mean that mariners' warnings use, with the WMO at-sea factor of 0.93. Surface wind is 85% of the gradient wind.
- **Outer pressure field.** A broad outer envelope of up to 4 hPa is added to the pressure. With it, the barometer is about 3 hPa below normal some 300 nm from the centre and 5 hPa below at 200 nm, as NP100 and the *Admiralty Manual of Navigation* describe.
- **Inflow.** Surface winds spiral in towards the centre at 5–25°, depending on distance. The angle is constant beyond 2.5 × Rmax, so a ship in the path sees a steady wind.
- **Asymmetry.** About 60% of the storm's speed of advance, scaled by local wind strength, is added to the wind. That lies between the mariners' guides, which add all of it, and measurements, which suggest about half.
- **Recurvature.** Recurving storms slow while they turn, then speed up to about twice their earlier speed.
- **Swell.** Swell comes from the direction of the centre out to 1,000 nm. It is confused within 2 × Rmax.
- **Diurnal variation and errors.** There is an optional ±1 hPa semi-diurnal pressure variation and optional observation error.

## Project layout

| Path | What it holds |
|---|---|
| `index.html`, `css/style.css` | The page and its styles |
| `js/engine.js` | Storm model, ship, observations and the textbook analysis; no browser code |
| `js/chart.js` | The storm chart |
| `js/app.js` | Instruments, panels, drills and input |
| `js/i18n.js` | English and Turkish text |
| `sw.js`, `manifest.webmanifest`, `icon.svg` | Offline support and app install |
| `tests/engine.test.js` | Engine tests |

## Run and test locally

There is no build step. Open `index.html` in a browser.

Run the engine tests with Node 20 or later:

```bash
node --test tests/engine.test.js
```

The tests check the pressure and wind model, the diagnosis each scenario should give in both hemispheres, the avoiding-action angles, and that both languages have the same strings.

## Deployment

The workflow in `.github/workflows/pages.yml` runs the tests and publishes the site to GitHub Pages on every push to `main`. In the repository's **Settings → Pages**, **Source** must be set to **GitHub Actions**.

## Sources

- Bowditch, *The American Practical Navigator* (NGA Pub. 9), 2019, vol. I, ch. 39 "Tropical Cyclones".
- UKHO, *The Mariner's Handbook* (NP100), tropical storms.
- Met Office, *Meteorology for Mariners*.
- Cornish and Ives, *Reeds Maritime Meteorology*, 3rd ed., 2006, ch. 16–17.
- *Admiralty Manual of Navigation*, vol. 2, 1973, ch. 19.
- Flynn, *Mariner's Tropical Cyclone Guide*, NHC Tropical Analysis and Forecast Branch, 2023: https://www.nhc.noaa.gov/marinersguide.pdf
- NWS Service Change Notice 16-23, the tropical cyclone danger graphic that replaced the 1-2-3 rule in 2016.
- Piddington, *The Sailor's Horn-Book for the Law of Storms*, 1848.
- Holland (1980), *Monthly Weather Review* 108, 1212–1218.
- Atkinson and Holliday (1977), *Monthly Weather Review* 105, 421–427.
- Zhang and Uhlhorn (2012), *Monthly Weather Review* 140, 3587.
- Harper, Kepert and Ginger (2010), WMO/TD-1555, converting between wind-averaging periods.

## Disclaimer

This is a training tool. It is not for navigation. At sea, follow official warnings, NAVTEX and SafetyNET broadcasts and meteorological bulletins.

## License

AGPL-3.0. See [LICENSE](LICENSE).
