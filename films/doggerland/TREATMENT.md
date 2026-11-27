# Doggerland — Treatment

Style: **3D Map Explainer** (Lemo-Opuscar). Vertical 1080×1920, 24 fps, ~51 s. English voice-over (ElevenLabs, voice `CwhRBWXzGAHq8TQ4Fs17`), subtitles on the legend shelf, plus `subtitles_en.srt`. Script: written to vidIQ's script guidance, length checked with vidIQ (116 words, ~46 s at 150 wpm; measured TTS 42.2 s).

**Data**: real elevation and bathymetry (AWS Terrain Tiles, Terrarium encoding; SRTM / ETOPO1 / GEBCO, attribution). Satellite imagery is not used: the EOX host is not reachable from this environment, and the story's subject is sea floor that was land, which no satellite has photographed. Land and exposed sea floor are shaded from the height grid in one muted, natural palette (low ground olive, higher ground brown, no rainbow ramp); the sea keeps the style's depth shading. Vertical exaggeration stated on screen. No borders (DIRECTOR §13); place names only for seas and land masses.

## 1. Three candidate structures

1. **Before/after on one terrain (chosen).** One map of the North Sea; the sea surface is the thing that moves. Start on today's sea at the Colinda find, drop the water to reveal Doggerland, let it rise back in steps, send the Storegga tsunami across, and end on today's sea with the find points glowing on the floor.
2. **A journey along one line.** A low flight along a drowned river valley from the Thames to the Rhine. Beautiful, but the river courses would have to be drawn from reconstruction, i.e. schematic, and the hook (one object in a net) gets lost.
3. **Funnel from the globe.** Globe → North Sea → Leman Bank. The style's demo already opens from orbit; the new film opens low and close instead.

Why 1: the topic is a change of one number — sea level — over one place. The terrain stays put, the water does the acting, and the shoreline can glow exactly where the sea meets the ground in each frame.

## 2. Logline and arc

A trawler's catch in 1931 points to a whole country under the North Sea; we drain the sea to see it, then watch it drown again.

- **Setup (0–16 s):** today's sea, low and close; one amber point at the Leman and Ower Banks: COLINDA · 1931. A dashed sounding drops to the floor.
- **Turn (16–30 s):** the camera climbs; the sea falls ~60 m and Doggerland surfaces between Britain and the continent. Then it rises again, the glowing shoreline crawling inward.
- **Peak (30–39 s):** pan north to the Storegga slide off Norway; a flash, and amber tsunami rings sweep south across what is left.
- **Ending (39–51 s):** the last island (Dogger Bank) goes under; Britain is an island. Half a bar of silence. Back low over today's sea: find points light up across the floor; title DOGGERLAND held over the water.

## 3. Benchmark

- **NASA Scientific Visualization Studio sea-level and bathymetry animations** — learn: one fixed terrain, the water level as the only moving variable, a quiet numeric readout. Don't take: their colour ramps, overlays, typography.
- **Documentary aerials in low raking light** — learn: relief made readable by long shadows. Don't take: shots, grading LUTs.

## 4. Shot list

| # | t (s) | Framing | Move | Why |
|---|---|---|---|---|
| 1 | 0–8 | Low oblique over the southern North Sea, Leman Bank at centre | slow push-in; pin + ring pulse, sounding line drops | Hook: one object, one point, real place |
| 2 | 8–16 | Same, closer | slow orbit around the point | The antler point, "on dry land" — the water starts to thin |
| 3 | 16–25 | Region, pitched down | crane up and pull out; sea level falls −60 m | Reveal Doggerland at scale |
| 4 | 25–30 | Region | locked-ish drift; sea rises to −25 m | The sea creeping in, the shoreline glowing |
| 5 | 30–39 | North toward Norway, then back south | pan/track north, flash at Storegga, rings sweep south | The peak event, a line ignites along a true course |
| 6 | 39–43 | Region square-on | slow push; Dogger Bank island shrinks and goes under | "Britain was an island" |
| 7 | 43–51 | Low oblique, back at Leman Bank | descend; find points light up across the floor; title | Ending: a last quantity held over the place |

Camera moves: push, orbit, crane/pull-out, pan/track, descend (≥ 4). Signature: shot 3, the sea draining away under a rising camera.

## 5. Beat sheet

| Line | Start | End |
|---|---|---|
| L01 In 1931, a fishing boat… | 0.8 | 7.5 |
| L02 Inside was a barbed point… | 8.1 | 15.9 |
| (sea falls) | 15.9 | 19.5 |
| L03 We call it Doggerland… | 16.7 | 24.3 |
| L04 As the ice melted… | 24.9 | 29.3 |
| L05 Then, around 8,200 years ago… | 30.2 | 38.7 |
| L06 Within a few centuries… | 39.4 | 42.5 |
| (silence) | 42.5 | 43.6 |
| L07 Doggerland is still down there… | 43.6 | 47.6 |
| title hold | 47.6 | 51.5 |

## 6. Cue map

84 BPM (beat 0.714 s). Low plucked strings (harp + cello pizzicato) pulse; bowed vibraphone-like pad (glockenspiel + sustained strings) for air; frame-drum-like low thump (timpani-free: bassoon + cello) on section downbeats; glockenspiel tick for each point that lights; horn swell under the sea draining; a held low pedal under the tsunami; silence before L07; a last open chord under the title.

## 7. Sound design

| Section | Ambience | Foley | Music |
|---|---|---|---|
| 1–2 | low sea wash | data tick on the pin, sounding blip | harp pulse |
| 3–4 | thin high air as the camera climbs | whoosh on the climb, water draining hush | horn swell, pizz pulse |
| 5 | air | low tearing sweep at the slide, sub thump, rolling surge for the rings | pedal |
| 6 | sea returns | soft wash | thinning |
| 7 | sea wash | glockenspiel ticks per find point | open chord |

## 8. Type

Barlow Condensed (OFL). Sea names pale blue; land names dark ink; data amber. Readout top-left: SEA LEVEL vs TODAY, with "≈ … years ago" (approximate global mean; stated as approximate). Subtitles bottom-left legend shelf with an amber rule, kept above the Shorts UI. Sources line in a corner: "Elevation: AWS Terrain Tiles (SRTM, ETOPO1, GEBCO) · vertical ×40 · shorelines approximate".
