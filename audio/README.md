# Audio files

## Page 2 (dedicated song + lyrics)

1. Add your song as **`page2.mp3`** in this folder.
2. Edit **`page2.lrc`** with synced lyrics (`[mm:ss.xx]Your line`).

## Random background music (other pages)

1. Drop MP3 files into **`audio/random/`** (e.g. `song1.mp3`, `song2.mp3`).
2. List them in **`audio/manifest.json`** under `"random": [...]`.

Example `manifest.json`:

```json
{
  "page2": {
    "src": "audio/page2.mp3",
    "lyrics": "audio/page2.lrc"
  },
  "random": [
    "audio/random/our-song.mp3",
    "audio/random/another-one.mp3"
  ]
}
```

A random track from `random` plays when you land on pages 1, 3–10 (not page 2).

If a file is missing, the site still works — music simply stays silent until you add files.
