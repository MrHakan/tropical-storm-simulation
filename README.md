# Storm Card

A trainer in tropical revolving storms (TRS) for deck officers and cadets, in English and Turkish. The storm is hidden. You have a barometer, the true wind, the swell and a storm card, and you have to work out where the centre is, which side of its track you are on, and how to get clear.

**Live:** https://mrhakan.github.io/tropical-storm-simulation/

![A watch in progress: the storm card laid on the plotting sheet so that its arrow lies along the ship's wind](docs/watch.png)

## The idea

In 1848 Henry Piddington published *The Sailor's Horn-Book for the Law of Storms* with two transparent horn cards in its pockets, one for each hemisphere. You laid the card on the chart "so, that the wind's place be over the ship's place", and its middle showed where the centre bore. "With them," he wrote, "you have the hurricane in your hand."

That is the main control here. You drag the card until its arrow lies along your wind, which gives the bearing of the centre, and until the ship is on the ring for your barometer, which gives the range. The card uses the 12, 10 and 8 points of the modern manuals instead of Piddington's circular winds.

## Three ways to use it

- **Stand a watch.** Log an observation each hour, mark the centre with the card, say how the wind is shifting and which side you are on, and give the order. Waiting makes the shift clearer and brings the storm nearer. At the end the storm appears, the watch replays, and your track is set beside the one the books would have you steer and a ship that stayed hove to.
- **Open chart.** The storm in plain sight, with everything adjustable: pressure, size, track, recurvature, course and speed. The textbook working runs beside it. The chart can show wind strength, isobars, semicircles, the forecast track and the 1-2-3 rule danger area, with the wind as moving streaks, arrows or barbs.
- **Handbook.** The rules, when to act, the signs of an approaching storm and the sources, with figures drawn from the same model.

![The debrief: the storm revealed, with the ship's track, the track by the book, and the plotted centres joined to the true ones](docs/debrief.png)

There are five fixed watches and 9,999 numbered ones. A number always gives the same storm and the same readings, so an instructor can give one number to a whole class, or send it as a link such as `#watch-4812S`.

It works in both hemispheres, by day and by night, and on a phone. After one visit it works offline. The handbook also offers the whole thing as **one HTML file**, for a computer that is never online.

### Keys

| Where | Key | What it does |
|---|---|---|
| Watch | `Space` | stand on 1 hour |
| Watch | `←` `→` | swing the card round the ship |
| Watch | `↑` `↓` | move the card farther or nearer |
| Watch | `M` | mark the centre |
| Debrief | `←` `→` | replay the watch |
| Open chart | `Space`, `→`, `O` | play or pause, run 1 hour, take an observation |

## Avoiding action

Northern Hemisphere; the Southern Hemisphere is the mirror image.

| Where you are | Action | Source |
|---|---|---|
| Dangerous (right) semicircle | Wind on the starboard bow, about 045° relative (NP100: 10°–45°, depending on speed); best speed away. Heave to head to sea. | Bowditch 2019 §3915; NHC 2023; NP100 |
| Navigable (left) semicircle | Wind on the starboard quarter, about 135° relative; best speed. Heave to stern to sea. | Bowditch 2019; NHC 2023 |
| In the path, ahead of the centre | Wind 2 points on the starboard quarter, about 160° relative, into the navigable semicircle; then follow that rule. | Bowditch 2019; NHC 2023; Kotsch |
| In the path, behind the centre | Avoid the centre by the best course, allowing for recurvature to the north and east. | Bowditch 2019 |

The books differ on what to do as the wind shifts. Bowditch holds the course; NP100 alters course to keep the same relative wind. Ships here do what NP100 says.

## Model

- **Pressure and wind.** The Holland (1980) profile, with B chosen so the maximum wind matches the Atkinson and Holliday (1977) western North Pacific relation. That relation gives 1-min winds; they are converted to the 10-min mean of mariners' warnings with the WMO at-sea factor of 0.93. Surface wind is 85% of the gradient wind.
- **Outer pressure field.** A broad envelope of up to 4 hPa puts the barometer about 3 hPa below normal 300 nm from the centre and 5 hPa below at 200 nm, as NP100 and the *Admiralty Manual of Navigation* describe.
- **Inflow.** Winds spiral in at 5–25°. The angle is constant beyond 2.5 × Rmax, so a ship in the path sees a steady wind.
- **Asymmetry.** About 60% of the speed of advance, scaled by local wind strength, is added to the wind.
- **Recurvature.** Recurving storms slow while they turn, then speed up to about twice their earlier speed.
- **Swell.** It comes from the direction of the centre out to 1,000 nm, and is confused within 2 × Rmax.
- **Daily pressure wave and reading errors.** ±1 hPa twice a day, and small errors in every observation. Both can be switched off on the open chart.
- **The card's rings.** The barometer in an average storm of 960 hPa. Every storm here shares much the same outer field, so the card's range is better than it would be at sea. The handbook says so.

## Working on it

There are no dependencies and nothing to install. The page is plain ES modules, which browsers load only over HTTP, so start the small server that comes with it. You need Node 20 or later.

```bash
npm start
```

```bash
npm test
```

```bash
npm run build
```

`npm run build` puts the site in `dist/`, with the single-file edition as `dist/storm-card.html`.

| Path | What it holds |
|---|---|
| `src/model/` | Storm, ship, textbook method, storm card, watches and debrief. Pure functions over plain objects; no browser code |
| `src/chart/` | The chart, drawn on canvas |
| `src/barograph.js` | The barograph |
| `src/ui/` | The three modes, the worked solution and the handbook's figures |
| `src/i18n/` | English and Turkish text |
| `src/app.js` | Ties the page together |
| `styles/`, `fonts/`, `icons/` | Look. Colours are CSS variables that the canvases read too |
| `tools/` | Server, bundler and build |
| `tests/` | Tests |

Among other things the tests play 160 watches to check that going by the book always beats staying hove to, that most wind shifts can be read by 4 hours, that a watch number always gives the same readings, and that both languages say the same things.

Every push to `main` runs the tests and publishes `dist/` to GitHub Pages (`.github/workflows/pages.yml`). In **Settings → Pages**, **Source** must be **GitHub Actions**.

## Sources

- Bowditch, *The American Practical Navigator* (NGA Pub. 9), 2019, vol. I, ch. 39 "Tropical Cyclones".
- UKHO, *The Mariner's Handbook* (NP100), tropical storms.
- Met Office, *Meteorology for Mariners*.
- Cornish and Ives, *Reeds Maritime Meteorology*, 3rd ed., 2006, ch. 16–17.
- *Admiralty Manual of Navigation*, vol. 2, 1973, ch. 19.
- Flynn, *Mariner's Tropical Cyclone Guide*, NHC Tropical Analysis and Forecast Branch, 2023: https://www.nhc.noaa.gov/marinersguide.pdf
- NWS Service Change Notice 16-23, the tropical cyclone danger graphic that replaced the 1-2-3 rule in 2016.
- Piddington, *The Sailor's Horn-Book for the Law of Storms*, 1848, pp. 91–94 on the cards: https://archive.org/details/sailorshornbook01piddgoog
- Holland (1980), *Monthly Weather Review* 108, 1212–1218.
- Atkinson and Holliday (1977), *Monthly Weather Review* 105, 421–427.
- Zhang and Uhlhorn (2012), *Monthly Weather Review* 140, 3587.
- Harper, Kepert and Ginger (2010), WMO/TD-1555, converting between wind-averaging periods.

## Disclaimer

This is a training tool. It is not for navigation. At sea, follow official warnings, NAVTEX and SafetyNET broadcasts and meteorological bulletins.

## License

AGPL-3.0. See [LICENSE](LICENSE). The typefaces, Besley and Archivo, are under the SIL Open Font License; see `fonts/`.
