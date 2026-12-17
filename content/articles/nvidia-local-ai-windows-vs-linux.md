**On a second-hand NVIDIA GeForce RTX 3090, Windows 11 and Ubuntu 26.04.1 made images within 2% of each other once the model was loaded.** A coding assistant generated 10% fewer tokens per second on Windows with a short prompt and 42% fewer with a long one. Both systems returned the same answers, token for token, so only the coding time differed. Windows ran NVIDIA driver 610.88 and Ubuntu ran 595.112.07, so these gaps describe each system as we installed it, not the operating system alone.

The coding gap grew with the amount of code in the prompt. With about 533 tokens of code, each token after the first took 22 milliseconds on Ubuntu and 24 on Windows. With about 12,069 tokens, it took 25 milliseconds on Ubuntu and 42 on Windows. Image generation showed no such trend: Windows matched Ubuntu or beat it by under 2%, and only its startup was slower. On this card, the choice of system barely registered for making images. It showed most for an assistant reading a lot of code in each request.

## Ubuntu and Windows on the same requests

Both systems ran the same requests in the same order, with model files whose SHA-256 hashes matched, the same precision and PyTorch’s own attention. Each comparison pairs the same seed or coding task across the two systems. The image tests ran in three separate launches per system. Each coding prompt length held three different tasks. We set each gap against how far results spread on each system, as in our [Blender comparison](/articles/nvidia-blender-windows-vs-linux).

**Images.** The first image after launch took a median of 12.06 seconds on Ubuntu, from 11.91 to 12.09 across three launches, and 14.51 seconds on Windows, from 14.44 to 15.55. Almost all of that 2.45-second gap came before ComfyUI accepted a request: its server was ready after 2.86 seconds on Ubuntu and 5.19 on Windows. With the model loaded, the next ten images in each launch had medians from 7.46 to 7.59 seconds on Ubuntu and from 7.46 to 7.50 on Windows. Across all 30, the median was 7.55 seconds on Ubuntu and 7.50 on Windows. Those ranges overlap. Seed by seed, Windows ranged from 2.4% faster to 0.7% slower.

In a second set of runs, each launch used a different seed. One 1536 × 1536 image took 18.83 seconds on Ubuntu, from 18.77 to 18.85, and 18.49 on Windows, from 18.49 to 18.52. A single 1024 × 1024 image took 7.54 seconds on Ubuntu and 7.40 on Windows. Windows was about 2% faster at both sizes, and the ranges didn’t overlap. Two 1024 × 1024 images together took 14.62 seconds on Ubuntu and 14.47 on Windows, within each other’s ranges.

The same seed didn’t give the same pixels on both systems. Each system reproduced its own images exactly from launch to launch. Between systems, the two versions of a seed differed by an average of 3 to 7.5 levels out of 255 in each colour channel.

**Coding.** The first token arrived after 0.14 seconds on both systems for prompts of about 533 tokens. At about 12,069 tokens it took 2.84 seconds on Ubuntu and 3.02 on Windows, 6.5% longer. The larger difference came after the first token. Ubuntu generated 45.7, 44.4 and 40.8 tokens per second at the three prompt lengths. Windows generated 41.3, 33.7 and 23.6. A whole answer at the longest prompt took 3.78 seconds on Ubuntu and 4.67 on Windows, 23% longer.

Each prompt length held three different tasks, one request each, so the spread at a length mixes tasks rather than repeating one. Their generation rates differed by at most 1.1 tokens per second on either system, against gaps of 4.4 to 17.1 between systems. Both systems returned identical tokens for all ten requests, warm-up included, so the format failures described below apply to both.

Other conditions differed too. Windows had hardware-accelerated GPU scheduling (HAGS) on, its default, and the High performance power plan, against Ubuntu’s performance profile. Edge and an idle Steam client were open on Windows, and ComfyUI pinned 12,767 MiB of system memory there against 22,543 MiB on Ubuntu. With three launches or three tasks per system, these results show how each installation behaved. They can’t tell us which of those differences produced the coding gap.

In April 2024 Puget Systems generally found a small Ubuntu lead across the Stable Diffusion applications it tested on an RTX 4080. In ComfyUI the results were close. Ubuntu edged ahead with PyTorch’s scaled dot product attention (SDPA) and came last with xFormers, two ways of computing attention inside the model. On that card ComfyUI ran slightly faster on Windows with HAGS switched off. [Puget Systems’ Stable Diffusion comparison](https://www.pugetsystems.com/labs/articles/stable-diffusion-linux-vs-windows/)

## What we asked ComfyUI to draw

Every image used one prompt: an orange origami fox looking up at a graphics card in an open-frame computer. Between requests we changed only the seed, the number that sets the starting noise for each image. ComfyUI could reuse its work on the text, so each request timed sampling, decoding and saving the PNG. Rewriting the prompt would give it more work.

<details><summary>How to repeat the eight-step workflow</summary>

Both systems ran on a Ryzen 7 9800X3D with a 350 W GPU power limit: Windows 11 with NVIDIA driver 610.88 and the High performance power plan, Ubuntu 26.04.1 with driver 595.112.07 and the performance profile. We used ComfyUI 0.49.0 with PyTorch 2.14.1+cu130 and PyTorch attention. The Z-Image-Turbo weights and image decoder used BF16. The Qwen3 4B text encoder used FP16. We generated one 1024 × 1024 image at a time, with previews and custom nodes disabled.

Set the sampler to `res_multistep`, the scheduler to `simple`, shift to 3, guidance and denoise to 1, and steps to 8. Check the application too. The [Z-Image-Turbo model card](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo) shows nine steps in its Diffusers example to get eight forward passes. We saw eight sampling steps in ComfyUI’s logs.

We set `TORCH_DISABLE_NATIVE_JIT=1` on both systems so PyTorch kept its precompiled operations. Without it, our first Ubuntu attempt failed while compiling a kernel on a machine with no C compiler. One untimed launch on each system set up ComfyUI’s database before timing.

</details>

{{visual:primary}}

## How long did the next ten images take?

The ten variations took 74.66, 75.09 and 76.12 seconds across the three Ubuntu launches, and 74.57, 74.63 and 74.75 on Windows. We added the individual request times from submission to confirmation that ComfyUI had saved the PNG. Only the first image in each launch included application startup and model loading.

**Peak video memory use in those 33 requests reached 23.02 GiB on Ubuntu and 23.22 GiB on Windows**, across the card and including the desktop. The highest readings across our [Blender runs](/articles/nvidia-blender-windows-vs-linux) were 6.06 GiB on Ubuntu and 6.34 GiB on Windows, also including the desktop. We sampled Blender less often, about once a second. The peak alone won’t tell you the minimum memory needed to run this workflow.

<details><summary>What changed across the three launches?</summary>

Seed 0 took 11.91, 12.06 and 12.09 seconds on Ubuntu in launch order, and 15.55, 14.51 and 14.44 on Windows. The next ten images per launch had medians of 7.46, 7.51 and 7.59 seconds on Ubuntu and 7.46, 7.47 and 7.50 on Windows. Individual variations took 7.34 to 7.71 seconds on Ubuntu and 7.36 to 7.54 on Windows.

We generated seeds 0 to 10 three times on each system. Each system reproduced identical RGB pixels for all eleven seeds across its three launches. Each time, the sampler, image decoder and file writer ran again. We checked that ComfyUI’s job history never listed those three operations as cached.

A fresh process can still benefit from files in the operating system’s memory cache. We didn’t reboot or clear that cache between launches. Our local client checked for completion every 25 milliseconds. File checks and pixel comparisons happened between requests, outside the timings.

We sampled the card roughly every 200 milliseconds. A brief allocation between readings could escape the peak figure. The memory junction reached 80°C during generation on both systems, compared with 96°C in our [Vulkan memory test](/articles/nvidia-vram-test). Occupying most of the memory and constantly writing patterns across it produce different loads.

</details>

## What happens when we ask for more pixels?

On both systems, increasing the image from 1024 × 1024 to 1536 × 1536 gave us **2.25 times as many pixels for 2.50 times the wait**. Median time rose from 7.54 to 18.83 seconds on Ubuntu and from 7.40 to 18.49 on Windows. Time grew faster than the pixel count.

Asking for two 1024 × 1024 images together took 14.62 seconds on Ubuntu and 14.47 on Windows. That’s little more than seven seconds each, but we waited for both before seeing either. If the first image tells you to rewrite the prompt, you’d have saved about seven seconds by asking for just one.

<details><summary>How we compared resolution and batch size</summary>

On each system we warmed up three new ComfyUI processes with seed 0. Each then handled all three requests in rotating order. We used seed 1 throughout the first set, 2 for the second and 3 for the third. On Ubuntu we excluded an earlier trial that overlapped a model download.

Compare the same seed in the first Ubuntu run. [1024 × 1024 PNG](/articles/local-ai/fox-single-1.png) · [1536 × 1536 PNG](/articles/local-ai/fox-large-1.png) · [Batch image 1](/articles/local-ai/fox-pair-1.png) · [Batch image 2](/articles/local-ai/fox-pair-2.png) · Nine request timings for [Ubuntu (CSV)](/articles/local-ai/ubuntu-image-sizes.csv) and [Windows (CSV)](/articles/local-ai/windows-image-sizes.csv)

The highest memory reading came from a pair of smaller images, at 23,926 MiB on Ubuntu and 24,051 MiB on Windows. A single large image peaked at 22,936 MiB and 23,315 MiB. We can’t infer a memory bottleneck from the timings or the peak readings alone.

</details>

<details><summary>Inspect the generated images and repeat the workflow</summary>

Open the original 1024 × 1024 PNG files from the first Ubuntu launch. Each uses the same prompt and a different seed.

[Seed 0](/articles/local-ai/fox-0.png) · [Seed 5](/articles/local-ai/fox-5.png) · [Seed 10](/articles/local-ai/fox-10.png)

[Download the ComfyUI workflow (JSON)](/articles/local-ai/fox-comfyui.json) and drag it into ComfyUI. It starts at seed 0. Install the model weights separately.

Download the 33 image timings for [Ubuntu (CSV)](/articles/local-ai/ubuntu-image-times.csv) and [Windows (CSV)](/articles/local-ai/windows-image-times.csv).

</details>

## A coding assistant has two speeds

We asked [Qwen2.5-Coder-7B-Instruct](https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct) to find a pricing rule in a Python file and use it in a loop. Then we buried the same rule under more unrelated functions. The answer stayed about 40 tokens long.

**On both systems, the first token took 20 to 22 times as long at the longest prompt.** It rose from 0.14 seconds for about 533 tokens to 2.84 seconds on Ubuntu and 3.02 on Windows for about 12,069. Generation after it is where the systems parted: Ubuntu slowed from 45.7 to 40.8 tokens per second, Windows from 41.3 to 23.6. We timed three tasks at each length with the model loaded. Timing started after tokenisation and transfer to the GPU. A user waiting for a server reply would also pay for those steps and the network trip.

The model found the rule every time. **All nine responses failed our original check on both systems.** We’d explicitly asked for plain Python and got a Markdown code block each time. A developer could copy the contents. An application feeding the answer straight to a Python parser would reject it.

<details><summary>What passed once we removed the Markdown</summary>

For the parcel task the answer had to add `37 + row['grams'] * 6` for each row. We also tested invoices and tickets. Each task had 16, 160 or 480 unrelated functions around the target. We rotated the order of those lengths and excluded one warm-up.

After seeing the failures we removed just the opening and closing Markdown fences and repeated the comparison. All nine Python syntax trees matched the expected ones on each system. We didn’t run the generated code. This tests retrieval and formatting on three invented tasks. A real project needs its own test suite.

</details>

<details><summary>How we timed the first token and the rest of the answer</summary>

At the middle length of 4,069 tokens, the first token took 0.87 seconds on Ubuntu and 0.88 on Windows, and later tokens arrived at 44.4 and 33.7 per second. Median times from generation start to completion were 1.00, 1.74 and 3.78 seconds on Ubuntu and 1.08, 2.04 and 4.67 on Windows across the three lengths.

We ran one request at a time with all model parameters on the GPU, BF16 weights, PyTorch SDPA and greedy decoding. Each request started with a fresh generation cache. We excluded model loading, tokenisation and transfer of the prompt to the GPU. Timing began just before generation and the first interval ended when the CPU received the first token. For the rate, we divided the remaining token count by the interval between the first and last tokens, including the stop token where present.

</details>

Download the nine timed coding requests for [Ubuntu (CSV)](/articles/local-ai/ubuntu-coding.csv) and [Windows (CSV)](/articles/local-ai/windows-coding.csv). The warm-up is excluded. The two syntax checks use 1 for a match and 0 for a mismatch.

## Which OS should we use in production?

The software that serves the model can settle it. On 17 December 2026 the [vLLM developer preview instructions for NVIDIA GPUs](https://docs.vllm.ai/en/latest/getting_started/installation/gpu/) listed Linux as a requirement, and a stable release can differ. A service built on that requirement runs on Linux whatever its developers use day to day, which makes Ubuntu the closer local copy of it.

A Windows desktop app is the opposite case. Its packaged build, sharing the GPU with whatever else the user runs, only exists on Windows. Our single-user tests also leave open how long the slowest customers wait for a first token when several people ask at once.

[Our RTX 3090 benchmark results](/articles/nvidia-rtx-3090-benchmarks)

[Windows or Linux for your NVIDIA GPU?](/articles/local-ai)
