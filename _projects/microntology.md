---
title: microntology
order: 6
released: 2026-06
tagline: A controlled vocabulary for describing where microbes live.
card: 148 habitat terms and curated annotations for 305,626 metagenomes. It powers environment search across SPIRE.
role: First author
visual: terms
stats:
  - value: "148"
    label: habitat and lifestyle terms
  - value: "305,626"
    label: metagenomes annotated
stack: [Python, Zenodo, GitHub]
links:
  - text: Code
    url: https://github.com/grp-schmidt/microntology
  - text: Annotations on Zenodo
    url: https://doi.org/10.5281/zenodo.18164252
  - text: microntology paper
    url: https://doi.org/10.1093/bioinformatics/btag343
papers: [10.1093/bioinformatics/btag343]
---
## The problem

Comparing microbiomes across studies depends on knowing what each sample is, but public
metadata describe habitats in free text, inconsistently and often not at all.

## What I built

microntology is a pragmatic vocabulary of 148 terms arranged in hierarchies, so a sample
from the human intestine also counts as digestive tract, mammalian host and host-associated.
We curated annotations for 305,626 public metagenomes, and the terms drive environment
search in SPIRE and its API.
