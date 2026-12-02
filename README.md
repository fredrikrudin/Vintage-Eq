# Vintage EQ Card

A Home Assistant Lovelace card styled like a late-80s **stereo graphic equalizer**. It has slide faders, a glowing VFD display with an EQ curve, and a spectrum analyser that can show colored LEDs. It is the companion to the [Vintage Stereo Card](https://github.com/fredrikrudin/Vintage-Stereo) and uses the same finishes, display and knobs, but it only does EQ.

![10-band EQ with colored LED analyser](images/led.png)

## Gallery

### Analyser style (`analyzer_style`)

| `led` – green, amber and red LED ladders with peak hold | `vfd` – display color with the EQ curve on top |
|---|---|
| ![LED](images/led.png) | ![VFD](images/vfd.png) |

### LED peak level meter (`vu_meter`)

| `vertical` – L and R columns beside the faders | `horizontal` – L and R rows under the display, like a cassette deck |
|---|---|
| ![Vertical VU](images/led.png) | ![Horizontal VU](images/sonos.png) |

### Meter only (`show_eq: false`)

| Vertical meter beside the display (`theme: onkyo`) | `vu_meter: horizontal`, `layout: compact`, `theme: champagne` |
|---|---|
| ![Meter only, vertical](images/meter-vertical.png) | ![Meter only, horizontal](images/meter-horizontal.png) |

### Speakers

| Sonos – bass, treble, loudness, night sound, speech and balance are found automatically | LinkPlay / WiiM – the sound modes become EQ presets, and the faders show each mode's curve |
|---|---|
| ![Sonos](images/sonos.png) | ![LinkPlay](images/linkplay.png) |

### Finishes and layouts

| `theme: champagne` | `layout: compact` (with `theme: silver`) | Narrow column |
|---|---|---|
| ![Champagne](images/champagne.png) | ![Compact](images/compact.png) | <img src="images/narrow.png" width="230"> |

## Features

- **Slide faders.** One fader per band, with a dB scale, a center line and a knurled cap. Drag the cap, click the track to jump, use the mouse wheel or the arrow keys, and double-click (or press Home) to reset to 0. The LED under a fader shows which band the display is showing.
- **VFD display.** A seven-segment readout shows the selected band's value. The dot-matrix lines show the band, the preset and the speaker, and indicators (EQ, FLAT, PRESET, LOUDNESS, NIGHT, SPEECH, PLAY, MUTING) light up when they are active.
- **Spectrum analyser.** Choose between two styles:
  - `led`: colored LED ladders, with green at the bottom, amber in the middle and red at the top, plus peak hold. When the music stops, the LEDs settle into the shape of your EQ curve.
  - `vfd`: bars in the display color, with the EQ curve drawn on top in a smooth line.

  The analyser is decorative. It moves while the speaker is playing and follows the shape of your EQ settings.
- **LED peak level meter.** `vu_meter: vertical` or `horizontal` adds an L/R meter like on an 80s cassette deck. It has rectangular LED segments from −20 to +6 dB (green below 0, then yellow, amber at +3 and red at +6), a printed dB scale and peak hold. Like the analyser, it is decorative and moves while the speaker is playing.
- **Meter only.** `show_eq: false` removes the faders, the EQ presets and FLAT, so only the peak level meter is left. The display shows the track and artist, and the seven-segment readout shows the peak level in dB. The vertical meter moves up beside the display. The analyser, the sound buttons (loudness, night …) and the big knob stay unless you turn them off.
- **Automatic Sonos support.** Point `entity` at a Sonos speaker, and the card finds the sound settings on the same device: **Bass** and **Treble** (plus **Sub** and **Surround** levels on home-theatre setups) as faders, **Loudness**, **Night sound** and **Speech enhancement** as buttons, and **Balance** on the big knob.
- **Sound modes / EQ presets.** If the speaker has sound modes (LinkPlay/WiiM, many receivers), they become the EQ presets. Up to 7 presets go on a rotary knob, and more than that become buttons. When the speaker has no fader entities of its own, the 10 faders move to an approximate curve for the selected mode (Rock, Jazz, Classical, Vocal, Bass booster …).
- **Your own presets.** With `presets` in YAML, the card stores EQ curves and sets every fader when you pick one. The FLAT button sets every band to 0.
- **Any number entity.** Faders can control any `number` or `input_number` entity, for example a DSP in ESPHome or a miniDSP.
- **Faders with no entity.** You can call a script or `rest_command` with `band_action`. Without an action the faders only change the display, and their values are saved in the browser.
- **Big knob.** BALANCE (with a center detent) or VOLUME.
- **Four finishes:** `technics` (black, blue display), `onkyo` (black and gold, amber display), `silver` (green display) and `champagne`.
- **Layouts.** `standard` and `compact` (about half the height), and `width: auto | wide | narrow` work as in the Vintage Stereo Card.
- **Visual editor and no dependencies.** It is a single JavaScript file.

## Installation

### HACS (custom repository)
1. In HACS, open the menu (⋮), choose **Custom repositories** and add `https://github.com/fredrikrudin/Vintage-Eq` with the type **Dashboard**.
2. Install **Vintage EQ Card**, then reload the browser.

### Manual
1. Copy `vintage-eq-card.js` to `/config/www/`.
2. Go to **Settings → Dashboards → ⋮ → Resources** and add `/local/vintage-eq-card.js` with the type **JavaScript module**.

## Configuration

### Sonos speaker (everything automatic)

```yaml
type: custom:vintage-eq-card
entity: media_player.vardagsrum
analyzer_style: led
vu_meter: horizontal
```

### LinkPlay / WiiM (sound modes as presets)

```yaml
type: custom:vintage-eq-card
entity: media_player.wiim_pro
theme: onkyo
```

### Your own entities

```yaml
type: custom:vintage-eq-card
entity: media_player.livingroom          # optional: power, play state, volume
bands:
  - entity: number.dsp_eq_60hz
    label: "60"
  - entity: number.dsp_eq_250hz
    label: "250"
  - entity: number.dsp_eq_1khz
    label: 1K
  - entity: number.dsp_eq_4khz
    label: 4K
  - entity: number.dsp_eq_16khz
    label: 16K
switches:
  - entity: switch.dsp_loudness
    label: Loudness
balance_entity: number.dsp_balance
presets:
  - name: Rock
    values: [4, 1, -1, 2, 4]
  - name: Vocal
    values: [-2, 0, 4, 2, -1]
```

### Meter only (no equalizer)

```yaml
type: custom:vintage-eq-card
entity: media_player.vardagsrum
show_eq: false
vu_meter: vertical                        # or horizontal
show_spectrum: false                      # optional: hide the analyser too
```

### Faders without entities, calling a script

```yaml
type: custom:vintage-eq-card
bands: 10                                 # 5, 7, 10 or 12 standard frequencies
analyzer_style: led
band_action:
  action: script.set_eq_band
  data:
    band: "{label}"                       # {label}, {index}, {id} and {value} are filled in
    gain: "{value}"
```

### Options

| Option | Default | Description |
|---|---|---|
| `entity` | – | A `media_player`. It is optional. It is used to find Sonos sound settings, sound modes, power, play state (for the analyser) and volume. |
| `bands` | auto | A list of faders: `entity` (`number`/`input_number`), `label`, and optional `min`, `max`, `step`, `unit` and `action`. You can also give just an entity id or a label as a string, or a number (`5`, `7`, `10`, `12`) for standard frequency faders without entities. |
| `band_entities` | – | Shorthand: a list of `number` entities, one fader each (used by the visual editor). |
| `switches` / `switch_entities` | auto | `switch` / `input_boolean` entities shown as buttons with LEDs, such as loudness and night mode. |
| `balance_entity` | auto | The `number` entity for the BALANCE knob. |
| `knob` | `auto` | `balance`, `volume` or `none`. `auto` uses balance if there is one, otherwise volume. |
| `presets` | – | Stored EQ curves: `name`, plus `values` as a list (one per band) or a map keyed by band label. |
| `preset_entity` | – | A `select` / `input_select` whose options are EQ presets. |
| `sound_mode` | `true` | Set to `false` to stop using the speaker's sound modes as presets. |
| `follow_sound_mode` | `true` | When the faders have no entities, they show the curve of the selected sound mode. |
| `preset_style` | `auto` | `knob`, `buttons`, or `auto` (a knob for up to 7 presets). |
| `preset_title` | `EQ preset` | The title under the preset knob. |
| `band_action` | – | An action for faders with no entity: `action: domain.service` plus `data`. `{value}`, `{index}`, `{label}` and `{id}` are filled in. |
| `analyzer_style` | `vfd` | `led` (colored LEDs) or `vfd` (display color with the EQ curve). |
| `vu_meter` | `off` | `vertical` (beside the faders), `horizontal` (under the display) or `off`. `true` means `vertical`. |
| `show_eq` | `true` | Set to `false` to show only the peak level meter: no faders, EQ presets or FLAT. If `vu_meter` is off, it becomes `vertical`. |
| `show_spectrum` | `true` | Shows the analyser bars. |
| `show_curve` | `true` | Shows the EQ curve (in `vfd` style). |
| `theme` | `technics` | `technics`, `onkyo`, `silver` or `champagne`. |
| `layout` | `standard` | `standard` or `compact`. |
| `width` | `auto` | `auto` follows the card width. `wide` always shows the full-width design, scaled to fit. `narrow` always shows the stacked design. |
| `brand` / `model` | `Vintage` / `VE-707` | The header text. |
| `debug` | `false` | Logs every service call in the browser console. |

### Notes

- The faders send their value while you drag, at most four times per second, and once more when you let go.
- A rejected command is shown on the display (`ERR SET_VALUE` plus the reason).
- The sound-mode curves for LinkPlay/WiiM are an approximation for the display. The speaker applies its own curve.
- Fader values for faders without entities are stored in the browser (localStorage), so each browser keeps its own.

## Demo

Open `demo/index.html` in a browser. It runs the card against a simulated Home Assistant with a Sonos room, a WiiM and a 10-band EQ.

## License

[CC BY-NC 4.0](LICENSE) © 2026 Fredrik Rudin
