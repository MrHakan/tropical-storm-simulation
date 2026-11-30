# Tropical Storm Simulation

An interactive tropical revolving storm (TRS) simulator for deck officers and cadets. You position the ship and take barometer, wind and swell observations. From whether the wind veers or backs, you work out which part of the storm you are in. It covers both hemispheres. The rules it teaches come from the standard maritime texts listed under [Sources](#sources).

**Live:** https://mrhakan.github.io/tropical-storm-simulation/

## Features

- **Both hemispheres.** Switching hemisphere mirrors the rotation, the dangerous side and the avoiding-action rules.
- **Storm chart.** It shows:
  - the dangerous semicircle, the navigable semicircle and the dangerous quadrant
  - isobars
  - wind as arrows or barbs
  - colour-coded wind strength
  - a 72 h forecast track, with optional recurvature
  - an optional forecast danger area: the 34-kt wind radius plus 100/200/300 nm at 24/48/72 h (the mariner's 1-2-3 rule)
- **Instruments.** A barometer with its tendency and the true wind direction and speed. Ship course and speed include heavy-weather speed loss.
- **Observations.** You can take them by hand or automatically. Each one records pressure, wind and swell direction. The page draws a barograph and a wind-direction trace, and keeps a met log you can copy as CSV.
- **Analysis.** The simulator looks at whether the wind is veering or backing and at the pressure tendency, corrected for diurnal variation. From these it works out:
  - the semicircle the ship is in
  - the bearing of the centre by Buys Ballot's law, with the angle set by how far the barometer has fallen (12, 10 or 8 points)
  - the distance clues: departure from normal pressure, rate of fall and barometer phase
  - whether the NP100 trigger for avoiding action has been reached
  - a recommended avoiding-action course, which you can apply once or keep applying as the wind shifts
- **Storm data.** The page shows the maximum sustained wind and the regional class (Hong Kong Observatory in the north, Australian BoM in the south). It gives the 1-min wind with its Saffir–Simpson category, and the 34/50/64-kt wind radii by quadrant, in the format a warning uses.
- **Hidden mode.** The storm is hidden and you decide from your observations alone. Your answers are scored.
- **Scenarios.** Five are included:
  - dangerous quadrant
  - navigable semicircle
  - in the storm's path
  - recurvature
  - ship under way
- **Rules tab.** A quick reference, when to act, signs of an approaching storm, Piddington's rate-of-fall table, the forecast danger area, and the sources.

You can drag the ship and the storm centre on the chart. Pinch or scroll to zoom.

## Avoiding action

Northern Hemisphere; the Southern Hemisphere is the mirror image.

| Where you are | Action | Source |
|---|---|---|
| Dangerous (right) semicircle | Wind on the starboard bow, about 045° relative (NP100: 10°–45°, depending on speed); best speed away. Heave to head to sea. | Bowditch 2019 §3915; NHC 2023; NP100 |
| Navigable (left) semicircle | Wind on the starboard quarter, about 135° relative; best speed. Heave to stern to sea. | Bowditch 2019; NHC 2023 |
| In the path, ahead of the centre | Wind 2 points on the starboard quarter, about 160° relative, into the navigable semicircle; then follow that rule. | Bowditch 2019; NHC 2023; Kotsch |
| In the path, behind the centre | Avoid the centre by the best course, allowing for recurvature to the north and east. | Bowditch 2019 |

The books differ on what to do as the wind shifts. Bowditch holds the course; NP100 alters course to keep the same relative wind. The simulator's *Keep rule* button does the NP100 version.

## Model

- **Pressure and wind.** These follow the Holland (1980) profile. Holland's B is chosen so the maximum wind matches the Atkinson & Holliday (1977) western North Pacific pressure–wind relation. That relation gives 1-min winds; the simulator converts them to the 10-min mean that mariners' warnings use, with the WMO at-sea factor of 0.93. Surface wind is 85% of the gradient wind.
- **Outer pressure field.** A broad outer envelope of up to 4 hPa is added to the pressure. With it, the barometer is about 3 hPa below normal some 300 nm from the centre and 5 hPa below at 200 nm, as NP100 and the *Admiralty Manual of Navigation* describe.
- **Inflow.** Surface winds spiral in towards the centre at 5–25°, depending on distance from the centre. The angle is constant beyond 2.5 × Rmax, so a ship in the path sees a steady wind.
- **Asymmetry.** The storm's forward motion makes it asymmetric. About 60% of its speed of advance, scaled by local wind strength, is added to the wind. That lies between the mariners' guides, which add all of it, and measurements, which suggest about half.
- **Recurvature.** Recurving storms slow while they turn, then speed up to about twice their earlier speed.
- **Swell.** Swell comes from the direction of the centre out to 1,000 nm. It is confused within 2 × Rmax.
- **Diurnal variation and errors.** There is an optional ±1 hPa semi-diurnal pressure variation and optional observation error.

## Run locally

Everything is in one self-contained `index.html`, with no build step. Open it in a browser.

## Deployment

The site is published to GitHub Pages by the workflow in `.github/workflows/pages.yml` on every push to `main`. In the repository's **Settings → Pages**, **Source** must be set to **GitHub Actions**.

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

This is a training tool. It is not for navigation. At sea, follow official warnings, NAVTEX/GMDSS broadcasts and meteorological bulletins.

## License

AGPL-3.0. See [LICENSE](LICENSE).
