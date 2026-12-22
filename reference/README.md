# Reference video

- Title: Nigerian Mom vs American Mom (Growing Up)
- Link: https://drive.google.com/file/d/1P58L3IdYn6X2D-9CP17naQ6ovRB2EyhJ/view?usp=sharing
- MP4, 1920x1080, 11 min 46 s, 184 MB. Measure the fps yourself.

```bash
bash scripts/get-reference.sh      # saves work/reference.mp4 and verifies it
```

No `ffmpeg`? `python3 -m pip install imageio-ffmpeg`, then
`python3 -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"` prints its path.

## How to study it

1. **Survey** the whole video, for example one frame per second in contact sheets:
   `ffmpeg -i work/reference.mp4 -vf "fps=1,scale=320:-1,tile=6x5" work/sheet-%03d.png`
2. **Choose** the shots that show your topic best.
3. **Measure** those at the native frame rate:
   `ffmpeg -ss 00:01:23 -t 3 -i work/reference.mp4 work/shot-%04d.png`

Save findings after each shot. Do not commit the video or its frames.
