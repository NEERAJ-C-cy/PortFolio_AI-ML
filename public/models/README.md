# 3D Agent drop-in slot

Place a rigged, animated GLB at:

```
public/models/agent.glb
```

The site detects the file **at build time** (see `vite.config.js`) and swaps the
procedural holographic AI Core for your character. When the file is absent the
hologram is used — nothing else to configure.

## Recommended workflow (Mixamo)

1. Upload a character to [mixamo.com](https://www.mixamo.com) (or pick one of theirs).
2. Download **with skin** the animations you want and name the clips:
   - `Idle`  (e.g. "Idle Standing" )
   - `Wave`  (e.g. "Waving" )
   - `Talk`  (e.g. "Talking" / "Sweeping Arm" )
   Clip names are matched case-insensitively by the patterns in
   `src/data/portfolioData.js → agent.clips`. You can change them there.
3. Export a single `.glb` containing the character + the three clips
   (Blender: import FBX → File → Export → glTF 2.0, tick "Animation").
   Keep it under ~5 MB and use Draco compression if you can.
4. Drop it at `public/models/agent.glb`, restart `npm run dev` and refresh.

## Notes

- The character is auto-scaled to ~1.9 units tall with its feet on the ground,
  so any rig works.
- Faces +Z (towards the camera). If your model looks away, rotate the armature
  in Blender before exporting.
- If the file fails to load, the console shows a single warning and the
  hologram fallback is restored automatically.
