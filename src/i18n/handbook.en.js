/* The handbook in English. Figures are drawn from the model where a data-figure is left for them. */

export default {
  lede: `What the watch asks you to know, with the books it comes from.`,
  sections: [
    { id: 'shift', title: `Veering and backing`, html: `<p><b>Veering</b> means the direction the wind comes from is shifting <b>clockwise</b>: S → SW → W, or 180° → 225° → 270°. <b>Backing</b> means it is shifting <b>anticlockwise</b>: S → SE → E. The words mean the same in both hemispheres. What changes is which semicircle each one puts you in.</p>
<figure data-figure="shift"></figure>
<p>To judge it properly:</p>
<ul>
<li>Stop the ship (heave to). Under way, the shift you see includes the ship's own movement.</li>
<li>Use the true wind, never the apparent wind.</li>
<li>Read it every hour and look at the trend. Two or three hours is the usual minimum; a distant or slow storm needs longer. A degree or two means nothing. The working shown here counts 5° or more over the series, up to six hours, as a real shift.</li>
<li>Take care across north: 350° → 010° is a 20° veer.</li>
</ul>
<p class="note">Why it works: by Buys Ballot's law the centre lies a fixed angle off the wind. As the storm passes, the centre's bearing swings round the ship, and the wind swings with it. On the right of the track it swings clockwise, on the left anticlockwise.</p>` },
    { id: 'card', title: `The storm card`, html: `<p>Henry Piddington's <i>Sailor's Horn-Book for the Law of Storms</i> (1848), the book that gave us the word <i>cyclone</i>, was sold with two transparent horn cards in its pockets, one for each hemisphere. A storm was engraved on each. You laid the card on the chart, "so, that the wind's place be over the ship's place", and its middle showed where the centre bore. "With them," he told the plain seaman, "you have the hurricane in your hand."</p>
<p>The card here is used the same way:</p>
<ul>
<li><b>Slide it, never turn it.</b> The fleur-de-lis stays on the meridian. Every arrow is a named wind, drawn in the part of the storm where that wind blows.</li>
<li><b>Match the wind.</b> Bring the card over the ship until its arrow lies along the wind you have. That gives the bearing of the centre.</li>
<li><b>Match the barometer.</b> Each ring is a fall below normal, corrected for the time of day. Put the ship on the ring for your barometer. That gives the range.</li>
</ul>
<p>It differs from Piddington's in two ways. His winds were circles, which put the centre exactly 8 points from the wind. These blow inwards by the 12, 10 and 8 points of the modern manuals. And the rings are new. They are the barometer in an average storm of 960 hPa: 3 hPa below normal at 300 nm, 5 at 195, 10 at 95 and 20 at 45.</p>
<p class="note">Trust the bearing more than the range. In this trainer a well-laid card points within about 15° of the true centre, and its range is better than you should expect at sea: real storms differ in size far more than these do, and the outer rings would move with them.</p>` },
    { id: 'rules', title: `Quick reference`, html: `<figure data-figure="ballot"></figure>
<table class="stack rules">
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
<p class="note">The books differ on what to do as the wind shifts. Bowditch holds the course while the storm keeps its track. NP100 alters course to keep the wind at the same relative angle. Ships in this trainer do what NP100 says. NP100 also allows heaving to with the wind on the bow in the navigable semicircle when there is no room to run.</p>` },
    { id: 'act', title: `When to act`, html: `<ul>
<li>Suspect a TRS when the barometer, corrected for diurnal variation, is 3 hPa or more below normal for the season and place. At 5 hPa below there is little doubt, and the centre is probably within about 200 nm (NP100; <i>Admiralty Manual of Navigation</i>).</li>
<li>Take avoiding action once the barometer has fallen 5 hPa, or the wind has reached force 6 with a fall of 3 hPa or more (NP100).</li>
<li>Keep at least 50 nm from the centre, and preferably 200 nm or more (<i>Admiralty Manual of Navigation</i>).</li>
<li>In harbour, putting to sea in good time is usually better than riding the storm out alongside or at anchor (NP100; NHC).</li>
</ul>
<figure data-figure="avoid"></figure>` },
    { id: 'signs', title: `Signs of an approaching storm`, html: `<ul>
<li><b>Swell.</b> A long, low swell with about twice the usual period, coming from the direction of the storm. It can run 1,000 nm or more ahead of the centre (Bowditch; NHC). Beyond about 200 nm its direction is the most reliable sign of where the centre lies (<i>Admiralty Manual of Navigation</i>).</li>
<li><b>Barometer.</b> At 500–1,000 nm it may be unsteady, pumping slightly (Bowditch). Then come three phases (<i>Admiralty Manual of Navigation</i>):
<ul><li>a slow fall, with the diurnal variation still visible: centre about 500–120 nm away</li>
<li>a distinct fall that masks the diurnal variation: about 120–60 nm</li>
<li>a rapid fall: about 60–10 nm</li></ul></li>
<li><b>Clouds.</b> Cirrus ("mare's tails") 300–600 nm ahead, converging towards the storm, followed by cirrostratus, altostratus and the dark "bar" of the storm (Bowditch; NHC).</li>
<li><b>Wind.</b> Any marked change in the direction or strength of the usual trade or monsoon wind (NP100).</li>
</ul>` },
    { id: 'rate', title: `Distance from the barometer`, html: `<figure data-figure="fall"></figure>
<p>How fast the barometer falls is a rougher guide. Piddington's table (1848), repeated in the US Navy <i>Quartermaster</i> manual, assumes a ship hove to in the storm's track:</p>
<table class="short"><thead><tr><th>Fall per hour</th><th>Centre</th></tr></thead><tbody>
<tr><td>0.7–2.0 hPa (0.02–0.06 in)</td><td>250–150 nm</td></tr>
<tr><td>2.0–2.7 hPa (0.06–0.08 in)</td><td>150–100 nm</td></tr>
<tr><td>2.7–4.1 hPa (0.08–0.12 in)</td><td>100–80 nm</td></tr>
<tr><td>4.1–5.1 hPa (0.12–0.15 in)</td><td>80–50 nm</td></tr>
</tbody></table>
<p class="note">Piddington called it an empirical rule, not a law, and modern editions of Bowditch give no such table. Storms differ. In this simulator the barometer falls more slowly than the table suggests, so the table puts the centre further away than it is. Don't rely on any single rule.</p>` },
    { id: 'area', title: `Forecast danger area`, html: `<p>The mariner's 1-2-3 rule adds 100, 200 and 300 nm to the forecast 34-kt wind radius at 24, 48 and 72 h. Keep the ship outside the area this encloses. On the open chart, turn on <b>Danger area</b> to draw it.</p>
<p class="note">NHC replaced the rule in 2016 with a danger graphic based on 34-kt wind-speed probabilities, because forecast track errors are now much smaller. The aim is the same: stay out of the area of possible 34-kt winds. In the western North Pacific, use the danger area on the JTWC warning graphic.</p>` },
    { id: 'why', title: `Why the dangerous side is dangerous`, html: `<ul>
<li>The rotating wind and the storm's forward motion add up on this side, so the strongest winds and highest seas are here.</li>
<li>Wind and sea push the ship ahead of the storm, towards its path.</li>
<li>Storms usually recurve poleward and eastward, towards this side, so the centre may close on the ship. They slow while turning, then often speed up to 20–25 kt.</li>
</ul>` },
    { id: 'using', title: `Using Storm Card`, html: `<ul>
<li><b>Stand a watch.</b> The storm is hidden. Log an observation each hour, lay the card to find the centre, call the side and give the order. At the end the storm appears and your track is set beside the book's and beside a ship that stayed hove to.</li>
<li><b>Numbered watches.</b> A number always gives the same storm and the same readings. An instructor can give one number to a whole class.</li>
<li><b>Open chart.</b> The storm is in plain sight. Drag it, drag the ship, change its pressure, size and track, and watch the working change.</li>
<li>Drag outside the card to move the chart. Scroll or pinch to zoom. One minute on the side borders is one nautical mile.</li>
<li>During a watch: <kbd>Space</kbd> stands on an hour, the arrow keys move the card round the ship and nearer or farther, <kbd>M</kbd> marks the centre. After the storm is shown, <kbd>←</kbd> and <kbd>→</kbd> replay the watch.</li>
<li>On the open chart: <kbd>Space</kbd> plays or pauses, <kbd>O</kbd> takes an observation, <kbd>→</kbd> runs one hour.</li>
<li class="onefile"><b>One file.</b> <a href="storm-card.html" download>Download Storm Card as a single page</a> for a computer that is never online. It opens in any browser, from a disk or a USB stick.</li>
</ul>` },
    { id: 'sources', title: `Sources`, html: `<ul class="refs">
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
<p class="note">A training tool, not for navigation. At sea, follow official warnings, NAVTEX and SafetyNET broadcasts.</p>` }
  ]
};
