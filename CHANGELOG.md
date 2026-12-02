# Changelog

## v1.2.0 – 2026-12-02
- **Meter only.** `show_eq: false` hides the faders, the EQ presets and FLAT, so the card becomes a stereo peak level meter. The display shows the track and artist, and the seven-segment readout shows the live peak level in dB. With `vu_meter: vertical` the meter moves up beside the display. If `vu_meter` is off, it is turned on as `vertical`. It can also be set in the visual editor.

## v1.1.0 – 2026-12-01
- **LED peak level meter.** `vu_meter: vertical | horizontal` adds an L/R meter in the style of an 80s cassette deck. It has rectangular LED segments from −20 to +6 dB (green, yellow, amber at +3, red at +6), a printed dB scale and peak hold. `vertical` puts it beside the faders, and `horizontal` puts it in a strip under the display. It can also be set in the visual editor.

## v1.0.0 – 2026-12-01
- First release: a late-80s graphic equalizer card with slide faders, a VFD display, an EQ curve and a spectrum analyser.
- **Colored LED analyser.** `analyzer_style: led` shows green, amber and red LED ladders with peak hold. When the music stops, they settle into the shape of the EQ curve. `vfd` shows bars in the display color with the curve on top.
- **Sonos:** bass, treble, sub and surround levels, loudness, night sound, speech enhancement and balance are found automatically on the speaker's device.
- **Sound modes** (LinkPlay/WiiM and others) become EQ presets, on a knob or as buttons. Faders without entities show an approximate curve for the selected mode.
- Your own `bands` (`number`/`input_number`), `switches`, `presets` with stored curves, `preset_entity` (select), and `band_action` for faders without entities.
- Big BALANCE or VOLUME knob, the four finishes from the Vintage Stereo Card, `compact` layout, `width: auto | wide | narrow`, and a visual editor.
