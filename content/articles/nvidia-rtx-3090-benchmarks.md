**Switching operating system and driver moved our Blender score about four times as much as repeating the run.** A second-hand NVIDIA GeForce RTX 3090 scored 5,841.09 on Windows 11 and 5,967.00 on Ubuntu 26.04.1 in Blender 5.3.0. Repeated runs varied by at most 23 samples per minute on Windows and 32 on Ubuntu. Switching system and driver moved the median by 126. A gap of a few per cent between two cards of the same model can come from the system and driver before it says anything about the hardware.

We tested one 24 GiB card on 17 December 2026 in an open frame with a Ryzen 7 9800X3D. Windows used NVIDIA driver 610.88 and Ubuntu used 595.112.07. Both reported a 350 W power limit, which `nvidia-smi -q -d POWER` shows. A card with a lower limit could score lower for a reason unrelated to its condition. A score from another renderer, or with the processor selected alongside the card, answers a different question.

## What counts as a comparable Blender score?

Blender adds the estimated samples per minute for Monster, Junkshop and Classroom to give one score. We ran the set three times per system and report the middle total. Our Windows scores ranged from 5,825.51 to 5,848.86 samples per minute. Ubuntu ranged from 5,943.65 to 5,975.97. These ranges show how much one card varied within a session. They’re too narrow to use as pass marks for another card.

![Six Blender 5.3 OptiX results for one NVIDIA GeForce RTX 3090. Each Ubuntu score exceeds all three Windows scores.](/articles/local-ai/scores.png)

A low total is easier to read through [the three scene rates](/articles/nvidia-blender-windows-vs-linux#what-each-scene-contributes). A shortfall confined to one scene gives a smaller test to repeat. The [measurement archive](/articles/local-ai/reader-data.zip) includes our six runs, GPU logs and dated Blender Open Data results.

<details><summary>How often did the power limit show up in the logs?</summary>

In each run’s `gpu.csv`, count the rows where `sw_power_cap` reads `Active`. Windows recorded 88, 88 and 89 out of 113 readings per run. Ubuntu recorded 90 of 108, 91 of 106 and 91 of 105.

The flag means the driver reduced clocks to stay within the power budget. It appeared on both systems. Counting those readings tells us neither how long the card drew 350 W nor what caused the score difference.

</details>

## What the rendering score leaves unchecked

Blender used a fraction of the available video memory. Our [memory test](/articles/nvidia-vram-test) checked 21.75 GiB per iteration on Windows and 22.5 GiB on Ubuntu. Both reached 96°C at the memory junction and reported zero errors in eight minutes. Neither thermal slowdown flag was active in any of the 320 readings. The peak describes this test in an open frame. It gives us no safe temperature limit for another card.

## Local AI timings

With Z-Image-Turbo, the median wait from launching ComfyUI to confirmation of the first saved PNG was 12.06 seconds on Ubuntu and 14.51 on Windows. With the model loaded, the median of 30 further 1024 × 1024 images was 7.55 seconds on Ubuntu and 7.50 on Windows. Compare the 33 image timings on [Ubuntu](/articles/local-ai/ubuntu-image-times.csv) and [Windows](/articles/local-ai/windows-image-times.csv), or different sizes and batches on [Ubuntu](/articles/local-ai/ubuntu-image-sizes.csv) and [Windows](/articles/local-ai/windows-image-sizes.csv).

<details><summary>Which settings gave those image times?</summary>

We used ComfyUI 0.49.0 with Z-Image-Turbo in BF16, one 1024 × 1024 image at a time. The sampler was `res_multistep` with eight steps, the `simple` scheduler, shift 3, guidance 1 and denoise 1.

Each of three launches started at seed 0. For the next ten requests we left the prompt alone and changed only the seed, from 1 to 10. The warm median covers those 30 requests, timed from submission to confirmation of the saved PNG. Rewriting the prompt would give the text encoder more work.

</details>

For Qwen2.5-Coder-7B-Instruct, the median wait for the first token rose from 0.14 to 2.84 seconds on Ubuntu and from 0.14 to 3.02 on Windows as we added source code. At the longest prompt, Ubuntu then generated 40.8 tokens per second and Windows 23.6. The coding results for [Ubuntu](/articles/local-ai/ubuntu-coding.csv) and [Windows](/articles/local-ai/windows-coding.csv) make more sense alongside [the nine responses that failed our format check](/articles/nvidia-local-ai-windows-vs-linux#a-coding-assistant-has-two-speeds).

We haven’t recorded game frame times on this card.

[Windows or Linux for your NVIDIA GPU?](/articles/local-ai)
