# Media convention

Drop real thumbnails and clips here, then fill in the paths in `js/content.js`. Anything left `null` renders a labelled placeholder with a visible `[TODO]`.

```
media/<slug>/
  cover.webp   work-list thumbnail and fallback poster
  cover.mp4    optional loop for the cover
  01.webp      image slot 1 (the first three also form the strip near the top)
  01.mp4       optional clip for slot 1, with 01.webp as its poster
  02.webp ...
```

Slugs: `pickem`, `belloa-design-system`, `free-to-play`, `road-ready`.

## Posters (every image and every clip needs one)

- WebP, 1600 px wide, one fixed aspect ratio: **16:10** (1600 x 1000). The ratio is the token `--media-ratio` in `css/tokens.css`; change it there and nowhere else.
- Target 200 KB or less.

```bash
# from a PNG or JPG, cropped to 16:10 and resized
ffmpeg -i in.png -vf "scale=1600:1000:force_original_aspect_ratio=increase,crop=1600:1000" -frames:v 1 /tmp/crop.png
cwebp -q 80 -m 6 -resize 1600 0 /tmp/crop.png -o media/<slug>/01.webp
# check the size; lower -q until it is 200 KB or less
ls -l media/<slug>/01.webp
```

## Clips

- MP4, H.264, no audio, 8 s or less, 1.5 MB or less, 1280 px wide (1280 x 800 at 16:10), always with a poster.
- Clips play only while on screen and never under reduced motion (the poster shows instead).

```bash
ffmpeg -i in.mov -t 8 -an -vf "scale=1280:800:force_original_aspect_ratio=increase,crop=1280:800,fps=30" \
  -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 28 -preset slow -movflags +faststart media/<slug>/01.mp4
# if it is over 1.5 MB, raise -crf (30, 32) or shorten the clip
ffmpeg -i media/<slug>/01.mp4 -frames:v 1 -vf "select=eq(n\,0)" /tmp/first.png   # then cwebp as above for the poster
```

## In content.js

```js
cover: { poster: 'media/road-ready/cover.webp', clip: 'media/road-ready/cover.mp4', alt: '...' },
images: [{ src: 'media/road-ready/01.webp', clip: null, alt: '...', caption: '...' }],
```

`alt` describes what is shown. Leave it `null` until written; the page flags it with `[TODO]`.

Heavy media never goes into git at full size. Commit only files that meet the limits above.
