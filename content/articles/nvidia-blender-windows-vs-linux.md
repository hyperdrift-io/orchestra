**In one session on each system, with each OS on its own NVIDIA driver branch, our second-hand NVIDIA GeForce RTX 3090 scored 2.16% higher in Blender 5.3.0 on Ubuntu than on Windows 11.** In every scene the lowest Ubuntu score beat the highest Windows score. The gap is real for our two installations and small next to what a change of renderer can do.

We built this PC for local AI and installed Windows first, expecting games to run faster there. Then we booted the same card into each system and measured.

The surprise was the clock. Under load, Ubuntu ran the GPU 15 MHz slower at the median and still finished more samples.

## Six runs on the same RTX 3090

**Windows 11** scored 5,841.09, 5,848.86 and 5,825.51 samples per minute. The median was **5,841.09** and the spread from lowest to highest was 23.35.

**Ubuntu 26.04.1** scored 5,967.00, 5,943.65 and 5,975.97. The median was **5,967.00** and the spread was 32.32.

The gap between medians was about 126 samples per minute. That exceeds the variation we saw within either set of three. **The driver changed with the operating system**, so the result ranks our two installations. Crediting Linux alone would take the same driver branch on both.

## Where DirectX drops out of the comparison

Blender’s Cycles renderer traces paths of light through a scene. On our card we chose OptiX, NVIDIA’s ray tracing interface, on both Windows 11 and Ubuntu 26.04.1. You can check what actually ran in each result file. Under `device_info.compute_devices` there’s one device, the RTX 3090, and its type is `OPTIX`. That check matters on this PC. The launcher also offered the Ryzen processor and its integrated Radeon graphics. [Blender GPU rendering](https://docs.blender.org/manual/en/latest/render/cycles/gpu_rendering.html)

A game running through Proton on Linux may translate Direct3D commands into Vulkan. There’s no such translation in our timed rendering path.

## What each scene contributes

Blender gives each scene roughly 30 seconds after a warm-up. Faster rendering buys more samples in that time. Blender estimates a rate per minute for each scene, then adds the three rates. Take the median of three complete runs for each platform. If you add the three scene medians instead, you can end up with a score from a run that never happened. [Blender Open Data scoring](https://opendata.blender.org/about/#benchmark-score)

We checked that the scene files had identical hashes on both systems. Here are the median rates in samples per minute, with Windows first in each pair.

**Monster** came in at 2,226.92 and 2,260.53. **Junkshop** showed the widest gap at 1,974.86 and 2,030.38. **Classroom** scored 1,637.01 and 1,676.09.

<details><summary>How 1,115 samples became a score of 2,226.92</summary>

Open `windows/run-1/benchmark.json` in the download. Monster finished 1,115 samples in 30.041504 seconds. Multiply by 60 and divide by the elapsed sampling time to get 2,226.92 samples per minute. Using the nearby `total_render_time` of 30.7871 seconds would give 2,172.99. That changes the rate by 53.93 samples per minute, more than the 33.61 gap between the two Monster medians.

For each scene check `stats.number_of_samples` against `stats.time_for_samples`. Keep the unrounded `stats.samples_per_minute` for the addition. Once you’ve checked a run by hand, run `python3 analyse.py` from the unzipped folder with Python 3.11 or later to recalculate the results.

Add the three Windows scene medians and you get 5,838.80 using the unrounded rates. Each came from a different run. The middle total of 5,841.09 came from the first run, when Classroom had its best result.

</details>

{{visual:primary}}

A scene’s share of the score and its memory use answer different questions when you choose a workstation. In the first matched Ubuntu run, Monster contributed 38% of the overall score. Junkshop used the most device memory, peaking at 4,811 MiB in all six runs. Someone rendering a crowded interior on a tight memory budget might care far more about the second figure. Even that scene used less than a fifth of our card’s 24 GiB. That left most of the memory we’d bought for AI to check [in a separate test](/articles/nvidia-vram-test).

The pictures here come from the same three scene files. We rendered them separately with fixed sample counts and denoising. The version 3.1.2 benchmark script warms up with one sample and records the timed render without saving a still. [Blender benchmark renderer](https://projects.blender.org/infrastructure/blender-open-data/src/branch/main/benchmark_script/render.py#L92)

![Classroom by Christophe Seux, rendered with 256 samples](/articles/local-ai/classroom.jpg)

![Monster Under the Bed by Metin Seven, rendered with 256 samples](/articles/local-ai/monster.jpg)

[Monster Under the Bed](https://www.blender.org/download/demo-files/#cycles) by Metin Seven, concept by Blake Stevenson (CC BY). On the cover, [The Junk Shop](https://aendom.artstation.com/projects/NAA5z) by Alex Treviño, concept by Anaïs Maamar (CC BY-SA). Classroom by Christophe Seux (CC0). New OptiX renders, resized for the web. The Junk Shop still retains its CC BY-SA licence.

## What changes when you reboot?

The card stayed in the same open frame with a Ryzen 7 9800X3D. We ran Windows with NVIDIA driver 610.88 and Ubuntu with 595.112.07 on its 7.3 OEM kernel. Both drivers reported a 350 W power limit. We changed the OS and driver together, and we didn’t control room temperature or all the activity on either desktop.

We logged the GPU roughly once a second, starting before each run and finishing after it. To compare clocks under load we kept readings with at least 90% GPU utilisation and took the median for each run. All three Windows runs gave us 1,920 MHz at 96% utilisation. All three Ubuntu runs gave us 1,905 MHz at 99%. Median power under load ranged from 320.69 to 322.14 W across the six runs.

<details><summary>Raising the utilisation threshold to 95% left all six clock medians unchanged</summary>

In each `gpu.csv`, filter on `gpu_pct` and take the median of `graphics_mhz` in the remaining rows. At 90% or above we kept 88, 88 and 87 readings on Windows and 90 in each Ubuntu run. At 95% the Windows counts fell to 83, 87 and 87. Ubuntu kept all 90 each time. The 15 MHz difference survived the stricter filter.

Push the threshold to 98% and the comparison starts to break down. You keep just 16 of the 113 readings from the first Windows run, compared with 89 of 108 from the first Ubuntu run. A filter that severe could hide the very pauses we want to investigate. We used the full logs for peaks and slowdown flags.

</details>

Across all 658 readings, the driver reported software power limiting on both platforms and no thermal slowdown on either. Core temperature peaked at 71°C on Windows and 72°C on Ubuntu. We measured memory junction temperature separately in the VRAM test.

The utilisation gap, 99% against 96%, fits the idea that Ubuntu fed the GPU more consistently. NVIDIA measures the fraction of time at least one kernel was running. That leaves open how many execution units were busy, what they were waiting for and how much useful work they completed per clock. We’d test that idea by tracing the idle time between GPU jobs in the same scene. [NVIDIA’s telemetry definitions](https://docs.nvidia.com/deploy/nvidia-smi/index.html)

If the lead disappeared when we reversed the order of the boots, we’d want another session on each system before planning a long render around it.

<details><summary>How to separate a driver change from a busy desktop</summary>

Windows schedules GPU jobs and manages video memory through its display driver model. That gives us a plausible way for desktop activity to affect a render. To test it we’d run the same driver and OS twice, changing only the display workload. To investigate a driver effect we’d change the branch on one platform and repeat. We’d also reverse the boot order. Three runs in one session measure repeatability within that session. A second boot tells us whether the result survives it. [Microsoft’s GPU scheduling documentation](https://learn.microsoft.com/en-us/windows-hardware/drivers/display/video-memory-management-and-gpu-scheduling)

</details>

## Why the public figures answer a different question

On 17 December 2026, Blender Open Data showed a median of 5,847.73 across 16 Linux submissions and 5,664.20 across 21 Windows submissions. We filtered by Blender 5.3.0 and OptiX and took the exact RTX 3090 row. The search also returned the RTX 3090 Ti. [Linux results](https://opendata.blender.org/benchmarks/query/?blender_version=5.3.0&compute_type=OPTIX&device_name=NVIDIA+GeForce+RTX+3090&group_by=device_name&operating_system=Linux) · [Windows results](https://opendata.blender.org/benchmarks/query/?blender_version=5.3.0&compute_type=OPTIX&device_name=NVIDIA+GeForce+RTX+3090&group_by=device_name&operating_system=Windows)

Against the median for its own system, our card scored 3.12% higher on Windows and 2.04% higher on Ubuntu. That’s reassuring for a second-hand card. The download preserves those two snapshots in `opendata` so you can check the comparison after the public results change. Submissions can come from different machines, cooling arrangements and driver versions. Some may even come from the same owner. Subtracting the medians won’t tell you what happens when you reboot your PC.

## Repeat it with your own work

We used Blender Benchmark launcher 3.3.0 with Blender 5.3.0 and the RTX 3090 alone under OptiX, running Monster, Junkshop and Classroom in that order. We saved the JSON from each run, failures included. Our build was `02f0899d78e3`, with script 3.1.2. A result from another build, script or set of scene checksums answers a different question. [Blender Benchmark](https://opendata.blender.org/)

<details><summary>Why we repeated the third Windows run</summary>

We kept the early trials on both systems separate. The first Windows GPU log missed the final 32 seconds. A later pilot lacked the process exit code. Check both ends of each log against the process times and keep the exit status alongside the score.

Windows ran first. We allowed a minute between runs until Windows went to sleep during the third attempt. We kept the interrupted log and excluded that attempt. After waking the PC, we temporarily prevented idle sleep and repeated the run. That gave the card a longer break before the third Windows result.

</details>

The benchmark times sampling alone. A production frame also loads the scene, denoises and writes a file. In December 2025 Puget Systems compared Windows and Ubuntu 24.04 using an RTX 5080 and RTX PRO 6000 Blackwell Max-Q cards. The differences in its Cycles GPU results fell within normal run-to-run variation. Its 10–12% Windows lead came in V-Ray RTX. Even changing the renderer can change the answer. For our own machine the next decision depends on [how long it takes to generate a useful image locally](/articles/nvidia-local-ai-windows-vs-linux). [Puget Systems’ rendering comparison](https://www.pugetsystems.com/labs/articles/a-quick-look-at-rendering-performance-in-windows-vs-linux/)

Ubuntu scored 2.16% higher using Windows as the baseline. The download uses Ubuntu as the baseline, so it reports Windows 2.11% lower.

[Download the measurements and analysis script (ZIP)](/articles/local-ai/reader-data.zip)

[Our RTX 3090 benchmark results](/articles/nvidia-rtx-3090-benchmarks)

[Windows or Linux for your NVIDIA GPU?](/articles/local-ai)
