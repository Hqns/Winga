# WINGMAN OS v2 — LIQUID GLASS & 3D MORPHISM DESIGN SPECIFICATION (DESIGN.md)

This document is the authoritative design contract for Wingman OS. Every component, surface, and interaction strictly conforms to these rules.

---

## 1. IDENTITY & AESTHETIC CONSTITUTION

* **Identity**: Modern, ultra-premium relationship intelligence console with liquid glassmorphic architecture, interactive 3D physics, and ethereal ambient mesh glow.
* **Liquid Glass Philosophy**: Surfaces are treated as frosted optical crystal with deep backdrop filters (`backdrop-blur-2xl`), multi-layered specular edge shine (`border-white/15`, `inset 0 1px 1px rgba(255,255,255,0.3)`), and subtle depth insets for interactive elements.
* **Interactive 3D Depth**: Primary interactive cards (Advice Matrix, Operative Dossier) utilize `Glass3DCard` physics: mouse-driven perspective tilt with cursor-following specular glare reflections and Z-axis element elevation.
* **Ambient Mesh Aurora**: Dynamic floating gradient orbs softly pulse and drift in the background, shining organically through the translucent glass layers.

---

## 2. LIQUID GLASS TOKENS & SYSTEM RECIPES

### Core Surface Recipes
* **L0 Ambient Base**: `#07090e` deep obsidian canvas with animated radial gradient orbs.
* **L1 Glass Panel**: `bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]`.
* **L2 Elevated Glass**: `bg-white/[0.07] backdrop-blur-3xl border border-white/20 rounded-3xl shadow-[0_16px_48px_0_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.3)]`.
* **L3 Neumorphic Inset**: `bg-black/30 backdrop-blur-xl border border-white/12 rounded-xl shadow-[inset_1px_1px_4px_rgba(0,0,0,0.4),inset_-1px_-1px_2px_rgba(255,255,255,0.05)]`.
* **Primary Luminous Action**: `bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-400 hover:from-sky-300 text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.35)] active:scale-[0.98]`.

---

## 3. TYPOGRAPHY SYSTEM

* **Primary Font**: `Plus Jakarta Sans` / modern sans-serif for interface headings, controls, and reading copy.
* **Mono Font**: `JetBrains Mono` for timers, version numbers, quotas, and tabular numerics.
* **Weights**: 400 (regular), 500 (medium), 600 (semibold), 700 (bold).
* **Tabular Numerics**: `font-variant-numeric: tabular-nums` enforced on timers, percentages, and counters.

---

## 4. 3D INTERACTION & MOTION SPECIFICATION

* **3D Mouse Tilt (`Glass3DCard`)**: Calculates cursor delta relative to center point $\pm 12^\circ$ tilt with dynamic specular reflection.
* **Micro-interactions**: 120ms spring transitions for button presses and copy confirms.
* **Ambient Aurora Drift**: Ethereal $18\text{s}$–$22\text{s}$ slow float for ambient orbs.
* **Spring Physics**: Modals and cards resolve with `spring(stiffness: 320, damping: 30)`.

---

## 5. PALETTE & THEMES (6 CURATED EXPERIENCES)

1. **Midnight Cyan (Default)**: Ice sky blue (`#38bdf8`), royal violet, and deep obsidian glass.
2. **Velvet Rose (`lust`)**: Crimson rose (`#f43f5e`), fuchsia, and smoked glass.
3. **Neon Aurora (`neon`)**: Emerald green (`#10b981`), electric cyan, and deep teal glass.
4. **Smoked Quartz (`stealth`)**: Sleek platinum slate (`#94a3b8`) and monochromatic crystal.
5. **Prismatic (`cyberpunk`)**: Hot pink (`#ec4899`), amber yellow, and electric blue glass.
6. **Crystal Ice (`glassmorphism`)**: Pure luminous indigo (`#818cf8`), frost violet, and cyan ice.
