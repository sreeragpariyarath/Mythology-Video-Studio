# PC setup

As of 2026-12-01. Versions change; check before relying on them.

## Hardware

Windows 11, AMD Ryzen 7 5700G, 16 GB RAM, NVIDIA RTX 3060 12 GB. Project and models are on drive E.

## Needed to make videos

| Software | Version here | Use |
|---|---|---|
| Python | 3.12.10 | Tools (standard library only) |
| Node.js and npm | 26.13.1, 11.20.0 | Remotion renderer |
| ffmpeg (full) | 9.1 | Audio and checks |
| Git | 2.56.1 | Version control |
| GitHub CLI | 2.106.0 | Pull requests |
| Renderer packages | Remotion 4.0.545 | Installed with `npm ci` |
| Caption font | Nirmala UI | Comes with Windows |

On a new PC (ask before downloading):

```powershell
git clone https://github.com/sreeragpariyarath/Mythology-Video-Studio.git
```

Install Python, Node.js, ffmpeg and GitHub CLI, then, inside the `renderer` folder:

```powershell
npm ci
```

The first render downloads Remotion's headless browser (131 MB here). If a command is "not found", open a new terminal so it picks up the new PATH.

## Local AI (optional)

Outside the repository, in `E:\AI-Models`. Not needed to render a video. Downloads were checked by SHA256 when installed.

| Folder | Content |
|---|---|
| `faster-whisper-large-v3` | Speech recognition model |
| `whisper-env` | Python environment: faster-whisper 1.2.1, ctranslate2 4.9.1, nvidia-cublas-cu12 12.9.2.10, nvidia-cudnn-cu12 9.28.1.4, av 18.1.1 (19.x failed) |
| `comfyui` | ComfyUI portable 0.46.0. Start `run_nvidia_gpu.bat`, open http://127.0.0.1:8188 |
| `downloads` | Installer archive |

Wan 2.2 5B files are inside ComfyUI's `models` folders: `wan2.2_ti2v_5B_fp16.safetensors` (diffusion_models), `umt5_xxl_fp8_e4m3fn_scaled.safetensors` (text_encoders), `wan2.2_vae.safetensors` (vae).

Indic-Speak (Hindi voice) was considered but not downloaded: it needs the user to accept its terms and sign in.

Close ComfyUI before heavy work in other programs; it holds graphics memory.

## Video generation tests

Run before episode 002, image to video with Wan 2.2 5B; checked from still frames only.

| Test | Time | Result |
|---|---|---|
| 2 s, 480×832, 49 frames | 151 s | Good; eyes slightly narrower and darker |
| 10 s, 640×512, two parts of 121 frames | 280 s and 270 s | Part 1 consistent; part 2 unusable. The owner saw vibrating bodies and still hair |

Settings: CLIP type `wan`, ModelSamplingSD3 shift 8, KSampler 20 steps, cfg 5, `uni_pc`, `simple`, Wan22ImageToVideoLatent, 24 fps. The test scripts were temporary and are not in the project.

A larger Wan 2.2 14B option (about 20 GB) was researched and not downloaded.
