**At the end of an eight-minute memory test, our second-hand NVIDIA GeForce RTX 3090 read 69°C at the core and 96°C at the memory junction.** On Ubuntu, `nvidia-smi` gave us only the core reading. The memory under test was 27°C hotter.

The card passed the standard memory test on both Windows 11 and Ubuntu. Neither run logged an error in eight minutes, and both peaked at 96°C at the memory junction. On Ubuntu with driver 595.112.07, `nvidia-smi` left the memory reading blank, so we read that sensor through NVAPI on both systems.

We bought the card for local AI and its 24 GiB of video memory. Blender’s most memory-hungry scene, Junkshop, peaked at 4,811 MiB in all six of our [rendering runs](/articles/nvidia-blender-windows-vs-linux). Rendering left most of that memory untested, so we filled it.

## Give the memory something to get wrong

We started the temperature log, then ran memtest_vulkan 0.5.0 and checked the adapter name in its first report. It writes patterns to the graphics card’s memory, reads them back and compares the values with what it expected. A wrong bit can show up in the log even when the monitor looks fine. We selected the NVIDIA card explicitly. There’s another graphics processor in the Ryzen CPU. [How memtest_vulkan works](https://github.com/GpuZelenograd/memtest_vulkan/blob/v0.5.0/Readme.md)

On Ubuntu the first iteration reported checking about 22.5 GiB. At peak, the driver reported 23,753 MiB in use across the whole card. That includes the desktop. Quoting the larger number as the amount tested would give a buyer more confidence than the test earned.

On Windows the tester checked 21.75 GiB per iteration, 768 MiB less than on Ubuntu. Neither run checked all 24 GiB. The memory budgets, starting temperatures and driver builds differed, so we wouldn’t use the iteration counts to rank the operating systems.

<details><summary>Why a 22 GiB request tested 21.75 GiB</summary>

On Windows the first launch with automatic sizing ended before it reported a test. The log gave no reason. We requested 22 GiB explicitly on the second attempt. For this 22 GiB request, the tester splits the allocation into six equal parts and rounds each down to a multiple of 128 MiB.

A 22 GiB request gives us 22,528 MiB. Divide that by six and round each part down to 3,712 MiB. Six times 3,712 gives 22,272 MiB, or 21.75 GiB. That’s the figure rounded to 21.8 in the first progress line of `windows/memtest.log`. Later lines count data checked over many passes through the same allocation. They can easily report thousands of gigabytes on a 24 GiB card.

</details>

## What we saw as the card warmed up

On Ubuntu a short trial had already warmed the card before recording began. Memory junction went from 60°C to 80°C in nine seconds. It first reached 96°C after three minutes and 46 seconds. Stopping after the first minute would have given us a much cooler figure for exactly the same card.

{{visual:primary}}

The most revealing point on both curves is the sudden drop just before five minutes. On Windows the memory reading fell from 96°C to 72°C in 15 seconds. Power fell from 297 W to 24 W while memory use stayed at 22,947 MiB. Ubuntu showed the same 24°C drop. The [tester deliberately pauses for 15 seconds](https://github.com/GpuZelenograd/memtest_vulkan/blob/v0.5.0/src/main.rs). A screenshot taken during that pause could show nearly full memory and a reassuring temperature while the card was barely working.

The core peaked at 70°C on both systems. The hottest spot on the GPU die reached 83.25°C on Ubuntu and 83.66°C on Windows. Both readings describe the GPU die. The GDDR6X memory has its own sensor.

We recorded 162 samples on Windows spanning the full test and 158 on Ubuntu spanning 478 seconds. Neither hardware nor software thermal slowdown appeared in the readings. Sampling roughly every three seconds leaves room for brief events between readings.

## How to find the missing temperature

On Ubuntu with NVIDIA driver 595.112.07, `nvidia-smi -q -d TEMPERATURE` returned `N/A` for memory. We used a Python logger on Ubuntu and a PowerShell logger with a C# reader on Windows driver 610.88. Both used NVAPI’s thermal channels, following the open-source LACT monitor. We didn’t use direct register readings. It’s an undocumented interface, so a reading is only as good as the channel mapping for that driver and card. We kept the driver version with the readings. [LACT’s sensor reader](https://github.com/ilya-zlobintsev/LACT/blob/a844b05f2cf67b93292f049f9abf03d1e9acb885/lact-daemon/src/server/gpu_controller/nvidia/nvapi.rs)

On either system run `nvidia-smi -q -d TEMPERATURE -l 3 > temperatures.txt` in a separate terminal. Stop it with Ctrl+C after the test. If memory shows `N/A`, you’ll need a second tool for that reading.

On Windows, HWiNFO introduced GDDR6X memory junction monitoring for RTX 30-series cards in version 6.42. Check the sensor list for your card before logging. Start logging before the test and keep recording until the last pass or error appears. Retain the sampling interval, the peak and the last minute of readings. That last minute helps you judge whether the temperature was still rising when you stopped. [HWiNFO’s sensor notes](https://www.hwinfo.com/forum/threads/hwinfo-v6-42-released.7016/)

<details><summary>How to check the 27°C gap in the logs</summary>

Our readers used NVAPI’s thermal channel information call `0x0bc8163d`. We looked up the driver’s primary entries 1 for hotspot and 3 for memory. We checked the corresponding channel bits in the returned mask, queried status with `0x65fe3aad` and divided the raw readings by 256 for degrees Celsius. If the memory channel is unavailable, leave that reading blank. The hotspot measures the GPU die.

Log the timestamp, core, hotspot, memory junction, board power and memory in use together every three seconds. Keep both thermal slowdown flags. In the download, the last row of `ubuntu/thermal.csv` at 05:42:06 UTC shows 69°C core and 96°C memory. In `windows/thermal.csv`, compare the rows at 06:40:27 and 06:40:42 UTC. The memory reading fell by 24°C while `vram_mib` stayed at 22,947.

</details>

## Reading a pass on a second-hand card

Open each `memtest.log` and look for the standard verdict, any errors after it and the reason the run stopped. A pass at five minutes can’t clear an error at minute seven.

<details><summary>Why the Ubuntu test passed with exit code 124</summary>

The tool prints a verdict after its standard five-minute phase, then carries on testing. On Ubuntu our timer interrupted the extended phase at eight minutes. The wrapper recorded exit code 124. Inside the log the tester had recorded both a standard pass and a final pass. Keeping only the exit code would have turned a planned stop into an apparent failure.

</details>

We chose 100°C at the memory junction and 88°C at the core as stop points for these tests. The card stayed below both. We wouldn’t treat our 96°C peak as a target or a guarantee of safe operation in a closed case. Our card sat in an open frame. A recurring read error at stock settings would make us pause a purchase and ask for a repeat with the full log, even if the seller had a good rendering score.

The [tester’s author](https://github.com/GpuZelenograd/memtest_vulkan/blob/v0.5.0/Readme.md) reports that rare errors can take two to three hours to appear. Our eight minutes leave that question open. A long [local AI job](/articles/nvidia-local-ai-windows-vs-linux) loads the same memory for longer, with a different pattern.

[Download the measurements and analysis script (ZIP)](/articles/local-ai/reader-data.zip)

[Our RTX 3090 benchmark results](/articles/nvidia-rtx-3090-benchmarks)

[Windows or Linux for your NVIDIA GPU?](/articles/local-ai)
