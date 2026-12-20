# O FOOTBALL match films

## Play or install

Open the game over HTTP(S). Select **Watch trailer · 40s** on the welcome screen or matchday hub. **Preview walkout · 15s** in the hub plays the opening without launching a fixture. A direct link ending in `?film=ad` or `?film=intro` launches the corresponding preview. A browser may require pressing Play to enable sound.

Choose a fixture and press **PLAY** on Kick Off to use the walkout in a real match. The existing match function runs once on completion, skip, Escape or media failure. The game clock stays stopped while the film is open. Replay rewinds the current film. Restarts, drills and modes that directly create their own match state retain their original start behavior. The cinematic has fixed blue/red and white costumes, independent of the selected clubs and kits.

The repository already includes the following files in their deployment locations.

| Location | Purpose |
| --- | --- |
| index.html | Loads the stylesheet and classic script after the existing game setup |
| src/cinema.js and src/cinema.css | Native modal player, controls, captions, preview links and prepared kickoff handler |
| assets/cinema/orbit.png | Original image extracted from the supplied O FOOTBALL handoff cover |
| assets/cinema/ad.mp4 and intro.mp4 | 1280 × 720, 24 fps H.264, stereo 48 kHz AAC, fast-start metadata |
| assets/cinema/ad.vtt and intro.vtt | English commentary and audible action captions |
| cloudflare/pages.mjs | Optional mirror of GitHub Pages. Allows only these film paths and forwards single byte ranges |
| tools/cinema/ | Offline animation, music, voice and encoding sources |
| tests/cinema.py | Browser integration tests |

Serve MP4 as video/mp4 and VTT as text/vtt with byte range support. No external film API, model download, account or payment is needed for playback. Video is requested only when a film opens. Native dialog, inline playback and H.264/AAC are required for the full experience. Unsupported browsers retain the original Play button. Player volume is subject to system volume policies, especially on mobile.

## Build from the repository root

Install Python 3, Chromium on PATH, DejaVu Sans, FFmpeg and ffprobe with libx264 and AAC. The renderer imports the existing MIT-licensed Three.js module in assets/vendor/three. Install the Python build packages with the first command. Run the HTTP server in a separate terminal.

```sh
python -m pip install numpy scipy playwright
python -m http.server 8081 --bind 127.0.0.1
```

Use a clean output directory for a fresh build. Existing frames are reused to resume interrupted builds. Use a separate directory for preview mode.

```sh
frames=$(mktemp -d)
python tools/cinema/render.py "$frames" all 1280
python tools/cinema/mix.py "$frames"
sh tools/cinema/encode.sh "$frames"
python tools/cinema/verify.py
python tests/cinema.py
node --test tests/*.test.mjs
```

The stage is an original animated 3D scene with procedural geometry, joint poses, stadium, crowd, pitch, ball and moving net. It uses stylized characters and a point crowd. No match footage, club crests, celebrity likenesses or third-party music are included. The written timing sheet drives the cameras. The screen recording mentioned in the brief was unavailable for comparison.

The scores, crowd textures and effects are synthesized in mix.py. The shot leaves at 26.41 seconds, the score changes at 27.27, the call starts at 27.33 and the net flexes at 27.43. The intro whistle starts at 13.68. The two cuts have independent arrangements and captions. To change lines, update the generator, mix and VTT together.

## Optional speech regeneration

The nine WAV takes in voice/ are sufficient for the mix. They are original lines synthesized with the generic British English bm_george preset using [Kokoro ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) and [kokoro-js](https://www.npmjs.com/package/kokoro-js), both listed under Apache 2.0. No voice cloning or celebrity prompt was used. Model weights and JavaScript dependencies are excluded from the repository.

To regenerate in an empty temporary directory, copy voice/voice.mjs there and use Node 22 or newer.

```sh
npm install --ignore-scripts kokoro-js@1.2.1
mkdir -p model/onnx
for f in config.json tokenizer.json tokenizer_config.json onnx/model_quantized.onnx; do
  curl -fsSL "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/$f" -o "model/$f"
done
node voice.mjs
```

Review 0.wav through 8.wav, copy approved takes to tools/cinema/voice/ and rerun mixing and encoding. Real-device review should include low bandwidth, iOS hardware volume, commentary delivery, cinematic quality and continuity into both graphics modes.

Opening update. Normal visits show the trailer first. If the browser blocks audible autoplay, the trailer retries muted with captions and an Unmute button. Skipping or finishing reveals the original welcome and device setup for new players, or the introduction slideshow for returning players. Explicit film links still open the selected preview.
