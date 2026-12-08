---
title: GUNC
order: 5
released: 2021-06
tagline: Detects chimeric genomes that other quality checks miss.
card: Found that 15–30% of “high-quality” metagenome-assembled genomes were undetected chimeras.
role: Co-first author and maintainer
visual: chimera
stats:
  - value: "15–30%"
    label: of pre-filtered MAGs were chimeras
  - value: "5.7%"
    label: of GenBank genomes affected
  - value: "270+"
    label: citations
stack: [Python, Bioconda, PyPI, DIAMOND]
links:
  - text: GUNC code
    url: https://github.com/grp-bork/gunc
  - text: Documentation
    url: https://grp-bork.embl-community.io/gunc/
  - text: GUNC paper
    url: https://doi.org/10.1186/s13059-021-02393-0
papers: [10.1186/s13059-021-02393-0]
---
## The problem

Genome quality tools estimate completeness and contamination from marker genes, so a
genome stitched together from two organisms can pass as high quality. Those chimeras then
spread into reference databases and downstream studies.

## What I built

GUNC (the Genome UNClutterer) uses a genome’s full complement of genes to check whether
each contig comes from the same lineage, and scores how mixed the genome is. Applied to
public data it estimated that 5.7% of GenBank genomes, 5.2% of RefSeq and 15–30% of
pre-filtered “high-quality” metagenome-assembled genomes were undetected chimeras.
