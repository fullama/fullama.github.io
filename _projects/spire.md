---
title: SPIRE
order: 2
released: 2023-11
tagline: A searchable, planetary-scale microbiome resource built from 99,146 public metagenomes.
card: Every public metagenome we could process, assembled the same way and searchable by habitat, place and taxonomy.
role: Co-first author; co-led the build
visual: atlas
map: all
stats:
  - value: "99,146"
    label: metagenomes from 739 studies
  - value: "16 Tbp"
    label: total assembly
  - value: "1.16M"
    label: new metagenome-assembled genomes
  - value: "35B"
    label: predicted proteins
stack: [Nextflow, SLURM HPC, PostgreSQL, Python, REST API, Web]
links:
  - text: spire.embl.de
    url: https://spire.embl.de/
  - text: EIRE (eukaryotes)
    url: https://spire.embl.de/eire/
  - text: SPIRE paper
    url: https://doi.org/10.1093/nar/gkad943
papers: [10.1093/nar/gkad943, 10.1093/nar/gkaf1118, 10.1038/s41564-026-02314-6]
---
## The problem

Metagenomic data accumulate in public archives far faster than anyone can analyse them,
and what has been analysed is siloed by study, data type and environment. Comparing a soil
sample with a gut sample usually means reprocessing both.

## What I built

SPIRE processes public metagenomes consistently, from assembly through gene prediction,
binning and annotation, and joins them with manually curated sample metadata. The 1.16
million new genomes form 92,134 new species-level clusters, most of them unclassified by
current tools.

SPIRE has since grown viral (VIRE) and eukaryotic (EIRE) layers, and a public API and MCP
server. The map below shows every sampling site with coordinates.
