"""Build the growth-stack market report: charts.json + report.html.tmpl + base.css -> report.html -> PDF.

Standard library only. Charts are static SVG for print: thin marks, recessive grid, text in ink
tokens, colour by entity in a fixed order validated with the dataviz validator on the cream page
(#fbf7f0): gold #c27c1c, blue #2a6fc9, green #139e76, violet #7a5ad6 all pass every check.
Every chart carries its source line, and the appendix prints each chart's data as a table.

Usage: python3 build.py [--no-pdf]
"""

from __future__ import annotations

import html
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

INK, INK_2, INK_3 = "#14120e", "#4a443a", "#7a7266"
GRID, SURFACE = "#e6dccb", "#fbf7f0"
SERIES = {"gold": "#c27c1c", "blue": "#2a6fc9", "green": "#139e76", "violet": "#7a5ad6", "ink": "#3b352c"}
FONT = "IBM Plex Sans, system-ui, sans-serif"
MONO = "IBM Plex Mono, ui-monospace, monospace"

esc = html.escape


def fmt(value: float, unit: str = "") -> str:
    if value == 0:
        return "0"
    if unit == "%":
        return f"{value:g}%"
    if unit == "x":
        return f"{value:g}×"
    if unit == "$bn":
        return f"${value:g}bn"
    if abs(value) >= 1000:
        return f"{value:,.0f}{unit}"
    return f"{value:g}{unit}"


def nice_max(value: float) -> float:
    for power in range(-1, 7):
        for step in (1, 2, 2.5, 4, 5, 6, 8):
            candidate = step * 10**power
            if candidate >= value:
                return candidate
    return value


def spread(positions: list[float], gap: float) -> list[float]:
    """Nudge label baselines apart so stacked end labels never overlap, keeping their order."""
    order = sorted(range(len(positions)), key=lambda i: positions[i])
    placed = positions[:]
    for k in range(1, len(order)):
        prev, cur = order[k - 1], order[k]
        placed[cur] = max(placed[cur], placed[prev] + gap)
    return placed


def ticks_for(top: float, count: int = 4) -> list[float]:
    return [top * i / count for i in range(count + 1)]


def text(x, y, content, size=11, fill=INK_2, anchor="start", weight=400, family=FONT, extra=""):
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" '
            f'font-weight="{weight}" font-family="{family}" {extra}>{esc(str(content))}</text>')


def line_chart(c: dict) -> str:
    """Time series. Points flagged "forecast": true draw dashed; "label": true gets a direct value label;
    "when" names the period in the data table when x is a fractional year."""
    width, height = c.get("width", 640), c.get("height", 260)
    multi = len(c["series"]) > 1
    left, right, top, bottom = 58, c.get("right", 132) if multi else 28, 22, 34
    xs = sorted({p["x"] for s in c["series"] for p in s["points"]})
    x_min, x_max = c.get("x_min", min(xs)), c.get("x_max", max(xs))
    y_top = c.get("y_max") or nice_max(max(p["y"] for s in c["series"] for p in s["points"]))
    unit = c.get("unit", "")
    px = lambda x: left + (x - x_min) / ((x_max - x_min) or 1) * (width - left - right)
    py = lambda y: height - bottom - y / y_top * (height - top - bottom)
    out = [f'<svg viewBox="0 0 {width} {height}" role="img" aria-label="{esc(c["title"])}" xmlns="http://www.w3.org/2000/svg">']
    for t in ticks_for(y_top):
        out.append(f'<line x1="{left}" x2="{width - right}" y1="{py(t):.1f}" y2="{py(t):.1f}" stroke="{GRID}" stroke-width="1"/>')
        out.append(text(left - 8, py(t) + 4, fmt(t, unit), 10, INK_3, "end", family=MONO))
    # A tick is a number printed as itself, or an [x, label] pair for periods such as fiscal years.
    for tick in c.get("x_ticks", xs):
        x, label = tick if isinstance(tick, list) else (tick, tick)
        out.append(text(px(x), height - bottom + 18, label, 10, INK_3, "middle", family=MONO))
    for index, s in enumerate(c["series"]):
        colour = SERIES[s.get("colour", "gold")]
        pts = sorted(s["points"], key=lambda p: p["x"])
        actual = [p for p in pts if not p.get("forecast")]
        forecast = [p for p in pts if p.get("forecast")]
        if actual:
            out.append(f'<polyline fill="none" stroke="{colour}" stroke-width="2" stroke-linejoin="round" points="'
                       + " ".join(f"{px(p['x']):.1f},{py(p['y']):.1f}" for p in actual) + '"/>')
        if forecast:
            seam = ([actual[-1]] if actual else []) + forecast
            out.append(f'<polyline fill="none" stroke="{colour}" stroke-width="2" stroke-dasharray="5 4" points="'
                       + " ".join(f"{px(p['x']):.1f},{py(p['y']):.1f}" for p in seam) + '"/>')
        for p in pts:
            fill = SURFACE if p.get("forecast") else colour
            out.append(f'<circle cx="{px(p["x"]):.1f}" cy="{py(p["y"]):.1f}" r="4" fill="{fill}" stroke="{colour}" stroke-width="2"/>')
            # In a multi-series chart the last point's value joins the series name at the line end.
            if p.get("label") and not (multi and p is pts[-1]):
                # A label centred on a point near the y axis would run into the tick labels; start it at the point instead.
                value = fmt(p["y"], unit)
                near_axis = px(p["x"]) - len(value) * 3.2 < left + 4
                lx, anchor = (px(p["x"]) + 7, "start") if near_axis else (px(p["x"]), "middle")
                out.append(text(lx, py(p["y"]) - 10, value, 10.5, INK, anchor, 600))
    if multi:
        # Names sit in the right gutter, level with each series' last point, behind a short key line in the
        # series colour. A series that ends mid-chart then never prints its name across another line.
        gutter = width - right + 10
        ends = [sorted(s["points"], key=lambda p: p["x"])[-1] for s in c["series"]]
        ys = spread([py(p["y"]) + 4 for p in ends], 14)
        for s, p, y in zip(c["series"], ends, ys):
            colour = SERIES[s.get("colour", "gold")]
            value = f' {fmt(p["y"], unit)}' if p.get("label") else ""
            out.append(f'<line x1="{gutter:.1f}" x2="{gutter + 10:.1f}" y1="{y - 4:.1f}" y2="{y - 4:.1f}" stroke="{colour}" stroke-width="2"/>')
            out.append(f'<text x="{gutter + 14:.1f}" y="{y:.1f}" font-size="10.5" font-family="{FONT}" fill="{INK}">'
                       f'<tspan font-weight="600">{esc(s["name"])}</tspan><tspan fill="{INK_2}">{esc(value)}</tspan></text>')
    out.append("</svg>")
    return "".join(out)


def hbar_chart(c: dict) -> str:
    """Horizontal bars, one value each, sorted as given. Bars carry their value at the end."""
    items, unit = c["items"], c.get("unit", "")
    label_w = c.get("label_width", 230)
    row, width = c.get("row", 30), c.get("width", 640)
    height = len(items) * row + 30
    top_value = c.get("x_max") or nice_max(max(i["value"] for i in items))
    span = width - label_w - 70
    out = [f'<svg viewBox="0 0 {width} {height}" role="img" aria-label="{esc(c["title"])}" xmlns="http://www.w3.org/2000/svg">']
    for t in ticks_for(top_value):
        x = label_w + t / top_value * span
        out.append(f'<line x1="{x:.1f}" x2="{x:.1f}" y1="4" y2="{height - 22}" stroke="{GRID}" stroke-width="1"/>')
        out.append(text(x, height - 6, fmt(t, unit), 10, INK_3, "middle", family=MONO))
    for index, item in enumerate(items):
        y = 8 + index * row
        bar_h = row - 12
        w = max(2, item["value"] / top_value * span)
        colour = SERIES[item.get("colour", c.get("colour", "gold"))]
        out.append(text(label_w - 10, y + bar_h / 2 + 4, item["label"], 11, INK, "end"))
        out.append(f'<path d="M{label_w},{y} h{w - 4:.1f} a4,4 0 0 1 4,4 v{bar_h - 8} a4,4 0 0 1 -4,4 h-{w - 4:.1f} z" fill="{colour}"/>')
        out.append(text(label_w + w + 6, y + bar_h / 2 + 4, item.get("display", fmt(item["value"], unit)), 11, INK, "start", 600))
    out.append("</svg>")
    return "".join(out)


def range_chart(c: dict) -> str:
    """Forecast ranges: one row per forecast, a bar from low to high, a dot at the point estimate."""
    items, unit = c["items"], c.get("unit", "")
    label_w, row, width = c.get("label_width", 250), c.get("row", 34), c.get("width", 640)
    height = len(items) * row + 30
    top_value = c.get("x_max") or nice_max(max(i.get("high", i["value"]) for i in items))
    span = width - label_w - 70
    sx = lambda v: label_w + v / top_value * span
    out = [f'<svg viewBox="0 0 {width} {height}" role="img" aria-label="{esc(c["title"])}" xmlns="http://www.w3.org/2000/svg">']
    for t in ticks_for(top_value):
        out.append(f'<line x1="{sx(t):.1f}" x2="{sx(t):.1f}" y1="4" y2="{height - 22}" stroke="{GRID}"/>')
        out.append(text(sx(t), height - 6, fmt(t, unit), 10, INK_3, "middle", family=MONO))
    for index, item in enumerate(items):
        y = 10 + index * row + (row - 12) / 2
        colour = SERIES[item.get("colour", "gold")]
        out.append(text(label_w - 10, y + 4, item["label"], 11, INK, "end"))
        if "low" in item:
            out.append(f'<line x1="{sx(item["low"]):.1f}" x2="{sx(item["high"]):.1f}" y1="{y:.1f}" y2="{y:.1f}" stroke="{colour}" stroke-width="6" stroke-linecap="round" opacity=".35"/>')
        out.append(f'<circle cx="{sx(item["value"]):.1f}" cy="{y:.1f}" r="5" fill="{colour}" stroke="{SURFACE}" stroke-width="2"/>')
        out.append(text(sx(item.get("high", item["value"])) + 10, y + 4, item.get("display", fmt(item["value"], unit)), 11, INK, "start", 600))
    out.append("</svg>")
    return "".join(out)


def stats(c: dict) -> str:
    """Headline numbers. Not a chart: each tile is a figure, a short meaning and its source."""
    tiles = "".join(
        f'<div class="stat"><strong>{esc(t["figure"])}</strong><span>{esc(t["meaning"])}</span><small>{esc(t["source"])}</small></div>'
        for t in c["tiles"])
    return f'<div class="stats">{tiles}</div>'


RENDER = {"line": line_chart, "hbar": hbar_chart, "range": range_chart, "stats": stats}


def figure(chart_id: str, c: dict, number: int) -> str:
    body = RENDER[c["type"]](c)
    if c["type"] == "stats":
        return body
    legend = ""
    if c["type"] == "line" and len(c["series"]) > 1:
        legend = '<p class="legend">' + "".join(
            f'<span><i style="background:{SERIES[s.get("colour", "gold")]}"></i>{esc(s["name"])}</span>' for s in c["series"]) + "</p>"
    note = f'<p class="note">{esc(c["note"])}</p>' if c.get("note") else ""
    return (f'<figure id="fig-{chart_id}"><figcaption><span>Figure {number}</span>{esc(c["title"])}</figcaption>'
            f'{legend}{body}{note}<p class="source">Source: {esc(c["source"])}</p></figure>')


def data_table(chart_id: str, c: dict, number: int) -> str:
    if c["type"] == "stats":
        return ""
    rows = []
    if c["type"] == "line":
        for s in c["series"]:
            for p in sorted(s["points"], key=lambda p: p["x"]):
                rows.append((s["name"], p.get("when", p["x"]), fmt(p["y"], c.get("unit", "")) + (" (forecast)" if p.get("forecast") else "")))
        head = ("Series", c.get("x_label", "Year"), "Value")
    elif c["type"] == "range":
        for i in c["items"]:
            span = f'{fmt(i["low"], c.get("unit", ""))} to {fmt(i["high"], c.get("unit", ""))}' if "low" in i else ""
            rows.append((i["label"], i.get("display", fmt(i["value"], c.get("unit", ""))), span))
        head = ("Forecast", "Point", "Range")
    else:
        for i in c["items"]:
            rows.append((i["label"], i.get("display", fmt(i["value"], c.get("unit", ""))), ""))
        head = ("Item", "Value", "")
    body = "".join("<tr>" + "".join(f"<td>{esc(str(v))}</td>" for v in r if v != "" or head[2]) + "</tr>" for r in rows)
    cols = [h for h in head if h]
    return (f'<section class="data-table"><h4>Figure {number}. {esc(c["title"])}</h4><table><thead><tr>'
            + "".join(f"<th>{h}</th>" for h in cols) + f"</tr></thead><tbody>{body}</tbody></table>"
            f'<p class="source">{esc(c["source"])}</p></section>')


def fonts_css() -> str:
    css = (REPO / "src/app/fonts.css").read_text()
    return css.replace("url(/fonts/", f"url(file://{REPO}/public/fonts/")


def build(pdf: bool = True) -> None:
    charts = json.loads((HERE / "charts.json").read_text())
    template = (HERE / "report.html.tmpl").read_text()
    order = [m for m in re.findall(r"\{\{chart:([a-z0-9-]+)\}\}", template)]
    missing = [m for m in order if m not in charts]
    if missing:
        sys.exit(f"charts.json has no entry for: {', '.join(missing)}")
    numbers, n = {}, 0
    for chart_id in order:
        if charts[chart_id]["type"] != "stats":
            n += 1
            numbers[chart_id] = n
    rendered = template
    for chart_id in order:
        rendered = rendered.replace(f"{{{{chart:{chart_id}}}}}", figure(chart_id, charts[chart_id], numbers.get(chart_id, 0)), 1)
    tables = "".join(data_table(cid, charts[cid], numbers[cid]) for cid in order if cid in numbers)
    rendered = (rendered.replace("{{data-tables}}", tables)
                .replace("{{styles}}", fonts_css() + (HERE / "base.css").read_text()))
    # Matrix scores: {{dots:N}} prints N filled dots out of five, with the number for readers who can't see colour.
    rendered = re.sub(r"\{\{dots:([0-5])\}\}", lambda m: (
        '<span class="dot on"></span>' * int(m[1]) + '<span class="dot"></span>' * (5 - int(m[1]))
        + f' <span class="n">{m[1]}</span>'), rendered)
    out_html = HERE / "report.html"
    out_html.write_text(rendered)
    print(f"wrote {out_html}")
    if pdf:
        out_pdf = HERE.parent / "growth-stack-market-report-2026-12.pdf"
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                        "--virtual-time-budget=4000", f"--print-to-pdf={out_pdf}", out_html.as_uri()],
                       check=True, capture_output=True)
        print(f"wrote {out_pdf}")


ARTICLE_VISUAL = {
    "chart": "landscape",
    "out": "public/articles/growth-stack/products-landscape",
    "kicker": "MARKETING TECHNOLOGY",
    "title": "Products in the Chiefmartec landscape, 2011 to 2026",
    "note": ["In 2026, 1,488 products arrived and 1,367 left.",
             "No landscape was published in 2013 or 2021."],
    "source": "Source: Chiefmartec, Marketing Technology Landscape 2011–2026; State of Martech 2026",
}


def embedded_fonts() -> str:
    """The article shows the visual through <img>, which can't reach the site's fonts, so the SVG carries
    the Latin IBM Plex Sans (variable) and Mono faces it uses."""
    import base64
    faces = [("IBM Plex Sans", "400 600", "26d4368bf94c0ec4-s.p.woff2"), ("IBM Plex Mono", "400", "d3ebbfd689654d3a-s.p.woff2")]
    out = []
    for family, weight, name in faces:
        data = base64.b64encode((REPO / "public/fonts" / name).read_bytes()).decode()
        out.append(f'@font-face{{font-family:"{family}";font-weight:{weight};src:url(data:font/woff2;base64,{data}) format("woff2")}}')
    return "".join(out)


def article_visual() -> None:
    """One report chart as a self-contained card for the article: SVG to show, PNG to save."""
    spec, charts = ARTICLE_VISUAL, json.loads((HERE / "charts.json").read_text())
    c = charts[spec["chart"]]
    width, pad = 720, 36
    chart = RENDER[c["type"]](c)
    cw, ch = c.get("width", 640), c.get("height", 260)
    scale = (width - 2 * pad) / cw
    chart_top = 104
    chart = chart.replace("<svg ", f'<svg x="{pad}" y="{chart_top}" width="{cw * scale:.0f}" height="{ch * scale:.0f}" ', 1)
    y = chart_top + ch * scale + 26
    note = "".join(text(pad, y + i * 19, line, 13, INK_2) for i, line in enumerate(spec["note"]))
    y += len(spec["note"]) * 19 + 10
    height = int(y + 14 + pad - 12)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" '
           f'role="img" aria-label="{esc(spec["title"])}"><title>{esc(spec["title"])}</title>'
           f'<style>{embedded_fonts()}</style>'
           f'<rect width="{width}" height="{height}" rx="18" fill="{SURFACE}"/>'
           + text(pad, pad + 10, spec["kicker"], 11, SERIES["gold"], weight=500, family=MONO, extra='letter-spacing="1.2"')
           + text(pad, pad + 44, spec["title"], 22, INK, weight=600)
           + chart + note
           + text(pad, y + 6, spec["source"], 10.5, INK_3, family=MONO)
           + "</svg>")
    out = REPO / spec["out"]
    out.parent.mkdir(parents=True, exist_ok=True)
    out.with_suffix(".svg").write_text(svg)
    page = HERE / "article-visual.html"
    page.write_text(f'<!doctype html><style>html,body{{margin:0;background:#14120e}}</style>{svg}')
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2",
                    f"--window-size={width},{height}", "--virtual-time-budget=2000",
                    f"--screenshot={out.with_suffix('.png')}", page.as_uri()], check=True, capture_output=True)
    page.unlink()
    print(f"wrote {out.with_suffix('.svg')} and .png ({width}×{height})")


if __name__ == "__main__":
    if "--article-visual" in sys.argv:
        article_visual()
    else:
        build(pdf="--no-pdf" not in sys.argv)
