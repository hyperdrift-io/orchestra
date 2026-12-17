from pathlib import Path
import json, csv, datetime as dt
import matplotlib as mpl

mpl.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from zipfile import ZipFile
from io import StringIO
import sys

assets = Path(__file__).resolve().parents[3] / "public/articles/local-ai"
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)


def read(name):
    with ZipFile(assets / "reader-data.zip") as z:
        return StringIO(z.read("reader-data/" + name).decode())


ink = "#101921"
gold = "#F7BD62"
rose = "#E87468"
mint = "#81DFCA"
cream = "#FFF5DE"
mpl.rcParams.update(
    {
        "text.color": cream,
        "axes.labelcolor": cream,
        "axes.facecolor": ink,
        "figure.facecolor": ink,
        "ytick.color": cream,
        "xtick.color": cream,
        "font.size": 14,
        "axes.spines.left": False,
        "axes.spines.right": False,
        "axes.spines.top": False,
        "axes.spines.bottom": False,
    }
)


def frame(title, n):
    fig, axes = plt.subplots(n, 1, figsize=(8, 7), dpi=190)
    fig.subplots_adjust(left=0.14, right=0.95, top=0.78, bottom=0.15, hspace=0.35)
    fig.text(0.065, 0.91, title, fontsize=19, weight="bold")
    for ax in np.atleast_1d(axes):
        ax.grid(axis="y", color="#39444B", lw=0.8)
        ax.tick_params(length=0, pad=7)
        ax.set_axisbelow(True)
    return fig, axes


def save(fig, name, note):
    fig.text(0.065, 0.042, note, color="#d0cbbb", fontsize=11)
    fig.savefig(out / name)
    plt.close(fig)


fig, axes = frame("Two memory tests, the same peak of 96°C", 2)
fig.text(0.065, 0.845, "Memory junction", color=gold, weight="bold")
fig.text(0.41, 0.845, "GPU core", color=mint, weight="bold")
for i, (os, file, gb) in enumerate(
    [("Ubuntu", "ubuntu/thermal.csv", 22.50), ("Windows", "windows/thermal.csv", 21.75)]
):
    ax = axes[i]
    rows = list(csv.DictReader(read(file)))
    ts = [
        dt.datetime.fromisoformat(r["timestamp"].replace("Z", "+00:00")) for r in rows
    ]
    x = np.array([(t - ts[0]).total_seconds() / 60 for t in ts])
    ax.set(
        xlim=(0, 8.04),
        ylim=(45, 102),
        xticks=[0, 2, 4, 6, 8],
        xticklabels=["0", "2", "4", "6", "8 min"] if i else [""] * 5,
        yticks=[50, 70, 90],
        yticklabels=["50°C", "70°C", "90°C"],
    )
    for key, c in [("memory_junction_c", gold), ("core_c", mint)]:
        y = np.array([float(r[key]) for r in rows])
        ax.plot(x, y, lw=2.3, color=c)
        if key == "memory_junction_c":
            assert max(y) == 96
            idx = np.argmin(np.where((x > 4.3) & (x < 5.6), y, 150))
            if not i:
                ax.annotate(
                    "15s pause",
                    (x[idx], y[idx]),
                    xytext=(3.45, 51),
                    arrowprops={"arrowstyle": "->", "color": cream},
                    fontsize=13,
                )
    ax.set_title(f"{os}   /   {gb:.2f} GiB checked", loc="left", fontsize=13)
save(
    fig,
    "temperature.png",
    "Hyperdrift   /   RTX 3090   ·   memtest_vulkan 0.5.0   ·   17 Dec 2026",
)
d = json.load(read("summary.json"))
if d:
    fig, ax = frame("Blender 5.3.0 on a GeForce RTX 3090", 1)
    fig.text(0.065, 0.845, "Median samples per minute across three runs", fontsize=14)
    fig.subplots_adjust(left=0.22, right=0.96, top=0.74, bottom=0.13)
    ax.grid(False)
    for j, (os, c) in enumerate([("windows", gold), ("ubuntu", mint)]):
        names = ["monster", "junkshop", "classroom"]
        values = [d[os]["samples_per_minute"][name]["median"] for name in names]
        ys = np.arange(3) * 2 + (j - 0.5) * 0.68
        ax.barh(ys, values, height=0.57, color=c, label=os.title())
        for y, val in zip(ys, values):
            ax.text(
                val + 30,
                y,
                f"{val:,.1f}",
                va="center",
                color=c,
                weight="bold",
                fontsize=13,
            )
    ax.set(
        yticks=[0, 2, 4],
        yticklabels=[n.title() for n in names],
        xticks=[],
        xlim=(
            0,
            max(
                d[os]["samples_per_minute"][name]["median"]
                for os in ["windows", "ubuntu"]
                for name in names
            )
            * 1.27,
        ),
    )
    ax.invert_yaxis()
    ax.legend(
        loc="upper left",
        bbox_to_anchor=(-0.03, 1.15),
        ncol=2,
        frameon=False,
        fontsize=13,
    )
    save(
        fig,
        "blender.png",
        "Hyperdrift   /   Windows 11 and Ubuntu 26.04.1   ·   OptiX   ·   17 Dec 2026",
    )
fig = plt.figure(figsize=(12, 6.3), dpi=100)
ax = fig.add_axes([0.055, 0.02, 0.89, 0.37])
ax.set(xlim=(-0.05, 8.06), ylim=(39, 108))
ax.axis("off")
for index, file in enumerate(["ubuntu/thermal.csv", "windows/thermal.csv"]):
    rows = list(csv.DictReader(read(file)))
    ts = [
        dt.datetime.fromisoformat(r["timestamp"].replace("Z", "+00:00")) for r in rows
    ]
    x = np.array([(t - ts[0]).total_seconds() / 60 for t in ts])
    for key, c in [("memory_junction_c", gold), ("core_c", mint)]:
        y = np.array([float(r[key]) for r in rows])
        ax.plot(
            x,
            y,
            lw=2.4,
            color=c,
            linestyle="--" if index else "-",
            alpha=0.7 if index else 1,
        )
fig.text(
    0.055, 0.852, "HYPERDRIFT    /    LOCAL AI", fontsize=20, weight="bold", color=gold
)
fig.text(0.05, 0.61, "Windows or Ubuntu?", fontsize=59, weight="bold")
fig.text(0.055, 0.46, "One second-hand NVIDIA RTX 3090", fontsize=33, color=mint)
fig.savefig(out / "series.png")
plt.close(fig)
# Medians from the 17 Dec 2026 runs, three per system: comfy/comparison.json
# (warm_per_launch_median) and pressure/comparison.json (image_*_per_image,
# coding_*_decode). Each coding length is three different tasks, so no error bars.
speed = [
    ("Images", "Ten images, model loaded", "s", 7.5062, 7.4691),
    ("Images", "One image, 1024 × 1024", "s", 7.5406, 7.3951),
    ("Images", "One image, 1536 × 1536", "s", 18.8339, 18.4921),
    ("Coding", "About 500 tokens of code", "tok/s", 45.741, 41.326),
    ("Coding", "About 4,000 tokens", "tok/s", 44.419, 33.687),
    ("Coding", "About 12,000 tokens", "tok/s", 40.766, 23.619),
]
fig, ax = frame("Images tied; long prompts slowed Windows", 1)
fig.text(0.065, 0.845, "Windows speed relative to Ubuntu   /   medians of three launches or tasks", fontsize=14)
fig.subplots_adjust(left=0.065, right=0.95, top=0.76, bottom=0.13)
ax.grid(False)
ax.axvline(0, color="#d0cbbb", lw=1)
ys = [0, 1, 2, 3.75, 4.75, 5.75]
for y, (group, label, unit, ubuntu, windows) in zip(ys, speed):
    pct = (ubuntu / windows - 1 if unit == "s" else windows / ubuntu - 1) * 100
    c = mint if pct > 0 else rose
    ax.barh(y, pct, height=0.34, color=c)
    ax.text(-49, y - 0.3, label, color=cream, fontsize=13)
    reading = (
        f"Windows {windows:.2f}s, Ubuntu {ubuntu:.2f}s"
        if unit == "s"
        else f"Windows {windows:.1f}, Ubuntu {ubuntu:.1f} tokens/s"
    )
    ax.text(
        pct - 1 if pct < 0 else pct + 1,
        y + 0.04,
        (f"{pct:+.1f}%" if abs(pct) < 5 else f"{pct:+.0f}%").replace("-", "−"),
        ha="right" if pct < 0 else "left",
        va="center",
        color=c,
        weight="bold",
        fontsize=14,
    )
    ax.text(1, y - 0.3, reading, color="#d0cbbb", fontsize=11)
for y, text in [(-0.85, "Images   /   ComfyUI, Z-Image-Turbo"), (2.9, "Coding assistant   /   generation speed")]:
    ax.text(-49, y, text, color=gold, weight="bold", fontsize=14)
ax.set(yticks=[], xticks=[], xlim=(-49, 30), ylim=(6.4, -1.3))
save(
    fig,
    "ai-speed.png",
    "Hyperdrift   /   RTX 3090   ·   drivers 610.88 and 595.112.07   ·   17 Dec 2026",
)


# Published ComputerBase comparison (linked from the gaming guide).
def figure(title):
    fig, ax = plt.subplots(figsize=(8, 5.6), dpi=190)
    fig.subplots_adjust(left=0.15, right=0.93, top=0.77, bottom=0.23)
    fig.text(0.07, 0.89, title, fontsize=18, weight="bold")
    ax.grid(axis="y", color="#39444B", lw=0.8)
    ax.tick_params(length=0, pad=7)
    ax.set_axisbelow(True)
    return fig, ax


def save(fig, slug, source):
    fig.text(0.07, 0.055, source, fontsize=11, color="#d0cbbb")
    fig.savefig(out / f"{slug}.png")
    plt.close(fig)


fig, ax = figure("Windows lead in ComputerBase’s gaming tests")
for y, data, c, name in [
    (0, [20, 15], gold, "Raster"),
    (1, [17, 13], mint, "Ray tracing"),
]:
    q = np.arange(2) + (y - 0.5) * 0.3
    ax.bar(q, data, 0.268, color=c, label=name)
    for xx, val in zip(q, data):
        ax.text(xx, val + 0.7, str(val) + "%", ha="center", color=c, weight="bold")
ax.set(
    xticks=[0, 1],
    xticklabels=["1440p", "4K"],
    ylim=(0, 26),
    yticks=[0, 10, 20],
    yticklabels=["0", "10%", "20%"],
)
ax.legend(loc="upper right", ncol=2, frameon=False, fontsize=12)
save(
    fig,
    "gaming",
    "ComputerBase   /   RTX 5070 Ti   ·   Windows 11 vs CachyOS   ·   Dec 2026",
)
rows = list(csv.DictReader(read("ubuntu/thermal.csv")))
times = [dt.datetime.fromisoformat(r["timestamp"]) for r in rows]
x = np.array([(t - times[0]).total_seconds() / 60 for t in times])
for name in ("vram", "game"):
    fig = plt.figure(figsize=(10, 5.25), dpi=180)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.axis("off")
    ax.set(xlim=(0, 10), ylim=(0, 5.25))
    if name == "vram":
        for n, (key, c) in enumerate(
            [("core_c", mint), ("hotspot_c", rose), ("memory_junction_c", gold)]
        ):
            v = np.array([float(r[key]) for r in rows])
            for offset in np.linspace(0, 0.58, 22):
                ax.plot(
                    x * 1.11 + 0.5,
                    (v - 40) / 12 - offset,
                    color=c,
                    alpha=0.75 - offset,
                    lw=1,
                )
    if name == "game":
        for n in range(60):
            t = n / 59
            scale = 4.3 * (1 - t) ** 3 + 0.23
            px = 5.6 - 2 * np.sin(t * np.pi * 1.4)
            yy = 2.65 + 0.27 * np.sin(t * np.pi * 3)
            ax.add_patch(
                plt.Rectangle(
                    (px - scale, yy - scale * 0.66),
                    2 * scale,
                    1.32 * scale,
                    angle=12 * np.sin(t * 6),
                    rotation_point="center",
                    ec=gold if n % 6 == 0 else mint,
                    fc="none",
                    lw=1.6,
                    alpha=0.9 - 0.5 * t,
                )
            )
    fig.savefig(out / f"{name}-art.png")
    plt.close(fig)
