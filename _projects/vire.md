---
title: VIRE
order: 3
released: 2025-11
tagline: Over 1.7 million viral genomes recovered from more than 100,000 public metagenomes.
card: The viral layer of SPIRE, with host predictions and the environmental context of every sample.
role: Co-first author
visual: atlas
map: viruses
stats:
  - value: "1.7M+"
    label: viral genomes
  - value: "100k+"
    label: metagenomes
  - value: "89M+"
    label: viral genes
  - value: "57,778"
    label: mapped samples with viruses
stack: [Nextflow, SLURM HPC, geNomad, CheckV, PostgreSQL, Web]
links:
  - text: vire.embl.de
    url: https://vire.embl.de/
  - text: VIRE paper
    url: https://doi.org/10.1093/nar/gkaf1225
papers: [10.1093/nar/gkaf1225]
---
## The problem

Viruses are the most abundant biological entities on Earth, yet most of their diversity
has never been catalogued, and viral sequences in metagenomes are usually discarded.

## What I built

VIRE runs a unified viral pipeline over SPIRE’s metagenomes: viral genomes are assembled
and assessed for completeness, classified, and given lifestyle and CRISPR-based host
predictions. Because it sits inside SPIRE, every virus links back to the metagenome, the
genomes and the environmental metadata it came from.
