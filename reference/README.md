# Reference video

- Title: Nigerian Mom vs American Mom (Growing Up)
- Link: https://drive.google.com/file/d/1P58L3IdYn6X2D-9CP17naQ6ovRB2EyhJ/view?usp=sharing
- MP4, 1920x1080, 60 fps, AV1 video, 11 min 46 s, 184 MB

```bash
bash scripts/get-reference.sh      # saves work/reference.mp4 and verifies it
```

If that fails, use the same video in two parts under 100 MB each:
[part 1](https://drive.google.com/file/d/11ejuIdwTJbYt5JczDWIJfQnT2tgvAfNW/view?usp=sharing) (0:00-5:53),
[part 2](https://drive.google.com/file/d/1PN0pSNka5YOOpXxL-CYRGksim9Mucpl8/view?usp=sharing) (5:53-11:46).
Always report timestamps of the full video: add 353.28 s to times in part 2.

**Use a recent ffmpeg.** The video is AV1; old builds hang or fail on it. To get one:

```bash
python3 -m pip install imageio-ffmpeg
FF=$(python3 -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())")
```

## How to study it

1. **Survey** the whole video in contact sheets, one frame per second (takes a few minutes):
   `$FF -i work/reference.mp4 -vf "fps=1,scale=320:-1,tile=6x5" work/sheet-%03d.png`
2. **Choose** shots: start from those named in your task, then add your own.
3. **Measure** them at the native frame rate:
   `$FF -ss 00:01:23 -t 3 -i work/reference.mp4 work/shot-%04d.png`

Save findings after each shot. Do not commit the video or its frames.

## Manager's quick survey

From one frame every 12 s plus automatic cut detection. Use it as a map, not as fact:
correct it in your report if you find otherwise.

- Characters look like layered cut-out rigs: large heads, dark outlines, textured hair.
- One set of rigs and rooms seems to be reused everywhere: the same room returns closer,
  wider, or recoloured for night. Characters return with other hair, clothes or age.
- About 326 cuts, so roughly one every 2 seconds. Many are punch-ins on the same set.
- Motion looks smooth at 60 fps, not drawn on twos.

| Time | What | Time | What |
|---|---|---|---|
| 0:02 | Hallway walk, goat | 6:19 | Test paper, magnifier graphics |
| 0:14 | Close-up: remote handed over | 6:43 | Mopping |
| 1:02 | Animated map | 7:55 | Hallway, someone passes a door |
| 1:26 | Ceiling fan insert | 8:07 | Polaroid insert |
| 1:50 | Chapter title "The sleepover" | 8:19 | Phone call, raised arm |
| 2:50 | Hallway walk | 8:43 | Car, two characters |
| 3:02 | Shop shelves | 9:07 | Market, foreground objects |
| 4:02 | Steaming bowl, title graphic | 9:19 | Night, clock |
| 4:26 | Night bedroom, hand fan | 9:31 | Chapter title "The phone call" |
| 4:38 | Chapter title "Accidents" | 9:55 | Snow |
| 5:02 | Angry mother, close-up | 10:43 | Desaturated memory look |
| 5:14 | Silhouettes behind a curtain | 10:55 | Older version of a character |
| 5:26 | Chapter title "School" | 11:31 | Photos and phone on a desk |
