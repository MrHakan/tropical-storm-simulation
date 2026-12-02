/* Interface text in English and Turkish. Compass points stay in their international
   abbreviations (N, NE, …) in both languages, as they are used on the bridge. */
(function (root) {
'use strict';

const en = {
  'title': 'TRS Simulator',
  'tagline': 'Read the barometer, wind and swell. Work out where the storm is, then get out of its way.',
  'hemi.N': 'Northern', 'hemi.S': 'Southern', 'hemi.aria': 'Hemisphere', 'lang.aria': 'Language',
  'play': 'Play', 'pause': 'Pause', 'unit.h': 'h', 'rate.aria': 'Simulation speed', 'step': '+1 h',
  'clock': 'Day {d} · {hh}:{mm} · T+{t} h',
  'map.aria': 'Storm chart', 'zoom.in': 'Zoom in', 'zoom.out': 'Zoom out',

  'lay.heat': 'Wind strength', 'lay.iso': 'Isobars', 'lay.wind0': 'Wind: off', 'lay.wind1': 'Wind: arrows', 'lay.wind2': 'Wind: barbs',
  'lay.zones': 'Zones', 'lay.track': 'Storm track', 'lay.danger': 'Danger area', 'lay.hidden': 'Hide storm',
  'cam.fit': 'View: fit', 'cam.ship': 'View: ship', 'cam.free': 'View: free',
  'legend': 'Wind, kt',

  'map.dq': 'Dangerous quadrant', 'map.ds': 'Dangerous semicircle', 'map.ns': 'Navigable semicircle', 'map.da': 'Danger area (1-2-3 rule)',

  'inst.baro': 'Barometer', 'inst.tend': '{h} h: {d} hPa', 'inst.tendNone': 'Tendency: —',
  'inst.wind': 'True wind', 'inst.ship': 'Ship', 'inst.eff': 'Making {v} kt', 'inst.rule': 'rule on',
  'obs.take': 'Take obs',
  'shift.veer': 'Veering', 'shift.back': 'Backing', 'shift.steady': 'Steady', 'shift.wait': 'Shift: keep observing',
  'shift.amount': '{d}° in {h} h', 'shift.cw': 'clockwise', 'shift.acw': 'anticlockwise',
  'rel.ahead': 'wind dead ahead', 'rel.astern': 'wind dead astern',
  'rel.bow.s': 'on the starboard bow', 'rel.beam.s': 'on the starboard beam', 'rel.quarter.s': 'on the starboard quarter',
  'rel.bow.p': 'on the port bow', 'rel.beam.p': 'on the port beam', 'rel.quarter.p': 'on the port quarter',

  'tab.ana': 'Assess', 'tab.log': 'Log', 'tab.ship': 'Ship', 'tab.storm': 'Storm', 'tab.drill': 'Drills', 'tab.book': 'Handbook',

  'zone.danger': 'Dangerous semicircle', 'zone.nav': 'Navigable semicircle', 'zone.ahead': 'In the path, ahead of the centre',
  'zone.behind': 'In the path, behind the centre', 'zone.unknown': 'Not yet clear',

  's1.title': 'Observe',
  's1.none': 'No observations yet. Heave to and take one every hour for 2–3 hours. With auto obs on, just press Play.',
  's1.short': '{n} observations over {h} h. You need at least 1 hour to judge the shift; 2–3 hours is more reliable.',
  's1.ok': '{n} observations over the last {h} h.',
  's1.moved': 'The ship moved {d} nm during these observations. The shift you see includes the ship\'s own movement. Heave to and observe again.',
  's2.title': 'Read the wind shift',
  's2.wait': 'Needs observations spanning at least 1 hour.',
  's2.veer': 'The wind is <b>veering</b>: {a} → {b}, {d}° clockwise.',
  's2.back': 'The wind is <b>backing</b>: {a} → {b}, {d}° anticlockwise.',
  's2.steady': 'The wind direction is <b>steady</b>: {d}° in {h} h.',
  's2.veer.N': 'In the Northern Hemisphere a veering wind puts you in the dangerous semicircle, right of the track.',
  's2.back.N': 'In the Northern Hemisphere a backing wind puts you in the navigable semicircle, left of the track.',
  's2.veer.S': 'In the Southern Hemisphere a veering wind puts you in the navigable semicircle, right of the track.',
  's2.back.S': 'In the Southern Hemisphere a backing wind puts you in the dangerous semicircle, left of the track.',
  's2.ahead': 'A steady wind with a falling barometer means you are in the storm\'s path, ahead of the centre. A distant centre also gives little shift, so keep observing.',
  's2.behind': 'A steady wind with a rising barometer means you are in the storm\'s path, behind the centre.',
  's2.unknown': 'Steady wind and steady barometer: the centre may still be far away. Keep observing.',
  's2.pch': 'Barometer in {h} h*', 's2.shift': 'Wind shift in {h} h',
  's3.title': 'Locate the centre', 's3.wait': 'Needs at least one observation.',
  's3.bb': 'Bearing by Buys Ballot', 's3.ang': 'Angle from the wind', 's3.pts.N': '{p} points right', 's3.pts.S': '{p} points left',
  's3.swell': 'Swell from', 's3.below': 'Below normal*', 's3.rate': 'Rate of change*',
  's3.phase.slow': 'Slow fall: centre', 's3.phase.distinct': 'Distinct fall: centre', 's3.phase.rapid': 'Rapid fall: centre',
  's3.dev5': '5 hPa or more below normal: there is little doubt a TRS is near. Its centre is probably within about 200 nm.',
  's3.dev3': '3 hPa or more below normal: suspect a TRS.',
  's3.dev0': 'Less than 3 hPa below normal.',
  's3.swellNote': 'While the centre is more than about 200 nm away, swell direction is the best guide to its bearing.',
  's3.corr': '* Corrected for diurnal variation.',
  's4.title': 'Take avoiding action',
  's4.wait': 'Decide your semicircle first.',
  's4.act': 'Time to act: the barometer is 5 hPa down, or the wind is force 6 with a 3 hPa fall (NP100).',
  's4.notyet': 'Not yet at the NP100 trigger (5 hPa fall, or force 6 with a 3 hPa fall). Keep observing and plan your action.',
  's4.danger.N': 'Put the wind on the <b>starboard bow, about 045° relative</b>, and make best speed away from the centre. NP100 gives 10°–45°, depending on speed. As the wind veers, NP100 alters course to starboard to keep the same relative wind (Keep rule); Bowditch holds the course while the storm keeps its track. If you must heave to, do it head to sea.',
  's4.danger.S': 'Put the wind on the <b>port bow, about 315° relative</b>, and make best speed away from the centre. NP100 gives 10°–45°, depending on speed. As the wind backs, NP100 alters course to port to keep the same relative wind (Keep rule); Bowditch holds the course while the storm keeps its track. If you must heave to, do it head to sea.',
  's4.nav.N': 'Put the wind on the <b>starboard quarter, about 135° relative</b>, and make best speed. As the wind backs, NP100 turns to port to keep it on the quarter (Keep rule); Bowditch holds the course. If you must heave to, Bowditch says stern to sea.',
  's4.nav.S': 'Put the wind on the <b>port quarter, about 225° relative</b>, and make best speed. As the wind veers, NP100 turns to starboard to keep it on the quarter (Keep rule); Bowditch holds the course. If you must heave to, Bowditch says stern to sea.',
  's4.ahead.N': 'Put the wind <b>2 points on the starboard quarter, about 160° relative</b>, and make best speed into the navigable semicircle. Once well inside it, bring the wind to about 135° and follow that rule.',
  's4.ahead.S': 'Put the wind <b>2 points on the port quarter, about 200° relative</b>, and make best speed into the navigable semicircle. Once well inside it, bring the wind to about 225° and follow that rule.',
  's4.behind.N': 'Avoid the centre by the best practicable course, allowing for the storm to recurve to the north and east. If you are overtaking it, slow down and let it pull ahead.',
  's4.behind.S': 'Avoid the centre by the best practicable course, allowing for the storm to recurve to the south and east. If you are overtaking it, slow down and let it pull ahead.',
  's4.course': 'Course to steer', 's4.apply': 'Apply course', 's4.keep': 'Keep rule', 's4.stop': 'Stop rule',
  's4.note': 'From the wind at your last observation. Keep at least 50 nm from the centre, preferably 200 nm.',

  'truth.title': 'Check: where the ship really is', 'truth.hidden': 'The storm is hidden. Reveal it to check your answer.',
  'truth.zone': 'Zone', 'truth.quad': 'Quadrant', 'truth.centre': 'Centre', 'truth.cpa': 'CPA on present course', 'truth.cpaV': '{d} nm in {h} h',
  'truth.minR': 'Closest so far', 'truth.maxW': 'Strongest wind', 'truth.bbErr': 'Buys Ballot error', 'truth.da': '1-2-3 danger area',
  'truth.da.in': 'ship is inside it', 'truth.da.soon': 'ship enters it in ≈{h} h', 'truth.da.clear': 'clear for 72 h',
  'quad.rf': 'Right front', 'quad.rr': 'Right rear', 'quad.lf': 'Left front', 'quad.lr': 'Left rear', 'quad.dq': ' (dangerous quadrant)',

  'drill.card': 'Drill', 'drill.q1': 'Where is the ship?', 'drill.q1note': 'Run time, watch your instruments, then answer.',
  'drill.q2': 'Which avoiding action?',
  'drill.a.danger.N': 'Wind on the starboard bow (045°)', 'drill.a.nav.N': 'Wind on the starboard quarter (135°)', 'drill.a.ahead.N': 'Wind 2 points on the starboard quarter (160°)',
  'drill.a.danger.S': 'Wind on the port bow (315°)', 'drill.a.nav.S': 'Wind on the port quarter (225°)', 'drill.a.ahead.S': 'Wind 2 points on the port quarter (200°)',
  'drill.a.behind': 'Best course away from the centre',
  'drill.right': 'Correct.', 'drill.wrong': 'Not quite.',
  'drill.fb1': 'The ship is in: {zone}. {quad} quadrant; centre bears {brg}, {dist} nm.',
  'drill.fb2': 'For {zone} the rule is: {act}.',
  'drill.done': 'Drill complete: {pts} of 2. The storm is now shown. Apply the action and run on to see how it works out.',
  'drill.early': 'You answered after {h} h of observations. Two to three hours gives a more reliable wind shift.',
  'drill.next': 'Next drill', 'drill.reveal': 'Give up and reveal',

  'log.auto': 'Auto obs', 'log.int.aria': 'Observation interval', 'log.min30': '30 min', 'log.h1': '1 h', 'log.h2': '2 h', 'log.h3': '3 h',
  'log.baro': 'Barograph, hPa', 'log.dir': 'Wind direction',
  'log.dirNote': 'A rising curve means the wind is veering; a falling one means it is backing. Dots are your observations.',
  'log.title': 'Met log', 'log.empty': 'No observations yet.', 'log.wait': 'Drawn as time runs. Press Play.',
  'th.time': 'Time', 'th.baro': 'Baro', 'th.dp': 'Δp', 'th.wind': 'Wind', 'th.kt': 'kt', 'th.bft': 'Bft', 'th.shift': 'Shift', 'th.swell': 'Swell',
  'log.steady': 'steady', 'log.veer': 'veer', 'log.back': 'back',
  'log.copy': 'Copy CSV', 'log.clear': 'Clear log',

  'ship.crs': 'Course (true)', 'ship.spd': 'Engine speed', 'ship.hove': 'Stop (heave to)', 'ship.full': 'Full ahead 15 kt',
  'ship.put': 'Put the wind', 'ship.put.danger': '045° stbd bow', 'ship.put.nav': '135° stbd quarter', 'ship.put.ahead': '160° stbd quarter',
  'ship.put.danger.S': '315° port bow', 'ship.put.nav.S': '225° port quarter', 'ship.put.ahead.S': '200° port quarter',
  'ship.rule': 'Rule on: the wind is held {a} relative, {where}. The course turns as the wind shifts.',
  'ship.pos': 'Position', 'ship.eff': 'Speed made good', 'ship.rel': 'Relative wind',
  'ship.note': 'Drag the ship on the chart to place it anywhere. Heavy weather slows the ship: wind and sea from ahead cut her speed the most.',

  'storm.pc': 'Central pressure', 'storm.rmax': 'Radius of max wind (Rmax)', 'storm.hd': 'Track', 'storm.sv': 'Speed of advance',
  'storm.rec': 'Recurvature', 'storm.recAt': 'Recurvature starts',
  'storm.diur': 'Diurnal pressure variation (±1 hPa)', 'storm.noise': 'Observation error (baro ±0.15 hPa, direction ±1.5°)',
  'storm.drag': 'Drag the storm centre on the chart to move it.',
  'storm.model': 'Model: Holland pressure–wind profile, with maximum wind from the Atkinson–Holliday relation as a 10-min mean. Inflow angle 5–25°; about 60% of the speed of advance is added on the dangerous side. For training only. At sea, official warnings take precedence.',
  'storm.vmax': 'Max sustained wind', 'storm.class.N': 'Class (Hong Kong Observatory)', 'storm.class.S': 'Class (Australian BoM)',
  'storm.v1': '1-min wind (US warnings)', 'storm.radii': 'Wind radii, nm',
  'storm.radiiNote': 'Largest extent in each quadrant, as JTWC and NHC warnings report it. Winds are 10-min means; US warnings use 1-min winds, about 1/0.93 of that at sea.',
  'cls.td': 'Tropical depression', 'cls.ts': 'Tropical storm', 'cls.sts': 'Severe tropical storm', 'cls.ty': 'Typhoon', 'cls.sty': 'Severe typhoon', 'cls.supty': 'Super typhoon',
  'cls.low': 'Tropical low', 'cls.au1': 'Tropical cyclone, cat. 1', 'cls.au2': 'Tropical cyclone, cat. 2', 'cls.au3': 'Severe tropical cyclone, cat. 3', 'cls.au4': 'Severe tropical cyclone, cat. 4', 'cls.au5': 'Severe tropical cyclone, cat. 5',

  'dr.title': 'Random drill',
  'dr.text': 'A storm is placed at random and hidden. From your own observations, say where the ship is and choose the avoiding action.',
  'dr.start': 'Start a drill', 'dr.score': 'Score', 'dr.reset': 'Reset score',
  'dr.scn': 'Scenarios', 'dr.scnNote': 'Switching hemisphere mirrors the same situation and restarts it.',
  'dr.hidden': 'Hide the storm and decide from observations only', 'dr.restart': 'Restart scenario',
  'scn.danger': 'Dangerous quadrant', 'scn.danger.d': 'The ship is hove to in the dangerous quadrant. Watch the wind veer (north) or back (south).',
  'scn.nav': 'Navigable semicircle', 'scn.nav.d': 'The ship is ahead of the storm on the navigable side. Watch which way the wind shifts.',
  'scn.path': 'In the storm\'s path', 'scn.path.d': 'The centre is heading straight for the ship: steady wind, falling barometer.',
  'scn.recurve': 'Recurvature', 'scn.recurve.d': 'After 8 hours the storm turns poleward and east. A ship that looked clear of the track ends up in danger.',
  'scn.voyage': 'Ship under way', 'scn.voyage.d': 'The ship is steaming towards the storm at 14 kt. Stop, observe, decide. Turn on Danger area to see the 1-2-3 rule.',
  'scn.drill': 'Random drill',

  'toast.wind1': '34 kt: gale force', 'toast.wind2': '48 kt: storm force', 'toast.wind3': '64 kt: hurricane force',
  'toast.eye': 'You are in the eyewall, where the wind is strongest',
  'toast.obs': 'Obs: {p} hPa, wind {d} {kt} kt', 'toast.loaded': '{name} loaded',
  'toast.hemiN': 'Northern Hemisphere: anticlockwise rotation, dangerous side on the right',
  'toast.hemiS': 'Southern Hemisphere: clockwise rotation, dangerous side on the left',
  'toast.hide': 'Storm hidden: decide from your observations', 'toast.show': 'Storm shown',
  'toast.shipMoved': 'Ship moved: start a new series of observations', 'toast.stormMoved': 'Storm centre moved',
  'toast.course': 'Course {c} applied', 'toast.rule.danger': 'Rule kept: wind held on the bow as it shifts', 'toast.rule.nav': 'Rule kept: wind held on the quarter as it shifts',
  'toast.ruleOff': 'Rule stopped', 'toast.copied': 'Log copied to clipboard', 'toast.copyFail': 'Could not copy the log', 'toast.restart': 'Scenario restarted',
  'toast.drill': 'Drill started: the storm is hidden',

  'fig.title.N': 'Northern Hemisphere', 'fig.title.S': 'Southern Hemisphere',
  'fig.veer': 'wind veers', 'fig.back': 'wind backs', 'fig.track': 'track', 'fig.d': 'dangerous', 'fig.n': 'navigable',
  'fig.cap': 'The storm moves up the page and both ships stay where they are. The three arrows at each ship are the wind before the centre passes, as it passes abeam, and after; the brightest is the latest.',

  'book': `
<h3>Veering and backing</h3>
<p><b>Veering</b> means the direction the wind comes from is shifting <b>clockwise</b>: S → SW → W, or 180° → 225° → 270°. <b>Backing</b> means it is shifting <b>anticlockwise</b>: S → SE → E. The words mean the same in both hemispheres. What changes is which semicircle each one puts you in.</p>
<div id="bookFig"></div>
<p>To judge it properly:</p>
<ul>
<li>Stop the ship (heave to). Under way, the shift you see includes the ship's own movement.</li>
<li>Use the true wind, never the apparent wind.</li>
<li>Read it every hour and look at the trend over 2–3 hours. A degree or two means nothing; this simulator treats 5° or more in 3 hours as a real shift.</li>
<li>Take care across north: 350° → 010° is a 20° veer.</li>
</ul>
<p class="note">Why it works: by Buys Ballot's law the centre lies a fixed angle off the wind. As the storm passes, the centre's bearing swings round the ship, and the wind swings with it. On the right of the track it swings clockwise, on the left anticlockwise.</p>

<h3>Quick reference</h3>
<table class="stack rules" id="rules">
<thead><tr><th>Situation</th><th>Northern Hemisphere</th><th>Southern Hemisphere</th></tr></thead>
<tbody>
<tr><td>Rotation</td><td>Anticlockwise</td><td>Clockwise</td></tr>
<tr><td>Buys Ballot</td><td>Face the wind: the centre is on your right, about 12 points (135°) as the barometer starts to fall, 10 points (112°) after a 10 hPa fall, 8 points (90°) after 20 hPa</td><td>Face the wind: the centre is on your left, by the same angles</td></tr>
<tr><td>Dangerous semicircle</td><td>Right of the track</td><td>Left of the track</td></tr>
<tr><td>Dangerous quadrant</td><td>Right front</td><td>Left front</td></tr>
<tr><td>Wind veering</td><td>Dangerous semicircle</td><td>Navigable semicircle</td></tr>
<tr><td>Wind backing</td><td>Navigable semicircle</td><td>Dangerous semicircle</td></tr>
<tr><td>Steady wind, barometer falling</td><td>In the path, ahead of the centre</td><td>In the path, ahead of the centre</td></tr>
<tr><td>Steady wind, barometer rising</td><td>In the path, behind the centre</td><td>In the path, behind the centre</td></tr>
<tr><td>Dangerous semicircle: action</td><td>Wind on the starboard bow, about 045° relative (NP100: 10°–45°, depending on speed); best speed away. Heave to head to sea</td><td>Wind on the port bow, about 315° relative; best speed away. Heave to head to sea</td></tr>
<tr><td>Navigable semicircle: action</td><td>Wind on the starboard quarter, about 135° relative; best speed. Heave to stern to sea</td><td>Wind on the port quarter, about 225° relative; best speed. Heave to stern to sea</td></tr>
<tr><td>In the path, ahead: action</td><td>Wind 2 points on the starboard quarter, about 160° relative, into the navigable semicircle; then follow that rule</td><td>Wind 2 points on the port quarter, about 200° relative; then follow the navigable rule</td></tr>
<tr><td>In the path, behind: action</td><td>Avoid the centre by the best course; allow for recurvature to the north and east</td><td>Avoid the centre by the best course; allow for recurvature to the south and east</td></tr>
</tbody></table>
<p class="note">The books differ on what to do as the wind shifts. Bowditch holds the course while the storm keeps its track. NP100 alters course to keep the wind at the same relative angle, which is what the Keep rule button does. NP100 also allows heaving to with the wind on the bow in the navigable semicircle when there is no room to run.</p>

<h3>When to act</h3>
<ul>
<li>Suspect a TRS when the barometer, corrected for diurnal variation, is 3 hPa or more below normal for the season and place. At 5 hPa below there is little doubt, and the centre is probably within about 200 nm (NP100; <i>Admiralty Manual of Navigation</i>).</li>
<li>Take avoiding action once the barometer has fallen 5 hPa, or the wind has reached force 6 with a fall of 3 hPa or more (NP100).</li>
<li>Keep at least 50 nm from the centre, and preferably 200 nm or more (<i>Admiralty Manual of Navigation</i>).</li>
<li>In harbour, putting to sea in good time is usually better than riding the storm out alongside or at anchor (NP100; NHC).</li>
</ul>

<h3>Signs of an approaching storm</h3>
<ul>
<li><b>Swell.</b> A long, low swell with about twice the usual period, coming from the direction of the storm. It can run 1,000 nm or more ahead of the centre (Bowditch; NHC). Beyond about 200 nm its direction is the most reliable sign of where the centre lies (<i>Admiralty Manual of Navigation</i>).</li>
<li><b>Barometer.</b> At 500–1,000 nm it may be unsteady, pumping slightly (Bowditch). Then come three phases (<i>Admiralty Manual of Navigation</i>):
<ul><li>a slow fall, with the diurnal variation still visible: centre about 500–120 nm away</li>
<li>a distinct fall that masks the diurnal variation: about 120–60 nm</li>
<li>a rapid fall: about 60–10 nm</li></ul></li>
<li><b>Clouds.</b> Cirrus ("mare's tails") 300–600 nm ahead, converging towards the storm, followed by cirrostratus, altostratus and the dark "bar" of the storm (Bowditch; NHC).</li>
<li><b>Wind.</b> Any marked change in the direction or strength of the usual trade or monsoon wind (NP100).</li>
</ul>

<h3>Distance from the rate of fall</h3>
<p>Piddington's table (1848), repeated in the US Navy <i>Quartermaster</i> manual, assumes a ship hove to in the storm's track:</p>
<table class="pid"><thead><tr><th>Fall per hour</th><th>Centre</th></tr></thead><tbody>
<tr><td>0.7–2.0 hPa (0.02–0.06 in)</td><td>250–150 nm</td></tr>
<tr><td>2.0–2.7 hPa (0.06–0.08 in)</td><td>150–100 nm</td></tr>
<tr><td>2.7–4.1 hPa (0.08–0.12 in)</td><td>100–80 nm</td></tr>
<tr><td>4.1–5.1 hPa (0.12–0.15 in)</td><td>80–50 nm</td></tr>
</tbody></table>
<p class="note">Piddington called it an empirical rule, not a law, and modern editions of Bowditch give no such table. Storms differ. In this simulator the barometer falls more slowly than the table suggests, so the table puts the centre further away than it is. Don't rely on any single rule.</p>

<h3>Forecast danger area</h3>
<p>The mariner's 1-2-3 rule adds 100, 200 and 300 nm to the forecast 34-kt wind radius at 24, 48 and 72 h. Keep the ship outside the area this encloses. Turn on <b>Danger area</b> on the chart to draw it.</p>
<p class="note">NHC replaced the rule in 2016 with a danger graphic based on 34-kt wind-speed probabilities, because forecast track errors are now much smaller. The aim is the same: stay out of the area of possible 34-kt winds. In the western North Pacific, use the danger area on the JTWC warning graphic.</p>

<h3>Why the dangerous side is dangerous</h3>
<ul>
<li>The rotating wind and the storm's forward motion add up on this side, so the strongest winds and highest seas are here.</li>
<li>Wind and sea push the ship ahead of the storm, towards its path.</li>
<li>Storms usually recurve poleward and eastward, towards this side, so the centre may close on the ship. They slow while turning, then often speed up to 20–25 kt.</li>
</ul>

<h3>Using the simulator</h3>
<ul>
<li>Drag the ship or the storm centre on the chart. Pinch or scroll to zoom; drag open water to pan.</li>
<li>The dashed cyan line on the chart is the centre's bearing by Buys Ballot from your last observation. The faint wedge is ±1 point.</li>
<li>Keys: <kbd>Space</kbd> play or pause, <kbd>O</kbd> take an observation, <kbd>→</kbd> advance one hour.</li>
</ul>

<h3>Sources</h3>
<ul class="refs">
<li>Bowditch, <i>The American Practical Navigator</i> (NGA Pub. 9), 2019, vol. I, ch. 39 "Tropical Cyclones". <a href="https://msi.nga.mil/Publications/APN">msi.nga.mil</a></li>
<li>UKHO, <i>The Mariner's Handbook</i> (NP100), chapter on tropical storms.</li>
<li>Met Office, <i>Meteorology for Mariners</i>.</li>
<li>Cornish and Ives, <i>Reeds Maritime Meteorology</i>, 3rd ed., 2006, ch. 16–17.</li>
<li><i>Admiralty Manual of Navigation</i>, vol. 2, 1973, ch. 19.</li>
<li>Flynn, <i>Mariner's Tropical Cyclone Guide</i>, NHC Tropical Analysis and Forecast Branch, 2023. <a href="https://www.nhc.noaa.gov/marinersguide.pdf">nhc.noaa.gov</a></li>
<li>NWS Service Change Notice 16-23: tropical cyclone danger graphic, 2016. <a href="https://www.weather.gov/media/notification/pdfs/scn16-23tafb_tc_danger_graphic.pdf">weather.gov</a></li>
<li>Piddington, <i>The Sailor's Horn-Book for the Law of Storms</i>, 1848. <a href="https://archive.org/details/sailorshornbook01piddgoog">archive.org</a></li>
<li>Holland (1980), wind and pressure profile. <a href="https://doi.org/10.1175/1520-0493(1980)108%3C1212:AAMOTW%3E2.0.CO;2"><i>Monthly Weather Review</i> 108</a></li>
<li>Atkinson and Holliday (1977), western North Pacific pressure–wind relation. <a href="https://doi.org/10.1175/1520-0493(1977)105%3C0421:TCMSLP%3E2.0.CO;2"><i>Monthly Weather Review</i> 105</a></li>
<li>Zhang and Uhlhorn (2012), surface inflow angle. <a href="https://doi.org/10.1175/MWR-D-11-00339.1"><i>Monthly Weather Review</i> 140</a></li>
<li>Harper, Kepert and Ginger, WMO/TD-1555, converting wind-averaging periods, 2010. <a href="https://library.wmo.int/records/item/48652">library.wmo.int</a></li>
<li>Classifications: <a href="https://www.hko.gov.hk/en/informtc/class.htm">Hong Kong Observatory</a>, <a href="https://www.bom.gov.au/resources/learn-and-explore/tropical-cyclone-knowledge-centre/tropical-cyclone-categories">Australian BoM</a>.</li>
</ul>
<p class="note">A training tool, not for navigation. At sea, follow official warnings, NAVTEX and SafetyNET broadcasts.</p>`
};

const tr = {
  'title': 'TRS Simülatörü',
  'tagline': 'Barometreyi, rüzgârı ve soluğanı okuyun. Fırtınanın yerini bulun, sonra yolundan çekilin.',
  'hemi.N': 'Kuzey', 'hemi.S': 'Güney', 'hemi.aria': 'Yarımküre', 'lang.aria': 'Dil',
  'play': 'Başlat', 'pause': 'Duraklat', 'unit.h': 'sa', 'rate.aria': 'Simülasyon hızı', 'step': '+1 sa',
  'clock': '{d}. gün · {hh}:{mm} · T+{t} sa',
  'map.aria': 'Fırtına haritası', 'zoom.in': 'Yakınlaştır', 'zoom.out': 'Uzaklaştır',

  'lay.heat': 'Rüzgâr şiddeti', 'lay.iso': 'İzobarlar', 'lay.wind0': 'Rüzgâr: kapalı', 'lay.wind1': 'Rüzgâr: oklar', 'lay.wind2': 'Rüzgâr: barblar',
  'lay.zones': 'Bölgeler', 'lay.track': 'Fırtına rotası', 'lay.danger': 'Tehlike alanı', 'lay.hidden': 'Fırtınayı gizle',
  'cam.fit': 'Görünüm: sığdır', 'cam.ship': 'Görünüm: gemi', 'cam.free': 'Görünüm: serbest',
  'legend': 'Rüzgâr, kt',

  'map.dq': 'Tehlikeli çeyrek', 'map.ds': 'Tehlikeli yarım daire', 'map.ns': 'Seyredilebilir yarım daire', 'map.da': 'Tehlike alanı (1-2-3 kuralı)',

  'inst.baro': 'Barometre', 'inst.tend': '{h} sa: {d} hPa', 'inst.tendNone': 'Eğilim: —',
  'inst.wind': 'Hakiki rüzgâr', 'inst.ship': 'Gemi', 'inst.eff': 'Yapılan {v} kt', 'inst.rule': 'kural açık',
  'obs.take': 'Gözlem al',
  'shift.veer': 'Veering', 'shift.back': 'Backing', 'shift.steady': 'Sabit', 'shift.wait': 'Dönüş: gözleme devam',
  'shift.amount': '{h} saatte {d}°', 'shift.cw': 'saat yönünde', 'shift.acw': 'saat yönünün tersine',
  'rel.ahead': 'rüzgâr tam baştan', 'rel.astern': 'rüzgâr tam kıçtan',
  'rel.bow.s': 'sancak baş omuzlukta', 'rel.beam.s': 'sancak kemerede', 'rel.quarter.s': 'sancak kıç omuzlukta',
  'rel.bow.p': 'iskele baş omuzlukta', 'rel.beam.p': 'iskele kemerede', 'rel.quarter.p': 'iskele kıç omuzlukta',

  'tab.ana': 'Analiz', 'tab.log': 'Jurnal', 'tab.ship': 'Gemi', 'tab.storm': 'Fırtına', 'tab.drill': 'Alıştırma', 'tab.book': 'Rehber',

  'zone.danger': 'Tehlikeli yarım daire', 'zone.nav': 'Seyredilebilir yarım daire', 'zone.ahead': 'Fırtınanın yolunda, merkezin önünde',
  'zone.behind': 'Fırtınanın yolunda, merkezin arkasında', 'zone.unknown': 'Henüz belli değil',

  's1.title': 'Gözlem yapın',
  's1.none': 'Henüz gözlem yok. Gemiyi durdurun (kapa edin) ve 2–3 saat boyunca saatte bir gözlem alın. Otomatik gözlem açıksa Başlat\'a basmanız yeter.',
  's1.short': '{h} saatte {n} gözlem. Dönüşü değerlendirmek için en az 1 saat gerekir; 2–3 saat daha güvenilirdir.',
  's1.ok': 'Son {h} saatte {n} gözlem.',
  's1.moved': 'Gemi bu gözlemler sırasında {d} nm yer değiştirdi. Gördüğünüz dönüşe geminin kendi hareketi de karışıyor. Kapa edip yeniden gözlem yapın.',
  's2.title': 'Rüzgâr dönüşünü okuyun',
  's2.wait': 'En az 1 saate yayılan gözlem gerekir.',
  's2.veer': 'Rüzgâr <b>veering</b> yapıyor: {a} → {b}, saat yönünde {d}°.',
  's2.back': 'Rüzgâr <b>backing</b> yapıyor: {a} → {b}, saat yönünün tersine {d}°.',
  's2.steady': 'Rüzgâr yönü <b>sabit</b>: {h} saatte {d}°.',
  's2.veer.N': 'Kuzey Yarımküre\'de veering yapan rüzgâr, rotanın sağındaki tehlikeli yarım dairede olduğunuzu gösterir.',
  's2.back.N': 'Kuzey Yarımküre\'de backing yapan rüzgâr, rotanın solundaki seyredilebilir yarım dairede olduğunuzu gösterir.',
  's2.veer.S': 'Güney Yarımküre\'de veering yapan rüzgâr, rotanın sağındaki seyredilebilir yarım dairede olduğunuzu gösterir.',
  's2.back.S': 'Güney Yarımküre\'de backing yapan rüzgâr, rotanın solundaki tehlikeli yarım dairede olduğunuzu gösterir.',
  's2.ahead': 'Rüzgâr yönü sabit ve barometre düşüyorsa fırtınanın yolunda, merkezin önündesiniz. Uzaktaki bir merkez de az dönüş verir; gözleme devam edin.',
  's2.behind': 'Rüzgâr yönü sabit ve barometre yükseliyorsa fırtınanın yolunda, merkezin arkasındasınız.',
  's2.unknown': 'Rüzgâr da barometre de sabit: merkez hâlâ uzakta olabilir. Gözleme devam edin.',
  's2.pch': '{h} saatte barometre*', 's2.shift': '{h} saatte rüzgâr dönüşü',
  's3.title': 'Merkezin yerini bulun', 's3.wait': 'En az bir gözlem gerekir.',
  's3.bb': 'Buys Ballot ile kerteriz', 's3.ang': 'Rüzgârla açı', 's3.pts.N': '{p} kerte sağda', 's3.pts.S': '{p} kerte solda',
  's3.swell': 'Soluğan yönü', 's3.below': 'Normalin altında*', 's3.rate': 'Değişim hızı*',
  's3.phase.slow': 'Yavaş düşüş: merkez', 's3.phase.distinct': 'Belirgin düşüş: merkez', 's3.phase.rapid': 'Hızlı düşüş: merkez',
  's3.dev5': 'Normalin 5 hPa veya daha fazla altında: yakında bir TRS olduğu neredeyse kesin. Merkez büyük olasılıkla 200 nm içinde.',
  's3.dev3': 'Normalin 3 hPa veya daha fazla altında: TRS\'den şüphelenin.',
  's3.dev0': 'Normalin 3 hPa\'dan az altında.',
  's3.swellNote': 'Merkez yaklaşık 200 nm\'den uzaktayken kerterizi için en iyi gösterge soluğanın geldiği yöndür.',
  's3.corr': '* Günlük (diurnal) değişim için düzeltilmiş.',
  's4.title': 'Kaçınma manevrası yapın',
  's4.wait': 'Önce hangi yarım dairede olduğunuza karar verin.',
  's4.act': 'Harekete geçme zamanı: barometre 5 hPa düştü ya da rüzgâr 6 kuvvetinde ve düşüş 3 hPa (NP100).',
  's4.notyet': 'NP100 eşiğine henüz ulaşılmadı (5 hPa düşüş ya da 6 kuvvetinde rüzgârla 3 hPa düşüş). Gözleme devam edin ve manevranızı planlayın.',
  's4.danger.N': 'Rüzgârı <b>sancak baş omuzluğa, nispi yaklaşık 045°</b>\'ye alın ve en iyi süratle merkezden uzaklaşın. NP100 sürate göre 10°–45° verir. Rüzgâr veering yaptıkça NP100 aynı nispi rüzgârı korumak için sancağa döner (Kuralı sürdür); Bowditch, fırtına rotasını koruduğu sürece rotayı sabit tutar. Kapa etmek zorunda kalırsanız denizi baştan alın.',
  's4.danger.S': 'Rüzgârı <b>iskele baş omuzluğa, nispi yaklaşık 315°</b>\'ye alın ve en iyi süratle merkezden uzaklaşın. NP100 sürate göre 10°–45° verir. Rüzgâr backing yaptıkça NP100 aynı nispi rüzgârı korumak için iskeleye döner (Kuralı sürdür); Bowditch, fırtına rotasını koruduğu sürece rotayı sabit tutar. Kapa etmek zorunda kalırsanız denizi baştan alın.',
  's4.nav.N': 'Rüzgârı <b>sancak kıç omuzluğa, nispi yaklaşık 135°</b>\'ye alın ve en iyi süratle ilerleyin. Rüzgâr backing yaptıkça NP100 rüzgârı kıç omuzlukta tutmak için iskeleye döner (Kuralı sürdür); Bowditch rotayı sabit tutar. Kapa etmek zorunda kalırsanız Bowditch denizi kıçtan almayı söyler.',
  's4.nav.S': 'Rüzgârı <b>iskele kıç omuzluğa, nispi yaklaşık 225°</b>\'ye alın ve en iyi süratle ilerleyin. Rüzgâr veering yaptıkça NP100 rüzgârı kıç omuzlukta tutmak için sancağa döner (Kuralı sürdür); Bowditch rotayı sabit tutar. Kapa etmek zorunda kalırsanız Bowditch denizi kıçtan almayı söyler.',
  's4.ahead.N': 'Rüzgârı <b>sancak kıç omuzluktan 2 kerte, nispi yaklaşık 160°</b>\'ye alın ve en iyi süratle seyredilebilir yarım daireye girin. İyice içine girince rüzgârı yaklaşık 135°\'ye alıp o kuralı uygulayın.',
  's4.ahead.S': 'Rüzgârı <b>iskele kıç omuzluktan 2 kerte, nispi yaklaşık 200°</b>\'ye alın ve en iyi süratle seyredilebilir yarım daireye girin. İyice içine girince rüzgârı yaklaşık 225°\'ye alıp o kuralı uygulayın.',
  's4.behind.N': 'Fırtınanın kuzeye ve doğuya kıvrılabileceğini hesaba katarak, uygulanabilir en iyi rotayla merkezden uzak durun. Fırtınaya yetişiyorsanız yol kesin ve öne geçmesine izin verin.',
  's4.behind.S': 'Fırtınanın güneye ve doğuya kıvrılabileceğini hesaba katarak, uygulanabilir en iyi rotayla merkezden uzak durun. Fırtınaya yetişiyorsanız yol kesin ve öne geçmesine izin verin.',
  's4.course': 'Tutulacak rota', 's4.apply': 'Rotayı uygula', 's4.keep': 'Kuralı sürdür', 's4.stop': 'Kuralı durdur',
  's4.note': 'Son gözleminizdeki rüzgâra göre. Merkezden en az 50 nm, tercihen 200 nm uzak durun.',

  'truth.title': 'Kontrol: gemi gerçekte nerede', 'truth.hidden': 'Fırtına gizli. Cevabınızı kontrol etmek için gösterin.',
  'truth.zone': 'Bölge', 'truth.quad': 'Çeyrek', 'truth.centre': 'Merkez', 'truth.cpa': 'Mevcut rotada CPA', 'truth.cpaV': '{h} saatte {d} nm',
  'truth.minR': 'Şimdiye kadar en yakın', 'truth.maxW': 'En kuvvetli rüzgâr', 'truth.bbErr': 'Buys Ballot hatası', 'truth.da': '1-2-3 tehlike alanı',
  'truth.da.in': 'gemi içinde', 'truth.da.soon': 'gemi ≈{h} saatte giriyor', 'truth.da.clear': '72 saat boyunca dışında',
  'quad.rf': 'Sağ ön', 'quad.rr': 'Sağ arka', 'quad.lf': 'Sol ön', 'quad.lr': 'Sol arka', 'quad.dq': ' (tehlikeli çeyrek)',

  'drill.card': 'Alıştırma', 'drill.q1': 'Gemi nerede?', 'drill.q1note': 'Zamanı ilerletin, göstergeleri izleyin, sonra cevaplayın.',
  'drill.q2': 'Hangi kaçınma manevrası?',
  'drill.a.danger.N': 'Rüzgâr sancak baş omuzlukta (045°)', 'drill.a.nav.N': 'Rüzgâr sancak kıç omuzlukta (135°)', 'drill.a.ahead.N': 'Rüzgâr sancak kıç omuzluktan 2 kerte (160°)',
  'drill.a.danger.S': 'Rüzgâr iskele baş omuzlukta (315°)', 'drill.a.nav.S': 'Rüzgâr iskele kıç omuzlukta (225°)', 'drill.a.ahead.S': 'Rüzgâr iskele kıç omuzluktan 2 kerte (200°)',
  'drill.a.behind': 'Merkezden uzaklaştıran en iyi rota',
  'drill.right': 'Doğru.', 'drill.wrong': 'Tam değil.',
  'drill.fb1': 'Geminin yeri: {zone}. {quad} çeyrek; merkez kerterizi {brg}, {dist} nm.',
  'drill.fb2': '{zone} için kural: {act}.',
  'drill.done': 'Alıştırma tamamlandı: 2 üzerinden {pts}. Fırtına artık görünüyor. Manevrayı uygulayıp zamanı ilerletin ve sonucu izleyin.',
  'drill.early': '{h} saatlik gözlemle cevap verdiniz. İki üç saat, rüzgâr dönüşünü daha güvenilir gösterir.',
  'drill.next': 'Sonraki alıştırma', 'drill.reveal': 'Vazgeç ve göster',

  'log.auto': 'Otomatik gözlem', 'log.int.aria': 'Gözlem aralığı', 'log.min30': '30 dk', 'log.h1': '1 sa', 'log.h2': '2 sa', 'log.h3': '3 sa',
  'log.baro': 'Barograf, hPa', 'log.dir': 'Rüzgâr yönü',
  'log.dirNote': 'Yükselen eğri rüzgârın veering, alçalan eğri backing yaptığını gösterir. Noktalar sizin gözlemlerinizdir.',
  'log.title': 'Meteoroloji jurnali', 'log.empty': 'Henüz gözlem yok.', 'log.wait': 'Zaman ilerledikçe çizilir. Başlat\'a basın.',
  'th.time': 'Saat', 'th.baro': 'Baro', 'th.dp': 'Δp', 'th.wind': 'Rüzgâr', 'th.kt': 'kt', 'th.bft': 'Bft', 'th.shift': 'Dönüş', 'th.swell': 'Soluğan',
  'log.steady': 'sabit', 'log.veer': 'veer', 'log.back': 'back',
  'log.copy': 'CSV kopyala', 'log.clear': 'Jurnali temizle',

  'ship.crs': 'Rota (hakiki)', 'ship.spd': 'Makine sürati', 'ship.hove': 'Dur (kapa et)', 'ship.full': 'Tam yol ileri 15 kt',
  'ship.put': 'Rüzgârı şuraya al', 'ship.put.danger': '045° sancak baş omuzluk', 'ship.put.nav': '135° sancak kıç omuzluk', 'ship.put.ahead': '160° sancak kıç omuzluk',
  'ship.put.danger.S': '315° iskele baş omuzluk', 'ship.put.nav.S': '225° iskele kıç omuzluk', 'ship.put.ahead.S': '200° iskele kıç omuzluk',
  'ship.rule': 'Kural açık: rüzgâr nispi {a}\'de, {where} tutuluyor. Rüzgâr döndükçe rota da döner.',
  'ship.pos': 'Mevki', 'ship.eff': 'Yapılan sürat', 'ship.rel': 'Nispi rüzgâr',
  'ship.note': 'Gemiyi haritada sürükleyerek istediğiniz yere koyabilirsiniz. Ağır hava gemiyi yavaşlatır: baştan gelen rüzgâr ve deniz sürati en çok düşürür.',

  'storm.pc': 'Merkez basıncı', 'storm.rmax': 'Azami rüzgâr yarıçapı (Rmax)', 'storm.hd': 'Rota', 'storm.sv': 'İlerleme sürati',
  'storm.rec': 'Geri kıvrılma (recurvature)', 'storm.recAt': 'Kıvrılma başlangıcı',
  'storm.diur': 'Günlük basınç değişimi (±1 hPa)', 'storm.noise': 'Gözlem hatası (baro ±0,15 hPa, yön ±1,5°)',
  'storm.drag': 'Fırtına merkezini haritada sürükleyerek taşıyabilirsiniz.',
  'storm.model': 'Model: Holland basınç–rüzgâr profili; azami rüzgâr Atkinson–Holliday bağıntısından, 10 dakikalık ortalama olarak. İçeri akış açısı 5–25°; ilerleme süratinin yaklaşık %60\'ı tehlikeli tarafta rüzgâra eklenir. Yalnızca eğitim içindir. Denizde resmî uyarılar esastır.',
  'storm.vmax': 'Azami sürekli rüzgâr', 'storm.class.N': 'Sınıf (Hong Kong Rasathanesi)', 'storm.class.S': 'Sınıf (Avustralya BoM)',
  'storm.v1': '1 dk rüzgâr (ABD uyarıları)', 'storm.radii': 'Rüzgâr yarıçapları, nm',
  'storm.radiiNote': 'JTWC ve NHC uyarılarındaki gibi, her çeyrekteki en büyük uzanım. Rüzgârlar 10 dakikalık ortalamadır; ABD uyarıları 1 dakikalık rüzgâr kullanır, denizde bunun yaklaşık 1/0,93 katı.',
  'cls.td': 'Tropikal depresyon', 'cls.ts': 'Tropikal fırtına', 'cls.sts': 'Şiddetli tropikal fırtına', 'cls.ty': 'Tayfun', 'cls.sty': 'Şiddetli tayfun', 'cls.supty': 'Süper tayfun',
  'cls.low': 'Tropikal alçak basınç', 'cls.au1': 'Tropikal siklon, kat. 1', 'cls.au2': 'Tropikal siklon, kat. 2', 'cls.au3': 'Şiddetli tropikal siklon, kat. 3', 'cls.au4': 'Şiddetli tropikal siklon, kat. 4', 'cls.au5': 'Şiddetli tropikal siklon, kat. 5',

  'dr.title': 'Rastgele alıştırma',
  'dr.text': 'Fırtına rastgele bir yere konur ve gizlenir. Kendi gözlemlerinizden geminin yerini söyleyin ve kaçınma manevrasını seçin.',
  'dr.start': 'Alıştırma başlat', 'dr.score': 'Puan', 'dr.reset': 'Puanı sıfırla',
  'dr.scn': 'Senaryolar', 'dr.scnNote': 'Yarımküreyi değiştirmek aynı durumu aynalar ve yeniden başlatır.',
  'dr.hidden': 'Fırtınayı gizle ve yalnızca gözlemlerle karar ver', 'dr.restart': 'Senaryoyu yeniden başlat',
  'scn.danger': 'Tehlikeli çeyrek', 'scn.danger.d': 'Gemi tehlikeli çeyrekte kapa etmiş. Rüzgârın veering (kuzey) ya da backing (güney) yapmasını izleyin.',
  'scn.nav': 'Seyredilebilir yarım daire', 'scn.nav.d': 'Gemi fırtınanın önünde, seyredilebilir tarafta. Rüzgârın hangi yöne döndüğünü izleyin.',
  'scn.path': 'Fırtınanın yolunda', 'scn.path.d': 'Merkez doğrudan geminin üzerine geliyor: sabit rüzgâr, düşen barometre.',
  'scn.recurve': 'Geri kıvrılma', 'scn.recurve.d': '8 saat sonra fırtına kutba ve doğuya döner. Rotanın dışında görünen gemi tehlikeye girer.',
  'scn.voyage': 'Gemi seyir halinde', 'scn.voyage.d': 'Gemi 14 kt ile fırtınaya doğru gidiyor. Durun, gözleyin, karar verin. 1-2-3 kuralını görmek için Tehlike alanı\'nı açın.',
  'scn.drill': 'Rastgele alıştırma',

  'toast.wind1': '34 kt: fırtına kuvveti (Bofor 8)', 'toast.wind2': '48 kt: tam fırtına (Bofor 10)', 'toast.wind3': '64 kt: orkan kuvveti (Bofor 12)',
  'toast.eye': 'Göz duvarındasınız: rüzgâr en kuvvetli burada',
  'toast.obs': 'Gözlem: {p} hPa, rüzgâr {d} {kt} kt', 'toast.loaded': '{name} yüklendi',
  'toast.hemiN': 'Kuzey Yarımküre: saat yönünün tersine dönüş, tehlikeli taraf sağda',
  'toast.hemiS': 'Güney Yarımküre: saat yönünde dönüş, tehlikeli taraf solda',
  'toast.hide': 'Fırtına gizlendi: gözlemlerinizle karar verin', 'toast.show': 'Fırtına gösteriliyor',
  'toast.shipMoved': 'Gemi taşındı: yeni bir gözlem serisi başlatın', 'toast.stormMoved': 'Fırtına merkezi taşındı',
  'toast.course': '{c} rotası uygulandı', 'toast.rule.danger': 'Kural sürüyor: rüzgâr döndükçe baş omuzlukta tutuluyor', 'toast.rule.nav': 'Kural sürüyor: rüzgâr döndükçe kıç omuzlukta tutuluyor',
  'toast.ruleOff': 'Kural durduruldu', 'toast.copied': 'Jurnal panoya kopyalandı', 'toast.copyFail': 'Jurnal kopyalanamadı', 'toast.restart': 'Senaryo yeniden başlatıldı',
  'toast.drill': 'Alıştırma başladı: fırtına gizli',

  'fig.title.N': 'Kuzey Yarımküre', 'fig.title.S': 'Güney Yarımküre',
  'fig.veer': 'rüzgâr veering', 'fig.back': 'rüzgâr backing', 'fig.track': 'rota', 'fig.d': 'tehlikeli', 'fig.n': 'seyredilebilir',
  'fig.cap': 'Fırtına sayfanın yukarısına doğru ilerliyor, iki gemi de yerinde duruyor. Her gemideki üç ok, merkez geçmeden önceki, tam kemere hizasındayken ve geçtikten sonraki rüzgârdır; en parlak olan en sonuncusudur.',

  'book': `
<h3>Veering ve backing</h3>
<p><b>Veering</b>, rüzgârın geldiği yönün <b>saat yönünde</b> dönmesidir: S → SW → W, yani 180° → 225° → 270°. <b>Backing</b>, <b>saat yönünün tersine</b> dönmesidir: S → SE → E. Bu tanım iki yarımkürede de aynıdır. Değişen, her birinin sizi hangi yarım daireye koyduğudur.</p>
<div id="bookFig"></div>
<p>Doğru değerlendirmek için:</p>
<ul>
<li>Gemiyi durdurun (kapa edin). Seyir halindeyken gördüğünüz dönüşe geminin kendi hareketi de karışır.</li>
<li>Hep hakiki rüzgârı kullanın; zahiri (görünen) rüzgârı değil.</li>
<li>Saatte bir okuyun ve 2–3 saatlik eğilime bakın. Bir iki derecenin anlamı yoktur; bu simülatör 3 saatte 5° ve üzerini gerçek dönüş sayar.</li>
<li>Kuzeyden geçerken dikkat edin: 350° → 010°, 20°'lik bir veering'dir.</li>
</ul>
<p class="note">Neden böyle olur: Buys Ballot kuralına göre merkez rüzgârdan sabit bir açıyla durur. Fırtına geçerken merkezin kerterizi geminin çevresinde döner, rüzgâr da onunla birlikte döner. Rotanın sağında saat yönünde, solunda saat yönünün tersine döner.</p>

<h3>Hızlı başvuru</h3>
<table class="stack rules" id="rules">
<thead><tr><th>Durum</th><th>Kuzey Yarımküre</th><th>Güney Yarımküre</th></tr></thead>
<tbody>
<tr><td>Dönüş yönü</td><td>Saat yönünün tersine</td><td>Saat yönünde</td></tr>
<tr><td>Buys Ballot</td><td>Yüzünüzü rüzgâra dönün: merkez sağınızdadır; barometre düşmeye başlarken yaklaşık 12 kerte (135°), 10 hPa düşünce 10 kerte (112°), 20 hPa düşünce 8 kerte (90°)</td><td>Yüzünüzü rüzgâra dönün: merkez aynı açılarla solunuzdadır</td></tr>
<tr><td>Tehlikeli yarım daire</td><td>Rotanın sağı</td><td>Rotanın solu</td></tr>
<tr><td>Tehlikeli çeyrek</td><td>Sağ ön</td><td>Sol ön</td></tr>
<tr><td>Rüzgâr veering yapıyor</td><td>Tehlikeli yarım daire</td><td>Seyredilebilir yarım daire</td></tr>
<tr><td>Rüzgâr backing yapıyor</td><td>Seyredilebilir yarım daire</td><td>Tehlikeli yarım daire</td></tr>
<tr><td>Rüzgâr sabit, barometre düşüyor</td><td>Fırtınanın yolunda, merkezin önünde</td><td>Fırtınanın yolunda, merkezin önünde</td></tr>
<tr><td>Rüzgâr sabit, barometre yükseliyor</td><td>Fırtınanın yolunda, merkezin arkasında</td><td>Fırtınanın yolunda, merkezin arkasında</td></tr>
<tr><td>Tehlikeli yarım daire: manevra</td><td>Rüzgâr sancak baş omuzlukta, nispi yaklaşık 045° (NP100: sürate göre 10°–45°); en iyi süratle uzaklaşın. Kapa ederken denizi baştan alın</td><td>Rüzgâr iskele baş omuzlukta, nispi yaklaşık 315°; en iyi süratle uzaklaşın. Kapa ederken denizi baştan alın</td></tr>
<tr><td>Seyredilebilir yarım daire: manevra</td><td>Rüzgâr sancak kıç omuzlukta, nispi yaklaşık 135°; en iyi sürat. Kapa ederken denizi kıçtan alın</td><td>Rüzgâr iskele kıç omuzlukta, nispi yaklaşık 225°; en iyi sürat. Kapa ederken denizi kıçtan alın</td></tr>
<tr><td>Yol üzerinde, önde: manevra</td><td>Rüzgâr sancak kıç omuzluktan 2 kerte, nispi yaklaşık 160°; seyredilebilir yarım daireye girin, sonra o kuralı uygulayın</td><td>Rüzgâr iskele kıç omuzluktan 2 kerte, nispi yaklaşık 200°; sonra seyredilebilir yarım daire kuralını uygulayın</td></tr>
<tr><td>Yol üzerinde, arkada: manevra</td><td>En iyi rotayla merkezden uzak durun; kuzeye ve doğuya kıvrılmayı hesaba katın</td><td>En iyi rotayla merkezden uzak durun; güneye ve doğuya kıvrılmayı hesaba katın</td></tr>
</tbody></table>
<p class="note">Rüzgâr döndükçe ne yapılacağı konusunda kitaplar ayrışır. Bowditch, fırtına rotasını koruduğu sürece rotayı sabit tutar. NP100 rüzgârı aynı nispi açıda tutmak için rota değiştirir; Kuralı sürdür düğmesi bunu yapar. NP100 ayrıca, kaçacak yer yoksa seyredilebilir yarım dairede rüzgârı baş omuzluğa alarak kapa etmeye izin verir.</p>

<h3>Ne zaman harekete geçmeli</h3>
<ul>
<li>Günlük değişim için düzeltilmiş barometre, mevsim ve yer için normalin 3 hPa veya daha fazla altındaysa TRS'den şüphelenin. 5 hPa altında şüphe kalmaz; merkez büyük olasılıkla 200 nm içindedir (NP100; <i>Admiralty Manual of Navigation</i>).</li>
<li>Barometre 5 hPa düştüğünde ya da rüzgâr 6 kuvvetine ulaşıp düşüş 3 hPa'yı bulduğunda kaçınma manevrasına başlayın (NP100).</li>
<li>Merkezden en az 50 nm, tercihen 200 nm veya daha fazla uzak durun (<i>Admiralty Manual of Navigation</i>).</li>
<li>Limandaysanız zamanında denize çıkmak, fırtınayı rıhtımda ya da demirde karşılamaktan çoğunlukla daha iyidir (NP100; NHC).</li>
</ul>

<h3>Yaklaşan fırtınanın belirtileri</h3>
<ul>
<li><b>Soluğan.</b> Fırtınanın bulunduğu yönden gelen, periyodu normalin yaklaşık iki katı olan uzun ve alçak soluğan. Merkezin 1.000 nm veya daha fazla önüne ulaşabilir (Bowditch; NHC). Yaklaşık 200 nm'den uzakta, merkezin yönü için en güvenilir belirti soluğanın yönüdür (<i>Admiralty Manual of Navigation</i>).</li>
<li><b>Barometre.</b> 500–1.000 nm'de kararsızlaşıp hafifçe oynayabilir (Bowditch). Ardından üç evre gelir (<i>Admiralty Manual of Navigation</i>):
<ul><li>günlük değişimin hâlâ görüldüğü yavaş düşüş: merkez yaklaşık 500–120 nm uzakta</li>
<li>günlük değişimi örten belirgin düşüş: yaklaşık 120–60 nm</li>
<li>hızlı düşüş: yaklaşık 60–10 nm</li></ul></li>
<li><b>Bulutlar.</b> 300–600 nm önde, fırtınaya doğru birleşen sirrus ("kısrak kuyruğu"); ardından sirrostratus, altostratus ve fırtınanın koyu bulut duvarı ("bar") (Bowditch; NHC).</li>
<li><b>Rüzgâr.</b> Olağan alize ya da muson rüzgârının yönünde veya şiddetinde belirgin değişiklik (NP100).</li>
</ul>

<h3>Düşüş hızından mesafe</h3>
<p>Piddington'ın tablosu (1848), ABD Donanması <i>Quartermaster</i> el kitabında da yer alır ve geminin fırtınanın yolunda kapa ettiğini varsayar:</p>
<table class="pid"><thead><tr><th>Saatlik düşüş</th><th>Merkez</th></tr></thead><tbody>
<tr><td>0,7–2,0 hPa (0,02–0,06 inç)</td><td>250–150 nm</td></tr>
<tr><td>2,0–2,7 hPa (0,06–0,08 inç)</td><td>150–100 nm</td></tr>
<tr><td>2,7–4,1 hPa (0,08–0,12 inç)</td><td>100–80 nm</td></tr>
<tr><td>4,1–5,1 hPa (0,12–0,15 inç)</td><td>80–50 nm</td></tr>
</tbody></table>
<p class="note">Piddington bunu bir yasa değil, ampirik bir kural olarak tanımlamıştır; Bowditch'in güncel baskılarında böyle bir tablo yoktur. Fırtınalar birbirine benzemez. Bu simülatörde barometre tablonun öngördüğünden daha yavaş düşer; dolayısıyla tablo merkezi olduğundan daha uzakta gösterir. Tek bir kurala güvenmeyin.</p>

<h3>Tahmini tehlike alanı</h3>
<p>Denizcinin 1-2-3 kuralı, 24, 48 ve 72 saatlik tahmin mevkilerindeki 34 kt rüzgâr yarıçapına 100, 200 ve 300 nm ekler. Gemiyi bu alanın dışında tutun. Çizmek için haritada <b>Tehlike alanı</b>'nı açın.</p>
<p class="note">NHC, tahmin rota hataları çok küçüldüğü için 2016'da bu kuralın yerine 34 kt rüzgâr olasılıklarına dayanan bir tehlike grafiği getirdi. Amaç aynıdır: 34 kt rüzgâr olasılığı bulunan alanın dışında kalmak. Batı Kuzey Pasifik'te JTWC uyarı grafiğindeki tehlike alanını kullanın.</p>

<h3>Tehlikeli taraf neden tehlikeli</h3>
<ul>
<li>Dönen rüzgâr ile fırtınanın ilerleme hareketi bu tarafta toplanır; en kuvvetli rüzgâr ve en yüksek deniz buradadır.</li>
<li>Rüzgâr ve deniz gemiyi fırtınanın önüne, yoluna doğru iter.</li>
<li>Fırtınalar çoğunlukla kutba ve doğuya, yani bu tarafa doğru kıvrılır; merkez gemiye yaklaşabilir. Dönerken yavaşlar, sonra çoğu kez 20–25 kt'a hızlanırlar.</li>
</ul>

<h3>Simülatörün kullanımı</h3>
<ul>
<li>Gemiyi ya da fırtına merkezini haritada sürükleyin. Yakınlaştırmak için kaydırın ya da iki parmakla açın; haritayı kaydırmak için açık denizi sürükleyin.</li>
<li>Haritadaki kesikli camgöbeği çizgi, son gözleminize göre Buys Ballot ile merkezin kerterizidir. Soluk dilim ±1 kertedir.</li>
<li>Tuşlar: <kbd>Boşluk</kbd> başlat ya da duraklat, <kbd>O</kbd> gözlem al, <kbd>→</kbd> bir saat ilerlet.</li>
</ul>

<h3>Kaynaklar</h3>
<ul class="refs">
<li>Bowditch, <i>The American Practical Navigator</i> (NGA Pub. 9), 2019, cilt I, bölüm 39 "Tropical Cyclones". <a href="https://msi.nga.mil/Publications/APN">msi.nga.mil</a></li>
<li>UKHO, <i>The Mariner's Handbook</i> (NP100), tropikal fırtınalar bölümü.</li>
<li>Met Office, <i>Meteorology for Mariners</i>.</li>
<li>Cornish ve Ives, <i>Reeds Maritime Meteorology</i>, 3. baskı, 2006, bölüm 16–17.</li>
<li><i>Admiralty Manual of Navigation</i>, cilt 2, 1973, bölüm 19.</li>
<li>Flynn, <i>Mariner's Tropical Cyclone Guide</i>, NHC Tropical Analysis and Forecast Branch, 2023. <a href="https://www.nhc.noaa.gov/marinersguide.pdf">nhc.noaa.gov</a></li>
<li>NWS Service Change Notice 16-23: tropikal siklon tehlike grafiği, 2016. <a href="https://www.weather.gov/media/notification/pdfs/scn16-23tafb_tc_danger_graphic.pdf">weather.gov</a></li>
<li>Piddington, <i>The Sailor's Horn-Book for the Law of Storms</i>, 1848. <a href="https://archive.org/details/sailorshornbook01piddgoog">archive.org</a></li>
<li>Holland (1980), rüzgâr ve basınç profili. <a href="https://doi.org/10.1175/1520-0493(1980)108%3C1212:AAMOTW%3E2.0.CO;2"><i>Monthly Weather Review</i> 108</a></li>
<li>Atkinson ve Holliday (1977), Batı Kuzey Pasifik basınç–rüzgâr bağıntısı. <a href="https://doi.org/10.1175/1520-0493(1977)105%3C0421:TCMSLP%3E2.0.CO;2"><i>Monthly Weather Review</i> 105</a></li>
<li>Zhang ve Uhlhorn (2012), yüzey içeri akış açısı. <a href="https://doi.org/10.1175/MWR-D-11-00339.1"><i>Monthly Weather Review</i> 140</a></li>
<li>Harper, Kepert ve Ginger, WMO/TD-1555, rüzgâr ortalama sürelerinin dönüştürülmesi, 2010. <a href="https://library.wmo.int/records/item/48652">library.wmo.int</a></li>
<li>Sınıflandırmalar: <a href="https://www.hko.gov.hk/en/informtc/class.htm">Hong Kong Rasathanesi</a>, <a href="https://www.bom.gov.au/resources/learn-and-explore/tropical-cyclone-knowledge-centre/tropical-cyclone-categories">Avustralya BoM</a>.</li>
</ul>
<p class="note">Bu bir eğitim aracıdır, seyir için kullanılmaz. Denizde resmî uyarıları, NAVTEX ve SafetyNET yayınlarını izleyin.</p>`
};

const dict = { en, tr };
let lang = 'en';
function t(key, vars) {
  let s = dict[lang][key];
  if (s == null) s = en[key];
  if (s == null) return key;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s;
}
const I = {
  t, dict,
  get lang() { return lang; },
  set(l) { lang = dict[l] ? l : 'en'; return lang; },
  /* decimal separator for the current language */
  num(s) { return lang === 'tr' ? String(s).replace('.', ',') : String(s); }
};
if (typeof module !== 'undefined' && module.exports) module.exports = I;
else (root.TRS = root.TRS || {}).i18n = I;
})(typeof self !== 'undefined' ? self : this);
