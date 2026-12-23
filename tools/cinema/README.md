# O FOOTBALL match films

## Play or install

Choose an account or play locally. Entering the stadium plays the 40-second walkout and opening attack once before the slideshow. The original ceremonial music runs from 1 to 4 seconds. The teams wear fixed blue/red and white kits. Use `?film=intro` for a direct preview. The ad is available separately at `assets/cinema/ad.mp4`. Old ad query links now open the account screen.

Run `python tools/cinema/calls.py` to rebuild the same-origin commentary bank from the first nine recorded takes. Game settings control voice and match effects separately. Browser audio starts after interaction.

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

The scores, crowd textures and effects are synthesized in mix.py. The bicycle kick connects at 26.41 seconds. The call starts at 26.47, the score changes at 27.27 and the net flexes at 27.43. The scorer slides at the corner, folds his arms and shushes. Gold and blue fireworks precede the typed end card. The final address is `ofootball.pages.dev`. The intro whistle starts at 13.68. The two cuts have independent arrangements and captions. To change lines, update the generator, mix and VTT together.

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

Review 0.wav through 12.wav, copy approved takes to tools/cinema/voice/ and rerun mixing and encoding. Real-device review should include low bandwidth, iOS hardware volume, commentary delivery, cinematic quality and continuity into both graphics modes.

For a bitstream copy of the opening 360 video frames, use the original
15-second intro from commit 2e36fec or the current intro as the first input.
With the server running and an empty frame directory, run

    python tools/cinema/render.py "$frames" extension 1280
    python tools/cinema/mix.py "$frames"
    sh tools/cinema/extend.sh assets/cinema/intro.mp4 "$frames" "$frames/long.mp4"

The new movement starts on the kickoff, with the wide pass at 20 seconds,
cutback at 29, strike at 32.6 and goal at 33.7. The audio is re-encoded.
## Under the Floodlights

The extended edit is `assets/cinema/floodlights.mp4`. The instrumental MP3 and English commentary captions have the same base name. The original 40-second film and the 40-second intro remain separate. The extended file is served from GitHub Pages. It does not run at game launch.

Run `sh tools/cinema/extended.sh /tmp/extended` from the repository root after starting the local server on port 8081. Use an empty folder on the first run. `long.py` accepts inclusive start and exclusive end frame indices for resuming a range. The renderer uses 1920 × 1080 and 24 frames per second. A completed cut has 2,880 frames and two 120-second streams. Remove stale frames before rendering changed scenes.

The edit uses a ground-level title shot followed by an aerial view of the stadium, then the lineup, walkout and whistle. The wet-pitch sequence at 20 seconds adds stepovers, an elastico, a roulette, a nutmeg and a rainbow flick into a volley. The keeper tips it away. At 50 seconds a defender reaches a step-over and knocks the ball loose. A sole roll, a change of direction, two accelerating runs and a clearance take us back to halfway at 80 seconds. The overhead goal is replayed at 104 seconds. The trophy lift starts at 109 seconds and the closing sequence at 114.

The original score uses 64 bars at 128 BPM. `score.py` synthesizes the music without external samples. `master.py` mixes the separate score with crowd sounds, Foley and 40 commentary clips. It also writes the WebVTT file. The archived voice takes in `voice/studio` and `voice/duel` are sufficient for a rebuild. For new takes, follow the Kokoro setup above, copy `voice/long.mjs` into the temporary Node directory and run `node long.mjs /absolute/path/to/tools/cinema/calls90.json`. The generator reuses existing files in the temporary studio folder. To regenerate the ten additional calls, use duel.json in a separate empty output folder and copy the takes into voice/duel. Review any changes before copying them into the repository.
