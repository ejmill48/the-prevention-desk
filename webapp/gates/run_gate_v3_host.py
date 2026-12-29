#!/usr/bin/env python3
"""
Host driver for the installed Gemini Mandatory Ingestion Gate v3
(webapp/gates/mandatory_gate.py) — Increment 11.

Why this driver exists: Slappy2's independent verdict on Gate v3
(Dec 19, 2026, HOLD) found that the gate's own CLI entrypoint calls
run_package_gate with original_question_bank=None and
canonical_lessons=None, so the bank-preservation (C06) and canonical
lesson-map (C08) controls can NEVER fire from the CLI, and the
reviewer/inventory inputs are caller-supplied (caller-trust). This
driver is the caller-trust correction for the isolated lane:

  - manifest_inventory is derived HOST-SIDE from the package's own
    MANIFEST.sha256 member, parsed by this driver (never from a
    package-supplied manifest JSON, whose hashes the caller could
    simply recompute over tampered bytes); Gate v3 then reconciles
    the declared hashes against the package's actual member bytes,
    so a tampered body fires C02 at this layer too;
  - canonical_lessons is pinned HOST-SIDE from this tree's canonical
    registry (data/canonical/canonical-registry.json);
  - original_question_bank is reconstructed HOST-SIDE from a
    package's own correction ledger (previousCorrectOption + master
    stems) when a ledger is present, so C06 can actually fire;
  - items are normalized HOST-SIDE from the package's lesson bodies
    and JSON banks through one normalizer (the same field spellings
    the content gate accepts);
  - the reviewer packet is an EXTERNAL input only. This driver
    never creates one. Without one, v3 fails C01/C04 and this
    driver reports PROVENANCE: NOT ESTABLISHED — it never reports
    a v3 pass that did not happen.

Failure classification (mechanical, applied to v3's raw failures):
  - SUBSTANTIVE — C02, C03, C05, C06, C07, C09, C10 failures, and
    C08 failures for items that DO carry a lesson mapping in their
    source schema. Any substantive failure rejects at this layer.
  - PROVENANCE_ABSENCE — C01 / C04 failures (no independent
    reviewer packet, or packet entries missing). Recorded, never
    hidden; blocks any claim of independent review, and is the
    standing state of every binding in this DEV_ONLY tree (SME
    0/152). It does not by itself reject at this layer because the
    estate's binding rule has never rested on a v3 reviewer packet
    (151 bindings stand on the content gate + the human binding
    gate); what it blocks is any UPGRADE of state.
  - SCHEMA_ABSENCE — C08 failures for bank items whose source
    schema carries no lesson_id / lesson_body (v3's item schema is
    body-centric; bank items map at academy level in this estate).
    Recorded with counts; the content gate judges bank substance.

Exit: 0 = no substantive failure at this layer; 1 = substantive
failure (fail closed); 2 = driver error (also fail closed at the
wrapper). A JSON report is printed to stdout either way.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import zipfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mandatory_gate import run_package_gate, canonical_item_digest  # noqa: E402

WEBAPP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REGISTRY = os.path.join(WEBAPP, "data", "canonical", "canonical-registry.json")
CODE_RE = re.compile(r"\b([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*)-M\d-L\d{2}\b")

TRACK_TO_ACADEMY = {
    "ff1": "FF-I", "ff2": "FF-II", "fo1": "FO1", "do": "DO",
    "fi1": "FI-I", "fi2": "FI-II", "cfi": "CFI",
    "hm_awareness": "HM_AWARENESS", "hm_operations": "HM_OPERATIONS",
    "hm_technician": "HM_TECHNICIAN", "emt": "EMT",
}


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def read_package(path: str) -> dict:
    """basename -> bytes, mirroring mandatory_gate's own reader."""
    files: dict[str, bytes] = {}
    if zipfile.is_zipfile(path):
        with zipfile.ZipFile(path) as z:
            for member in z.namelist():
                if member.endswith("/") or "__pycache__" in member:
                    continue
                files[os.path.basename(member)] = z.read(member)
    elif os.path.isdir(path):
        for root, _, names in os.walk(path):
            for fn in names:
                if fn.endswith(".pyc") or "__pycache__" in root:
                    continue
                with open(os.path.join(root, fn), "rb") as f:
                    files[fn] = f.read()
    else:
        raise ValueError(f"unreadable package path: {path}")
    return files


def norm_options(opts):
    if isinstance(opts, list):
        return {ch: str(v) for ch, v in zip("ABCD", opts)}
    if isinstance(opts, dict):
        return {str(k).upper(): str(v) for k, v in opts.items()}
    return None


def norm_key(it):
    for field in ("correct", "correctOption", "correct_option", "correctAnswer",
                  "correct_answer", "correct_key", "answer", "key"):
        v = it.get(field)
        if type(v) is int and 0 <= v < 4:
            return "ABCD"[v]
        if isinstance(v, str) and v.strip().upper() in ("A", "B", "C", "D"):
            return v.strip().upper()
    # Numeric key-index spellings (Increment 16): answer_index /
    # correct_index (Session 11 / FO1 banks) and camelCase
    # answerIndex (legacy banks, original-pool layer) — the same
    # bank-own spellings lib/canonical.ts and the content gate
    # accept. type(v) is int excludes bool and non-integer floats:
    # a fractional index identifies no option and stays unkeyed.
    for field in ("answer_index", "correct_index", "answerIndex"):
        v = it.get(field)
        if type(v) is int and 0 <= v < 4:
            return "ABCD"[v]
    return None


def norm_rationale(it):
    r = it.get("rationale") or it.get("explanation")
    if isinstance(r, str) and r.strip():
        return r
    r = it.get("rationales")
    if isinstance(r, str):
        return r
    if isinstance(r, list):
        return " | ".join(x for x in r if isinstance(x, str) and x.strip())
    if isinstance(r, dict):
        return " | ".join(f"{k}: {v}" for k, v in r.items() if isinstance(v, str) and v.strip())
    return ""


def extract_bank_items(parsed):
    """Yield raw item dicts from any array of option-carrying objects."""
    out = []

    def visit(v):
        if isinstance(v, list):
            if v and all(isinstance(e, dict) for e in v):
                # Envelope-shaped banks (recovered / original-pool
                # layers) nest the record under "item"; unwrap for
                # the options test exactly as main() unwraps below,
                # or every envelope bank declares zero items.
                def carries_options(e):
                    it = e.get("item") if isinstance(e.get("item"), dict) else e
                    return bool(norm_options(it.get("options")))
                mapped = [e for e in v if carries_options(e)]
                if len(mapped) >= max(3, len(v) * 0.8):
                    out.extend(mapped)
            for e in v:
                visit(e)
        elif isinstance(v, dict):
            for e in v.values():
                visit(e)

    visit(parsed)
    return out


def extract_ledger_entries(parsed):
    out = []

    def visit(v):
        if isinstance(v, list):
            for e in v:
                visit(e)
        elif isinstance(v, dict):
            if isinstance(v.get("previousCorrectOption"), str) and isinstance(v.get("correctedOption"), str) and (v.get("id") or v.get("itemId")):
                out.append(v)
                return
            for e in v.values():
                visit(e)

    visit(parsed)
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description="Host driver for Gate v3 (host-pinned inputs)")
    ap.add_argument("--package", required=True)
    ap.add_argument("--reviewer-packet", help="External reviewer packet JSON (never fabricated by this driver)")
    ap.add_argument("--emit-items", help="Write the host-normalized items + digests JSON here (for an independent reviewer to anchor a packet to)")
    args = ap.parse_args()

    with open(REGISTRY, encoding="utf-8") as f:
        registry = json.load(f)
    lessons = {l["lessonId"]: l for l in registry["lessons"]}
    canonical_lessons = set(lessons)

    try:
        files = read_package(args.package)
    except Exception as e:  # fail closed
        print(json.dumps({"driver_error": str(e), "substantive_failures": [f"DRIVER_ERROR {e}"]}, indent=2))
        return 2

    # Declared inventory = the package's own MANIFEST.sha256, parsed
    # host-side. v3 reconciles these declared hashes against the
    # package's actual member bytes (C02/C03). Absent manifest ->
    # empty declaration, and v3 fails closed on it.
    declared: dict[str, str] = {}
    manifest_raw = files.get("MANIFEST.sha256")
    if manifest_raw is not None:
        for line in manifest_raw.decode("utf-8", errors="replace").splitlines():
            m = re.match(r"^([0-9a-f]{64})\s+\*?(.+)$", line.strip())
            if m:
                declared[os.path.basename(m.group(2).strip())] = m.group(1)
    inventory = {"files": declared}

    items = []
    schema_absent_ids: set[str] = set()
    ledger_entries = []
    master_stems: dict[str, str] = {}

    for fn, raw in sorted(files.items()):
        lower = fn.lower()
        if lower.endswith(".md"):
            text = raw.decode("utf-8", errors="replace")
            m = CODE_RE.search(fn) or CODE_RE.search(text)
            if m and m.group(0) in lessons and re.search(r"learning objectives|core instructional|## objectives", text, re.I):
                code = m.group(0)
                les = lessons[code]
                academy = TRACK_TO_ACADEMY.get(les["trackId"], "")
                item = {
                    "item_id": code,
                    "lesson_id": code,
                    "academy": academy,
                    "stem": les["title"],
                    "choices": None,
                    "marked_key": None,
                    "rationale": "",
                    "citation_id": les.get("authorityPin") or "",
                    "source_edition": les.get("authorityPin") or "",
                    "source_locator": fn,
                    "lesson_body": text,
                    "scoredSimulationEligible": False,
                    "sme_approved": False,
                }
                if academy == "EMT":
                    item["clinical_scope"] = "EMT-BASIC ONLY"
                if academy == "HM_TECHNICIAN":
                    item["track_status"] = "DEV ONLY / NOT SETTLED"
                items.append(item)
        elif lower.endswith(".json") and fn != "submission.json":
            try:
                parsed = json.loads(raw.decode("utf-8", errors="replace"))
            except Exception:
                continue
            ledger_entries.extend(extract_ledger_entries(parsed))
            for raw_item in extract_bank_items(parsed):
                it = raw_item.get("item") if isinstance(raw_item.get("item"), dict) else raw_item
                item_id = str(it.get("id") or it.get("itemId") or "<unnamed>")
                stem = str(it.get("stem") or it.get("question") or it.get("title") or "")
                master_stems[item_id] = stem
                lesson_id = it.get("lessonId") or it.get("lesson_id")
                # Academy identity (Increment 16): envelope banks
                # carry the trackId on the envelope (academy: "ff2")
                # and legacy payloads carry it as cert; both are the
                # record's own identity, mapped host-side. Without
                # this every envelope-bank item fails C10 on a
                # normalizer gap, not on substance.
                academy_raw = str(it.get("academy") or raw_item.get("academy") or it.get("cert") or "")
                academy = (
                    academy_raw
                    if academy_raw in TRACK_TO_ACADEMY.values()
                    else TRACK_TO_ACADEMY.get(academy_raw, "")
                )
                item = {
                    "item_id": item_id,
                    "lesson_id": str(lesson_id) if lesson_id else "",
                    "academy": academy,
                    "stem": stem,
                    "choices": norm_options(it.get("options")),
                    "marked_key": norm_key(it),
                    "rationale": norm_rationale(it),
                    "citation_id": str(it.get("citation") or it.get("reference") or it.get("source") or it.get("sourceEdition") or it.get("domain") or ""),
                    "source_edition": str(it.get("sourceEdition") or it.get("domain") or it.get("provenance") or ""),
                    "source_locator": fn,
                    "lesson_body": str(it.get("lesson_body") or it.get("lessonBody") or ""),
                    "scoredSimulationEligible": it.get("scoredSimulationEligible") is True,
                    "sme_approved": it.get("sme_approved") is True or it.get("smeApproved") is True,
                }
                if not lesson_id or not item["lesson_body"]:
                    schema_absent_ids.add(item_id)
                items.append(item)

    # Host-side original bank from the package's own correction ledger.
    original_bank = None
    if ledger_entries:
        original_bank = {}
        ledger_ids = set()
        for e in ledger_entries:
            eid = str(e.get("id") or e.get("itemId"))
            ledger_ids.add(eid)
            original_bank[eid] = {
                "marked_key": str(e["previousCorrectOption"]).strip().upper(),
                "stem": master_stems.get(eid, ""),
            }
        for item in items:
            if item["item_id"] in ledger_ids:
                item["revision_id"] = "correction-ledger"

    inventory["items"] = items

    reviewer = None
    if args.reviewer_packet:
        with open(args.reviewer_packet, encoding="utf-8") as f:
            reviewer = json.load(f)

    report = run_package_gate(
        args.package,
        manifest_inventory=inventory,
        reviewer_packet=reviewer,
        original_question_bank=original_bank,
        canonical_lessons=canonical_lessons,
        require_full_metadata=True,
    )
    raw = report.to_dict()

    substantive, provenance_absence, schema_absence = [], [], []
    for failure in raw["failures"]:
        m = re.match(r"\[(C\d+)", failure)
        control = m.group(1) if m else ""
        if control in ("C01", "C04"):
            provenance_absence.append(failure)
        elif control == "C08" and any(sid in failure for sid in schema_absent_ids):
            schema_absence.append(failure)
        elif control == "C08" and ("Zero instructional items" in failure and not items):
            schema_absence.append(failure)
        else:
            substantive.append(failure)

    if args.emit_items:
        emit = {
            "package": os.path.basename(args.package),
            "note": "Host-normalized items + canonical digests, emitted for an INDEPENDENT reviewer to anchor a reviewer packet to. This file is not a reviewer packet and establishes no provenance by itself.",
            "items": [
                {"item_id": it["item_id"], "expected_sha256": canonical_item_digest(it)}
                for it in items
            ],
        }
        with open(args.emit_items, "w", encoding="utf-8") as f:
            json.dump(emit, f, indent=2)

    out = {
        "gate": "mandatory_gate_v3 (host driver, Increment 11)",
        "package_name": raw["package_name"],
        "v3_raw_passed": raw["passed"],
        "v3_raw_failure_count": raw["failure_count"],
        "items_declared": len(items),
        "provenance_established": bool(reviewer) and not provenance_absence,
        "substantive_failures": substantive,
        "provenance_absence": provenance_absence,
        "schema_absence": schema_absence,
        "approval_state": raw["approval_state"],
    }
    print(json.dumps(out, indent=2))
    return 1 if substantive else 0


if __name__ == "__main__":
    sys.exit(main())
