# Tropical Storm Simulation

An interactive tropical revolving storm (TRS) simulator for deck officers and cadets. You position the ship and take barometer and wind observations. From whether the wind veers or backs, you work out which part of the storm you are in. It covers both hemispheres.

**Live:** https://mrhakan.github.io/tropical-storm-simulation/

## Features

- **Both hemispheres.** Switching hemisphere mirrors the rotation, the dangerous side and the avoiding-action rules.
- **Storm chart.** It shows:
  - the dangerous semicircle, the navigable semicircle and the dangerous quadrant
  - isobars
  - wind as arrows or barbs
  - colour-coded wind strength
  - a 72 h forecast track, with optional recurvature
- **Instruments.** A barometer with its tendency and the true wind direction and speed. Ship course and speed include heavy-weather speed loss.
- **Observations.** You can take them by hand or automatically. The page draws a barograph and a wind-direction trace, and keeps a met log you can copy as CSV.
- **Analysis.** The simulator looks at whether the wind is veering or backing and at the pressure tendency, corrected for diurnal variation. From these it works out:
  - the semicircle the ship is in
  - the bearing of the centre by Buys Ballot's law
  - a recommended avoiding-action course, which you can apply once or keep applying as the wind shifts
- **Hidden mode.** The storm is hidden and you decide from your observations alone. Your answers are scored.
- **Scenarios.** Five are included:
  - dangerous quadrant
  - navigable semicircle
  - in the storm's path
  - recurvature
  - ship under way

You can drag the ship and the storm centre on the chart. Pinch or scroll to zoom.

## Model

- Pressure and wind follow the Holland (1980) profile. Surface wind is reduced to 85% of the gradient wind.
- Surface winds spiral in towards the centre. The inflow angle is 5–25°, depending on distance from the centre.
- The storm's forward motion makes it asymmetric. About 60% of its speed of advance, scaled by local wind strength, is added to the wind.
- Optional ±1 hPa semi-diurnal pressure variation and optional observation error.
- Avoiding-action rules follow the classic guidance:
  - dangerous semicircle: wind 1–4 points on the bow
  - navigable semicircle: wind on the quarter
  - in path, ahead of the centre: wind 2 points abaft the beam

## Run locally

Everything is in one self-contained `index.html`, with no build step. Open it in a browser.

## Disclaimer

This is a training tool. It is not for navigation. At sea, follow official warnings, NAVTEX/GMDSS broadcasts and meteorological bulletins.

## License

AGPL-3.0. See [LICENSE](LICENSE).
