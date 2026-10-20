# LS Expedite — Option B Sample PDFs — BUILD REPORT — 2026-10-17

**Status: BUILT + SCANNED CLEAN. Prepared materials only — nothing sent anywhere.**

Built per the Expedite Packet §2, Option B (`hidden_files/LS Expedite Reply Packet - DRAFT - 2026-10-17.md`).

## Files built (this folder)

| File | Pages | Size | Content |
|---|---|---|---|
| Prevention-Desk-Sample-Fire-Inspector-II.pdf | 6 | 43,399 B | 15-Q free sample, ICC Fire Inspector II |
| Prevention-Desk-Sample-NREMT-EMT.pdf | 7 | 48,196 B | 15-Q free sample, NREMT EMT |
| Prevention-Desk-Sample-Firefighter-I.pdf | 6 | 45,480 B | 15-Q free sample, Firefighter I |
| Prevention-Desk-One-Pager.pdf | 2 | 33,916 B | Catalog one-pager, content as-is |

Combined: 170,991 B — well under any email attachment limit.

## Sources (only these — nothing else)

- Sample questions: the shipped free samples embedded in `files/site/fi2.html` (`spfi2Q`), `files/site/emt.html` (`spemtQ`), `files/site/ff1.html` (`spff1Q`) — parsed as JSON, 15 questions each, fields domain / stem / options / answerIndex / why / citation. No pack masters, no bank files, no held content touched.
- One-pager content: body of `files/site/one-pager.html` as-is (print-button line dropped; emoji glyph dropped for print fonts).
- Brand: `files/brand/logo-mark.png` header + name "The Prevention Desk" + tagline "Built by professionals. Backed by the code." Palette ember #B3271E / ink #22262A / paper #F7F4EE / amber #E39B2D. Footer on every page: thepreventiondesk.com · HereToHelp@thepreventiondesk.com. Each question prints with its correct answer, rationale ("Why:"), and a CODE CHECK citation line — the product's teaching style, as shipped.
- Tooling note: no print-to-PDF engine exists on this VM (no Chromium/WeasyPrint), so PDFs were laid out programmatically (ReportLab) with the brand treatment above; content is verbatim from the sources. Page 1 of the EMT sample was render-checked visually — clean.

## Contamination gate (fail-closed) — results

Method: `pdftotext` on each finished PDF; pattern scan of the extracted text; plus a completeness diff (every source stem / rationale / citation checked present in the PDF text).

Mandated patterns scanned: ⚠️ · VERIFY · DRAFT · TEI-PILOT · RESERVE · Assembly · W1- · F1W- · "Eric" · "Miller" · "5431" · "Marysville" · "Granite Falls" · Coordinator · Webapp Lead · hidden_files.

| File | Mandated-pattern hits | Questions | "Correct answer:" blocks | CODE CHECK lines |
|---|---|---|---|---|
| Fire Inspector II sample | **0** | 15 of 15 | 15 | 15 |
| NREMT EMT sample | **0** | 15 of 15 | 15 | 15 |
| Firefighter I sample | **0** | 15 of 15 | 15 | 15 |
| One-Pager | **0** | — (catalog document) | — | — |

Completeness: all 15 stems + rationales + citations present in each sample PDF — missing: NONE.

Adjudicated non-hits (extra probe words, not gate patterns): the one-pager's own approved line "no guaranteed-pass claims" (an anti-guarantee disclaimer, content as-is) and one shipped FF-I rationale using the verb "guarantees" about a mayday call ("Silence is the one choice that guarantees a slower rescue") — ordinary English inside shipped sample content, not a pass-guarantee claim. No personal name, no address of any kind, no internal jargon in any file.

## Send readiness

These four PDFs are the attachments the draft reply in the Expedite Packet §3 names. Per the packet's §4 checklist the reply still waits on: domain live (sitting step ⑤) or Eric explicitly accepting the parking-page risk, and Eric's approval of the draft. Nothing here has been sent.
