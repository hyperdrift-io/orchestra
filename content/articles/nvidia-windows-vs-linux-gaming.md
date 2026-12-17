**On Linux, a Windows game can fail before its frame rate matters.** An online game with anti-cheat needs its publisher to support Proton, and reaching the menu says little about joining a match with friends on your usual controller.

We haven’t measured games on our second-hand NVIDIA GeForce RTX 3090 yet. Our [Blender comparison](/articles/nvidia-blender-windows-vs-linux) can’t predict the result. A Windows game running on Linux can involve an extra step, translating Direct3D commands into Vulkan. Its effect on frame times depends on the game.

There’s a good reason to measure that route. In December 2026 ComputerBase reported a 20% Windows lead at 1440p in its rasterised gaming suite on an RTX 5070 Ti, falling to 15% at 4K. With ray tracing the leads were 17% and 13%. On the Radeon RX 9070 XT, the same 1440p rasterised comparison was almost level at 120.1 fps on Windows and 119.6 on Linux. The chart shows the lead in geometric mean frame rate across games. It tells us little about stutter. We wouldn’t apply either result to our card. [ComputerBase’s results on page 2](https://www.computerbase.de/artikel/grafikkarten/linux-windows-11-gaming-benchmarks-2026-q4.100283/seite-2)

{{visual:primary}}

## Where DirectX enters the picture

On Ubuntu, Steam can run Windows games through Valve’s Proton compatibility layer. A component called vkd3d-proton translates Direct3D 12 calls into Vulkan, a graphics interface available on both platforms. [Valve’s Proton project](https://github.com/ValveSoftware/Proton) · [vkd3d-proton](https://github.com/HansKristian-Work/vkd3d-proton)

The tempting shortcut is to call any lost frames the price of translation. That would also charge Proton for driver differences, background activity and the state of each shader cache. We’d run a game with native Vulkan support on both systems as a second comparison. If the direction changes, we’ve learnt something useful about which game to boot where. Isolating the cost of translation needs a tighter experiment within the same engine.

<details><summary>What a second game can tell us about Proton</summary>

Suppose Windows leads in a Direct3D 12 game and the native Vulkan game ties. We’d first check whether the same scene shows the gap after the shader cache has warmed up. If the lead disappears on repeat visits, the first trip still matters to a player exploring new territory.

For a tighter comparison, look for a game with both Direct3D 12 and Vulkan renderers in the same PC build. Replay one scene with each renderer on each OS. Compare the Windows to Ubuntu change for each path. If both paths lose the same proportion on Ubuntu, a theory that blames the whole loss on Direct3D translation has a problem. A larger loss on the Direct3D path would justify a closer look at that renderer and its driver interactions. The two renderers may make different choices even with identical menus, so save screenshots of both.

</details>

## How to catch a hitch an average hides

A game delivering 60 frames per second on average can still freeze for a tenth of a second as you turn a corner. That’s six frames’ worth of time at 60 fps. The first trip down a street and the third can feel quite different as the game prepares and reuses shaders.

We’d keep a recording of that first trip and note any visible shader compilation. Without a trace, we can’t tell which delays came from compilation. Then we’d repeat the built-in benchmark three times with warm caches on each OS. Use the same PC game build. Record the driver version on each boot and the Proton version on Ubuntu. Start at native 2560 × 1440 with the same preset, no frame cap, ray tracing, upscaling or frame generation. Repeat with ray tracing as the only change.

**Check what each row of the log represents.** On page 1 of the same review, ComputerBase describes using MangoHud at fixed intervals on CachyOS. Its Windows tools recorded every frame. Polling at intervals can miss a brief stall or record the same slow frame several times. A percentile of those readings answers a different question from a percentile of frames.

Compare the same section of the route, excluding loading screens. We haven’t verified that both tools capture the same event for each frame. We’d leave the percentile comparison out, compare frame counts over the same elapsed time and replay the troublesome corner. Even with a complete per-frame log, a percentile can hide the hitch.

<details><summary>How a 100 ms hitch can disappear from the 99th percentile</summary>

Take 1,000 hypothetical frame intervals. Let 999 take 8 ms each and one take 100 ms. The total is 8,092 ms. Divide 1,000 frames by 8.092 seconds and you get 123.6 fps. Sort the intervals from shortest to longest and the 990th still takes 8 ms. Both headline figures look comfortable for a 120 Hz screen. One frame took twelve refresh intervals.

Keep the original order as well. Mark every interval over twice the display budget and look for clusters at the same turn or doorway across runs. A trace of presentation requests alone can’t tell us exactly when each frame reached the screen.

</details>

Compare the slow frames against your display’s budget. At 120 Hz a new frame is due every 8.3 milliseconds. A frame that misses it is what a player feels, whichever system posts the higher average.

[Our RTX 3090 results for Blender, memory and local AI](/articles/nvidia-rtx-3090-benchmarks)

[Windows or Linux for your NVIDIA GPU?](/articles/local-ai)
