"""Figures for the paper, from research/results/*.  Run: python research/eval/make-figures.py"""
import csv
import json
import os

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "results")
FIG = os.path.join(ROOT, "figures")
os.makedirs(FIG, exist_ok=True)

# Reference categorical palette (validated slots, fixed order) + text inks
S = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2"]
INK, INK2, GRID = "#191919", "#666666", "#e6e6e6"
plt.rcParams.update({
    "font.family": "Times New Roman", "font.size": 9, "axes.edgecolor": INK2, "axes.labelcolor": INK,
    "xtick.color": INK2, "ytick.color": INK2, "axes.spines.top": False, "axes.spines.right": False,
    "axes.grid": True, "grid.color": GRID, "grid.linewidth": 0.6, "legend.frameon": False,
    "savefig.dpi": 300, "savefig.bbox": "tight",
})

with open(os.path.join(RES, "results.json"), encoding="utf-8") as f:
    R = json.load(f)


def save(fig, name):
    fig.savefig(os.path.join(FIG, name))
    plt.close(fig)


# ---------- Fig. 1: architecture ----------
fig, ax = plt.subplots(figsize=(7.2, 3.1))
ax.axis("off")
ax.set_xlim(0, 100)
ax.set_ylim(0, 44)


def box(x, y, w, h, text, color, bold=False):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.4,rounding_size=1.2", fc=color + "22", ec=color, lw=1.1))
    ax.text(x + w / 2, y + h / 2, text, ha="center", va="center", fontsize=7.6, color=INK, weight="bold" if bold else "normal", wrap=True)


def arrow(x1, y1, x2, y2, label=None, dy=1.2):
    ax.annotate("", xy=(x2, y2), xytext=(x1, y1), arrowprops=dict(arrowstyle="-|>", color=INK2, lw=0.9))
    if label:
        ax.text((x1 + x2) / 2, (y1 + y2) / 2 + dy, label, ha="center", va="bottom", fontsize=6.6, color=INK2)


box(1, 30, 15, 9, "Website user\n(/deen-ai)", S[0])
box(1, 17, 15, 9, "Mobile app user\n(/api/v1, API key)", S[0])
box(22, 23.5, 15, 9, "Normalise Bangla\nfold spelling, stem,\nsynonyms", S[6])
box(41.5, 23.5, 19, 9, "Own AI, version N\nTF-IDF: words, pairs,\nletter 3-grams", S[2], True)
box(65, 30, 15, 9, "Coverage guard\nscore, cover,\ncover-back", S[3])
box(85, 33, 14, 7, "Answer from\nreviewed Q&A", S[5])
box(85, 20, 14, 8, "Outside LLM\n(Gemini / GPT /\nClaude / random)", S[1])
box(43, 3, 16, 9, "Deen AI Q&A store\n(MongoDB)", S[4])
box(65, 3, 15, 9, "Admin review\napprove, correct,\nreject", S[4])
box(21, 3, 17, 9, "Train button\nbuilds version N+1", S[2], True)
arrow(16, 34.5, 22, 30)
arrow(16, 21.5, 22, 26)
arrow(37, 28, 41.5, 28)
arrow(60.5, 28, 65, 33)
arrow(80, 36.5, 85, 36.5, "pass", 0.6)
arrow(80, 31, 85, 25, "fail", -3.2)
arrow(92, 20, 59, 9.5, "saved", 0.3)
ax.text(92, 17.8, "follow-up questions\ngo straight here", ha="center", va="top", fontsize=6.2, color=INK2)
arrow(59, 7.5, 65, 7.5)
arrow(65, 5.0, 59, 5.0)
arrow(43, 7.5, 38, 7.5)
arrow(29.5, 12, 47, 23.5)
ax.text(33.5, 17.5, "build index", fontsize=6.6, color=INK2, rotation=30)
save(fig, "fig1_architecture.png")

# ---------- Fig. 2: risk-coverage ----------
pts = {}
with open(os.path.join(RES, "risk_coverage.csv"), encoding="utf-8") as f:
    for row in csv.DictReader(f):
        pts.setdefault(row["method"], []).append((float(row["coverage"]), int(row["wrong"])))
order = ["Word TF-IDF", "BM25", "Char 3-gram TF-IDF", "Proposed (score only, no guard)", "Proposed (with coverage guard)"]
colors = {order[0]: S[1], order[1]: S[3], order[2]: S[6], order[3]: S[2], order[4]: S[0]}
fig, ax = plt.subplots(figsize=(3.5, 2.6))
for name in order:
    xs = [p[0] * 100 for p in pts[name]]
    ys = [p[1] for p in pts[name]]
    ax.plot(xs, ys, color=colors[name], lw=2 if "with" in name else 1.4, label=name.replace("Proposed", "Ours"))
for name, marker in [("strict", "o"), ("balanced", "s"), ("loose", "^")]:
    p = R["presetResults"][name]
    wrong = round(p["wrongShareAll"] * p["n"])
    ax.plot(p["coverage"] * 100, wrong, marker, ms=6, mfc=S[0], mec="white", mew=1.2, zorder=5)
    off = {"strict": (-10, -13), "balanced": (2, -13), "loose": (4, 6)}[name]
    ax.annotate(name, (p["coverage"] * 100, wrong), textcoords="offset points", xytext=off, fontsize=7, color=INK)
ax.set_xlim(0, 100)
ax.set_ylim(-4, 40)
ax.set_xlabel("Held-out questions answered correctly (%)")
ax.set_ylabel("Wrong answers (of 246 queries)")
ax.legend(fontsize=6.6, loc="upper left")
save(fig, "fig2_risk_coverage.png")

# ---------- Fig. 3: presets ----------
P = R["presetResults"]
names = ["strict", "balanced", "loose", "balanced, no guard"]
labels = ["Strict", "Balanced", "Loose", "Balanced,\nno guard"]
series = [("coverage", "Clean held-out answered", S[0]), ("noisyCoverage", "Noisy held-out answered", S[2]), ("falseAnswerNeg", "Negatives wrongly answered", S[1])]
fig, ax = plt.subplots(figsize=(3.5, 2.5))
w = 0.26
for i, (key, lab, col) in enumerate(series):
    xs = [k + (i - 1) * w for k in range(len(names))]
    vals = [P[n][key] * 100 for n in names]
    ax.bar(xs, vals, width=w - 0.03, color=col, label=lab)
    for x, v in zip(xs, vals):
        ax.text(x, v + 1, f"{v:.0f}", ha="center", fontsize=6.4, color=INK)
ax.set_xticks(range(len(names)))
ax.set_xticklabels(labels)
ax.set_ylabel("%")
ax.set_ylim(0, 70)
ax.grid(axis="x", visible=False)
ax.legend(fontsize=6.6, loc="upper left")
save(fig, "fig3_presets.png")

# ---------- Fig. 4: versions ----------
V = R["versions"]
fig, ax = plt.subplots(figsize=(3.5, 2.4))
xs = [v["version"] for v in V]
ax.plot(xs, [v["coverage"] * 100 for v in V], "-o", color=S[0], lw=2, ms=5, label="Clean held-out answered")
ax.plot(xs, [v["noisyCoverage"] * 100 for v in V], "-o", color=S[2], lw=2, ms=5, label="Noisy held-out answered")
ax.plot(xs, [v["falseAnswerNeg"] * 100 for v in V], "-o", color=S[1], lw=2, ms=5, label="Negatives wrongly answered")
for x, v in zip(xs, V):
    ax.annotate(f"{v['topics']} topics", (x, v["coverage"] * 100), textcoords="offset points", xytext=(0, 7), ha="center", fontsize=6.6, color=INK2)
ax.set_ylim(-2, 40)
ax.set_xlim(-0.35, 3.35)
ax.set_ylabel("%")
ax.set_xlabel("Trained version")
ax.legend(fontsize=6.6, loc="upper left")
save(fig, "fig4_versions.png")

# ---------- Fig. 5: scale ----------
SC = R["scale"]
fig, ax = plt.subplots(figsize=(3.5, 2.3))
ax.plot([s["entries"] for s in SC], [s["queryMs"] for s in SC], "-o", color=S[0], lw=2, ms=5)
for s in SC:
    ax.annotate(f"{s['queryMs']:.2f} ms", (s["entries"], s["queryMs"]), textcoords="offset points", xytext=(4, -10), fontsize=6.6, color=INK2)
ax.set_xlabel("Knowledge-base entries")
ax.set_ylabel("Time per question (ms)")
ax.set_ylim(0, max(s["queryMs"] for s in SC) * 1.3)
save(fig, "fig5_scale.png")
print("figures written to", FIG)
