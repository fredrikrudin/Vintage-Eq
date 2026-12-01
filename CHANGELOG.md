# Changelog

## v1.0.0 – 2026-12-01
- First release: a late-80s graphic equalizer card with slide faders, a VFD display, an EQ curve and a spectrum analyser.
- **Colored LED analyser.** `analyzer_style: led` shows green, amber and red LED ladders with peak hold. When the music stops, they settle into the shape of the EQ curve. `vfd` shows bars in the display color with the curve on top.
- **Sonos:** bass, treble, sub and surround levels, loudness, night sound, speech enhancement and balance are found automatically on the speaker's device.
- **Sound modes** (LinkPlay/WiiM and others) become EQ presets, on a knob or as buttons. Faders without entities show an approximate curve for the selected mode.
- Your own `bands` (`number`/`input_number`), `switches`, `presets` with stored curves, `preset_entity` (select), and `band_action` for faders without entities.
- Big BALANCE or VOLUME knob, the four finishes from the Vintage Stereo Card, `compact` layout, `width: auto | wide | narrow`, and a visual editor.
