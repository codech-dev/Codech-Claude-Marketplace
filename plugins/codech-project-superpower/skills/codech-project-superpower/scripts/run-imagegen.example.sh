#!/usr/bin/env bash
# Parallel Codex imagegen batch (codech-project-superpower · recipes/codex-imagegen-batch.md).
# Copy to <project>/assets/gen/run.sh, edit LOOK / PORT / the gen lines, then:  bash assets/gen/run.sh
# Output: assets/gen/<id>.png + log-<id>.txt. Then: python scripts/to_webp.py assets/gen assets/img
cd "$(dirname "$0")"
MODEL="${CODEX_MODEL:-gpt-6-sol}"   # the config default model can fail on ChatGPT plans; pass one explicitly
gen() {
  local id="$1" brief="$2"
  codex exec -m "$MODEL" -s workspace-write --skip-git-repo-check "\$imagegen Use the built-in image_gen tool (built-in mode, NOT the CLI fallback, no API key) to generate exactly ONE image from the brief below. Do not ask questions. Do not create any files. Reply with done only.

$brief" > "log-$id.txt" 2>&1
  # Codex cannot copy files out of its sandbox: take the newest PNG from this run's session folder.
  local sid f
  sid=$(grep -m1 -oE "session id: [0-9a-f-]+" "log-$id.txt" | cut -d' ' -f3)
  f=$(ls -t "$HOME/.codex/generated_images/$sid"/*.png 2>/dev/null | head -1)
  [ -n "$f" ] && cp "$f" "$id.png" && echo "done $id" || echo "FAILED $id (see log-$id.txt)"
}

# One visual language for the whole set. Every brief ends with it.
LOOK="Cinematic realistic photograph, shot on ARRI Alexa with anamorphic lens, deep charcoal and graphite tones with warm tungsten practical lights and a cool rim light, subtle film grain, shallow depth of field, premium documentary look. No text, no logos, no watermark."
# Portrait line: identical backdrop + lighting + framing in every portrait = one shoot.
PORT="Editorial studio portrait. Portrait 4:5, head and shoulders, seated, looking slightly off-camera with a calm confident expression, seamless deep charcoal background, one soft key light from camera left and a subtle warm rim light from behind right, 85mm lens at f/2, natural skin texture, realistic photograph, subject centred with eyes at the upper third. No text, no logos, no watermark."

# Wave 1: scenes (16:9). Stills are faceless or back-turned so they never contradict the portraits.
gen hero "Wide 16:9 image. <scene for the hero>, lots of dark negative space on the left third of the frame for headline text. $LOOK" &
gen ep1  "Wide 16:9 image. <topic B-roll, people seen from behind or far away>. $LOOK" &
wait
# Wave 2: portraits (4:5). Localise ethnicity, age, wardrobe to the client's market.
gen sp-host "$PORT Subject: <e.g. a Hong Kong Chinese man in his late 50s, short grey hair, rimless glasses, charcoal suit>." &
wait
echo ALL DONE
