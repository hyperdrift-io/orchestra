# NVIDIA on Windows and Linux

[Series](https://hyperdrift.io/articles/local-ai) · Measurements taken on 17 December 2026. The four guides answer different decisions. The [RTX 3090 record](https://hyperdrift.io/articles/nvidia-rtx-3090-benchmarks) lets a reader compare their own card with ours.

| Guide | Evidence | Limit |
| --- | --- | --- |
| [Blender](https://hyperdrift.io/articles/nvidia-blender-windows-vs-linux) | Three complete OptiX runs on each OS. Ubuntu scored 2.16% higher. | One card and different drivers. No causal OS estimate. |
| [Memory](https://hyperdrift.io/articles/nvidia-vram-test) | Two eight-minute tests reached 96°C with zero errors. | The allocations differed. This check cannot establish the remaining life of a used card. |
| Gaming (`nvidia-windows-vs-linux-gaming`, unpublished) | A repeatable frame-time test and ComputerBase’s published RTX 5070 Ti comparison. | No local game measurements. Held undated until Windows and Ubuntu frame times are measured on the same card. |
| [Local AI](https://hyperdrift.io/articles/nvidia-local-ai-windows-vs-linux) | Image generation, resolution, batching and coding latency on Ubuntu 26.04 and Windows 11. | Drivers differed: Windows 610.88, Ubuntu 595.112.07. |

Retain all five records together. The four dated guides and the hub went live on 17 December 2026 ([release record](../../RELEASES.md)). Date the gaming guide only once its frame times exist, then give it its own indexing receipt. Each article’s source and date are in the publication commit. The [answer coverage record](../AEO-REVIEW.md) identifies the questions.

## Reproduce the figures

From the site checkout, run `uv run --with matplotlib python docs/editorial/local-ai/figures.py /tmp/nvidia-charts`. The seven PNGs use [the public measurements](../../../public/articles/local-ai/reader-data.zip), the image timings CSV and the comparison cited in the gaming article. The benchmark record uses [an editable plot](../artwork/nvidia-scores.svg) of the six Blender totals, exported through Sharp at 1200 × 630.

The Blender hero is a separate 240-sample OptiX render of The Junk Shop by Alex Treviño, concept by Anaïs Maamar (CC BY-SA). The published render retains that licence. Monster Under the Bed by Metin Seven, concept by Blake Stevenson (CC BY), and Classroom by Christophe Seux (CC0) used 256 samples. Source links and credits accompany the stills. The image generation article shows seed 0 of launch 1. The downloadable ComfyUI workflow contains the prompt. The game artwork illustrates a sequence of frames. The benchmark and memory heroes and the series card are generated illustrations; [hero-art.json](hero-art.json) keeps their prompts and the rejected candidates.
