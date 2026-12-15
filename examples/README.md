# Examples

## Three.js AIRR concept preview

The [AIRR demo](airr/) visualizes one IrisGreen and a passive optical base. Build it with Node.js and npm from the repository root:

```powershell
Set-Location examples\airr
npm ci
npm run build
```

Open `build/IG-AIRR.html` in a WebGL 2 browser. The file works offline and never connects to hardware. Drag to rotate, scroll or pinch to zoom, and switch between three simulated agent signals. Select **光路拆解** to trace a sample point from the diffuse screen via the beam splitter and retroreflector to its mirror-symmetric image position.

The floating image is a **2D plane**, not a volumetric hologram. This is a concept rendering, not an optical simulation or a verified enclosure design. The exploded layout, brightness, viewing zone and animation rate are illustrative.

## Python projection examples

Each Python example runs without hardware using `--simulate` (a simulated projector), and against a real IrisGreen without it. Run them from anywhere in the repository; `_common.py` sets up the import paths.

| Example | Shows | Hardware needs |
|---|---|---|
| [basic-projection](basic-projection/main.py) | Connect, move a dot around the field, clear | IrisGreen |
| [image-projection](image-projection/main.py) | Project a picture full-field in two conversion modes | IrisGreen |

```text
python examples/basic-projection/main.py --simulate
python examples/image-projection/main.py --simulate

python examples/basic-projection/main.py --address F4:12:FA:B6:B7:CA
```

Both Python examples turn the light off before exiting.
