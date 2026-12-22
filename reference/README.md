# Reference video

Status: **WAITING** (the user has not supplied the video yet)

- YouTube: _to be added_
- Downloadable MP4 (public Drive link): _to be added_
- Resolution / fps / duration: _to be measured_

Do not commit the video or its frames to this repository.

To download a public Drive file: `pip install gdown && gdown <FILE_ID>`
To extract frames: `ffmpeg -i ref.mp4 -vf fps=10 frames/%05d.png` (use the native fps for fast motion).
