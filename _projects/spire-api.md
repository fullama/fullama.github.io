---
title: SPIRE API and MCP
order: 4
released: 2026-01
tagline: Programmatic access to SPIRE, VIRE and EIRE for scripts, workflows and AI assistants.
card: A REST API and Model Context Protocol server so code, and assistants like Claude, can query the catalogue directly.
role: Designed and built
visual: terminal
stats:
  - value: "7"
    label: REST endpoints with an OpenAPI spec
  - value: "7"
    label: MCP tools for AI assistants
  - value: "3"
    label: resources behind one interface
stack: [Python, REST, OpenAPI, Model Context Protocol, PostgreSQL]
links:
  - text: API and MCP guide
    url: https://spire.embl.de/api/
  - text: OpenAPI spec
    url: https://spire.embl.de/api/v1/openapi.json
papers: []
---
## The problem

A catalogue of 100,000 samples is only useful if people can find the right ones.
Researchers want to filter by habitat, disease status, taxon or available data from their
own scripts, and increasingly they want to ask an AI assistant instead of writing a query.

## What I built

A REST API over SPIRE, VIRE and EIRE with filters for every curated metadata field, grouped
summaries, taxon search and TSV export, described by an OpenAPI spec. On top of it, a
Model Context Protocol server exposes the same data as tools, so an assistant can answer
“which longitudinal studies of healthy people are in SPIRE?” by querying it directly.
Environments are searched through the microntology vocabulary.
