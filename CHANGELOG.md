# Changelog

All notable changes to **Lintas Web** will be documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and adheres to [Semantic Versioning 2.0.0](https://semver.org/).

## [1.0.0] - 2026-12-21

### Added

- Interactive Swiss Transit Network SVG Map covering 19 Indonesian rail stations across MRT, KRL, LRT, and Kereta Cepat Whoosh.
- Pure deterministic Dijkstra multi-modal route solver comparing Fastest (`tercepat`) vs Cheapest (`termurah`) routes with integer IDR fares and transfer walking penalties, bidirectionally synced to URL query parameters.
- Station departure board (`tabular-nums`, WIB) and accessible 6-car train occupancy visualizer highlighting recommended boarding cars.
- Simulated Kartu Lintas wallet (`localStorage`-persisted via SOLID Repository port), instant Top-Up modal, deterministic local Vector SVG QR Tap-In Pass (`@media print` ticket layout), and trip history table.
- Real-time operational status board for all 4 rail networks and bookmarkable commuter favorite routes with departure reminder toggles.
- OpenAPI 3.1.0 specification (`docs/openapi/transit-network.openapi.yaml`), Zod runtime validation, RFC 9457 error normalization, OWASP CSP/headers, and Technical SEO (`robots.txt`, `sitemap.xml`, Schema.org JSON-LD).
