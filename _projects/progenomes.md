---
title: proGenomes
order: 1
released: 2022-11
tagline: Nearly 2 million bacterial and archaeal genomes, quality-checked and annotated the same way.
card: The reference genome collection behind SPIRE, grown 23-fold across the two versions I led.
role: First author, proGenomes3 and proGenomes4
visual: growth
stats:
  - value: "~2M"
    label: high-quality genomes
  - value: "7B+"
    label: genes annotated
  - value: "32,887"
    label: species with pan-genomes
  - value: "23×"
    label: growth since v2
stack: [Python, SLURM HPC, antiSMASH, Command-line interface, Web]
links:
  - text: progenomes.embl.de
    url: https://progenomes.embl.de/
  - text: proGenomes4 paper
    url: https://doi.org/10.1093/nar/gkaf1208
papers: [10.1093/nar/gkaf1208, 10.1093/nar/gkac1078]
---
## The problem

Public microbial genomes are growing exponentially, but they arrive with uneven quality
and inconsistent annotation. Comparing genomes annotated by different tools, or including
contaminated assemblies, quietly breaks comparative studies.

## What I built

proGenomes puts every genome through the same quality assessment and the same annotation
workflows: function, taxonomy, mobile genetic elements and biosynthetic gene clusters.
Genomes are grouped into species with precomputed pan-genomes and habitat annotations.

I led versions 3 and 4 as first author, taking the resource from 87,000 genomes in
proGenomes2 to 907,388 in proGenomes3 and nearly 2 million in proGenomes4, and adding a
command-line interface for programmatic access.
