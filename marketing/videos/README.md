# Okio social videos

`video.html` draws the video frame by frame (`render(t)`, t in seconds); `shoot.py` films it.

```bash
cd marketing/videos
pip install playwright && playwright install chromium
python3 shoot.py            # writes frames/ (25 s at 30 fps)
ffmpeg -framerate 30 -i frames/%05d.jpg -vf format=yuv420p -c:v libx264 -crf 20 -movflags +faststart out.mp4
```

Okio is drawn from his original poses (parts/): body, closed eyes and mouths, so he blinks and talks
without moving his body. No music: add a trending sound in TikTok/Instagram.
