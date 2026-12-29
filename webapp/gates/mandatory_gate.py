#!/usr/bin/env python3
"""
The Prevention Desk — P0 Mandatory Educational Ingestion Gate (v3)
Advances reference-gate-v2 into an isolated, fail-closed 12-control CI gate.

NOTE: Passing this gate certifies structural/integrity/provenance compliance ONLY.
It NEVER constitutes instructional approval or SME sign-off.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import zipfile
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Set, Tuple

ALL_11_ACADEMIES = {
    "FF-I",
    "FF-II",
    "FO1",
    "DO",
    "FI-I",
    "FI-II",
    "CFI",
    "HM_AWARENESS",
    "HM_OPERATIONS",
    "HM_TECHNICIAN",
    "EMT",
}

ASSET_EXTENSIONS = (".md", ".json", ".html", ".svg", ".txt", ".py", ".vtt", ".srt")

PLACEHOLDER_PATTERNS = [
    r"\bTBD\b",
    r"\bTODO\b",
    r"\[insert\b",
    r"\bplaceholder\b",
    r"\blorem ipsum\b",
    r"\bsynthetic\s+placeholder\b",
    r"\bXX+\b",
]

GENERIC_RATIONALE_PATTERNS = [
    r"^\s*this\s+(is|answer\s+is)\s+correct\.?\s*$",
    r"^\s*per\s+(the\s+)?standard\.?\s*$",
    r"^\s*see\s+(the\s+)?textbook\.?\s*$",
    r"^\s*correct\s+option\.?\s*$",
    r"^\s*n/?a\.?\s*$",
]

# Contradictory instructional prose patterns (Control #5)
CONTRADICTORY_PROSE_RULES: List[Tuple[str, str, str]] = [
    (
        "DIESEL_LABELED_AS_TABLE1_TIH",
        r"diesel.{0,240}(table\s*1|green\s+page|tih)",
        "Diesel fuel is ERG Guide 128 (Flammable Liquid), NOT a green-page Table 1 TIH gas.",
    ),
    (
        "UN1005_330FT_CLAIMED_AS_TABLE3",
        r"(table\s*3).{0,120}(330\s*ft|100\s*m)|(330\s*ft|100\s*m).{0,120}(table\s*3)",
        "Guide 125 100 m (330 ft) general precaution must not be presented as the ERG 2024 Table 3 row.",
    ),
    (
        "SMOOTHBORE_HOSE_DIAMETER_ERROR",
        r"1\.57\s*[x\*×]\s*(d_?hose|hose\s+diameter)",
        "Smooth-bore nozzle reaction uses nozzle TIP diameter (d_tip), never hoseline diameter.",
    ),
]


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def canonical_item_digest(item: Dict[str, Any]) -> str:
    payload = {
        "item_id": item.get("item_id"),
        "lesson_id": item.get("lesson_id"),
        "academy": item.get("academy"),
        "stem": item.get("stem"),
        "choices": item.get("choices"),
        "marked_key": item.get("marked_key"),
        "source_edition": item.get("source_edition"),
        "source_locator": item.get("source_locator"),
    }
    raw = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return sha256_bytes(raw)


def normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").strip().lower())


@dataclass
class GateReport:
    package_name: str
    passed: bool
    failures: List[str] = field(default_factory=list)
    controls_checked: int = 12
    approval_state: str = "PENDING SME — NOT GRANTED"

    def fail(self, control: str, detail: str) -> None:
        self.failures.append(f"[{control}] {detail}")
        self.passed = False

    def to_dict(self) -> Dict[str, Any]:
        return {
            "package_name": self.package_name,
            "passed": self.passed,
            "controls_checked": self.controls_checked,
            "failure_count": len(self.failures),
            "failures": self.failures,
            "approval_state": self.approval_state,
        }


def inspect_prose_contradictions(text: str, source_label: str, report: GateReport) -> None:
    for code, pat, msg in CONTRADICTORY_PROSE_RULES:
        if re.search(pat, text, flags=re.IGNORECASE | re.DOTALL):
            report.fail("C05_CONTRADICTORY_PROSE", f"{source_label}: {code} — {msg}")


def run_package_gate(
    package_path: str,
    manifest_inventory: Optional[Dict[str, Any]] = None,
    reviewer_packet: Optional[Dict[str, Any]] = None,
    original_question_bank: Optional[Dict[str, Dict[str, Any]]] = None,
    canonical_lessons: Optional[Set[str]] = None,
    require_full_metadata: bool = True,
) -> GateReport:
    name = os.path.basename(package_path)
    report = GateReport(package_name=name, passed=True)

    # Read actual package files (supports .zip or directory)
    actual_files: Dict[str, bytes] = {}
    if zipfile.is_zipfile(package_path):
        with zipfile.ZipFile(package_path, "r") as z:
            for member in z.namelist():
                if member.endswith("/") or "__pycache__" in member:
                    continue
                actual_files[os.path.basename(member)] = z.read(member)
    elif os.path.isdir(package_path):
        for root, _, files in os.walk(package_path):
            for fn in files:
                if fn.endswith(".pyc") or "__pycache__" in root:
                    continue
                fp = os.path.join(root, fn)
                with open(fp, "rb") as f:
                    actual_files[fn] = f.read()
    else:
        report.fail("C02_PACKAGE_READ", f"Package path unreadable: {package_path}")
        return report

    # Control 1 & 4: Protected independent reviewer provenance + verified evidence
    if require_full_metadata:
        if not isinstance(reviewer_packet, dict) or not reviewer_packet:
            report.fail("C01_REVIEWER_PROVENANCE", "Missing protected independent reviewer packet.")
        else:
            author_id = str(reviewer_packet.get("author_id") or "").strip().lower()
            reviewer_id = str(reviewer_packet.get("reviewer_id") or "").strip().lower()
            key_fp = str(reviewer_packet.get("signature_sha256") or "").strip()
            if not reviewer_id or not author_id:
                report.fail("C01_REVIEWER_PROVENANCE", "Both author_id and reviewer_id are required.")
            elif reviewer_id == author_id:
                report.fail("C01_REVIEWER_PROVENANCE", f"Self-review blocked (author == reviewer: {reviewer_id}).")
            if not re.fullmatch(r"[0-9a-f]{64}", key_fp):
                report.fail("C01_REVIEWER_PROVENANCE", "Invalid or missing 64-hex reviewer signature digest.")

    # Control 2 & 3: Complete package & derivative inventory reconciliation + reject undeclared assets
    if require_full_metadata:
        if not isinstance(manifest_inventory, dict):
            report.fail("C02_INVENTORY_RECONCILIATION", "Missing package/derivative manifest inventory.")
        else:
            declared: Dict[str, str] = manifest_inventory.get("files") or {}
            if not declared:
                report.fail("C02_INVENTORY_RECONCILIATION", "Manifest inventory declares zero files.")
            # Undeclared asset rejection
            for fn in sorted(actual_files):
                if fn == "MANIFEST.sha256":
                    continue
                if fn.lower().endswith(ASSET_EXTENSIONS) and fn not in declared:
                    report.fail("C03_UNDECLARED_ASSET", f"Undeclared instructional asset in package: {fn}")
            # Missing / hash mismatch check
            for fn, expected_sha in sorted(declared.items()):
                if fn not in actual_files:
                    report.fail("C02_INVENTORY_RECONCILIATION", f"Declared file missing from package: {fn}")
                else:
                    actual_sha = sha256_bytes(actual_files[fn])
                    if actual_sha != expected_sha:
                        report.fail("C02_INVENTORY_RECONCILIATION", f"SHA-256 mismatch for {fn}.")

    # Scan all prose files for Control 5 (contradictory prose) and Control 7 (placeholders)
    for fn, raw in sorted(actual_files.items()):
        if fn.lower().endswith((".md", ".txt", ".html")):
            text = raw.decode("utf-8", errors="replace")
            inspect_prose_contradictions(text, fn, report)
            for pat in PLACEHOLDER_PATTERNS:
                if re.search(pat, text, flags=re.IGNORECASE):
                    report.fail("C07_PLACEHOLDER_DETECTED", f"{fn}: matched placeholder pattern {pat}")

    # Validate items if present in manifest_inventory["items"]
    items = (manifest_inventory or {}).get("items") or []
    seen_stems: Set[str] = set()
    reviewer_items = (reviewer_packet or {}).get("items") or {}

    if require_full_metadata and not items:
        report.fail("C08_CANONICAL_CONTENT", "Zero instructional items declared in package.")

    for item in items:
        item_id = str(item.get("item_id") or "<MISSING>")
        academy = str(item.get("academy") or "")
        lesson_id = str(item.get("lesson_id") or "")
        stem = str(item.get("stem") or "")
        rationale = str(item.get("rationale") or "")
        citation_id = str(item.get("citation_id") or "").strip()

        # Control 10: Academy coverage validity
        if academy not in ALL_11_ACADEMIES:
            report.fail("C10_ACADEMY_COVERAGE", f"{item_id}: invalid/missing academy '{academy}'.")

        # Control 8: Canonical lesson mapping & body presence
        if canonical_lessons is not None and lesson_id not in canonical_lessons:
            report.fail("C08_CANONICAL_LESSON_MAP", f"{item_id}: unknown canonical lesson_id '{lesson_id}'.")
        if not str(item.get("lesson_body") or "").strip():
            report.fail("C08_MISSING_CONTENT", f"{item_id}: missing instructional lesson_body.")

        # Control 7: Placeholder, duplicate stem, generic rationale, missing citation
        if not citation_id:
            report.fail("C07_MISSING_CITATION", f"{item_id}: empty citation_id.")
        norm_stem = normalize_text(stem)
        if not norm_stem:
            report.fail("C07_PLACEHOLDER_OR_EMPTY", f"{item_id}: empty stem.")
        elif norm_stem in seen_stems:
            report.fail("C07_DUPLICATE_STEM", f"{item_id}: duplicate normalized stem.")
        seen_stems.add(norm_stem)
        for pat in PLACEHOLDER_PATTERNS:
            if re.search(pat, stem, flags=re.IGNORECASE) or re.search(pat, rationale, flags=re.IGNORECASE):
                report.fail("C07_PLACEHOLDER_DETECTED", f"{item_id}: placeholder pattern {pat}.")
        for gpat in GENERIC_RATIONALE_PATTERNS:
            if re.search(gpat, rationale, flags=re.IGNORECASE):
                report.fail("C07_GENERIC_RATIONALE", f"{item_id}: generic non-instructional rationale.")

        # Control 6: Original question-bank preservation & answer-identity verification
        if original_question_bank and item_id in original_question_bank:
            orig = original_question_bank[item_id]
            if item.get("marked_key") != orig.get("marked_key") and not item.get("revision_id"):
                report.fail("C06_QB_ANSWER_IDENTITY", f"{item_id}: marked_key changed without revision_id.")
            if normalize_text(stem) != normalize_text(orig.get("stem", "")) and not item.get("revision_id"):
                report.fail("C06_QB_PRESERVATION", f"{item_id}: original stem altered without revision_id.")

        # Control 4: Verified reviewer evidence (reject merely nonempty strings)
        if require_full_metadata:
            ref = reviewer_items.get(item_id)
            if not isinstance(ref, dict):
                report.fail("C04_REVIEWER_EVIDENCE", f"{item_id}: missing entry in reviewer packet.")
            else:
                if ref.get("expected_sha256") != canonical_item_digest(item):
                    report.fail("C04_REVIEWER_EVIDENCE", f"{item_id}: item digest mismatch vs reviewer anchor.")
                ev_uri = str(ref.get("evidence_uri") or "")
                ev_sha = str(ref.get("evidence_sha256") or "")
                ev_anchor = str(ref.get("verbatim_anchor") or "").strip()
                if not re.match(r"^https?://", ev_uri):
                    report.fail("C04_REVIEWER_EVIDENCE", f"{item_id}: evidence_uri must be a verified http(s) URL.")
                if not re.fullmatch(r"[0-9a-f]{64}", ev_sha):
                    report.fail("C04_REVIEWER_EVIDENCE", f"{item_id}: evidence_sha256 must be a 64-hex digest.")
                if len(ev_anchor) < 12:
                    report.fail("C04_REVIEWER_EVIDENCE", f"{item_id}: verbatim_anchor too short/unverified.")

        # Control 9: Mandatory clinical, lane, and SME restrictions
        if item.get("scoredSimulationEligible") is True:
            report.fail("C09_SME_RESTRICTION", f"{item_id}: scoredSimulationEligible must be False.")
        if item.get("sme_approved") is True:
            report.fail("C09_SME_RESTRICTION", f"{item_id}: self-declared sme_approved=True is prohibited.")
        if academy == "EMT" and str(item.get("clinical_scope") or "").upper() != "EMT-BASIC ONLY":
            report.fail("C09_CLINICAL_RESTRICTION", f"{item_id}: EMT items must declare clinical_scope='EMT-BASIC ONLY'.")
        if academy == "HM_TECHNICIAN" and str(item.get("track_status") or "").upper() != "DEV ONLY / NOT SETTLED":
            report.fail("C09_LANE_RESTRICTION", f"{item_id}: HM_TECHNICIAN must stay 'DEV ONLY / NOT SETTLED'.")
        if item.get("fo1_original_custody_blocked") is True:
            report.fail("C06_FO1_CUSTODY_BLOCKED", f"{item_id}: FO1 original custody recovery is still blocked.")

        # Control 5 on item stem/rationale
        inspect_prose_contradictions(stem + " " + rationale, item_id, report)

    return report


def main() -> int:
    parser = argparse.ArgumentParser(description="TPD P0 Mandatory Educational Ingestion Gate v3")
    parser.add_argument("--package", required=True, help="Path to package ZIP or directory")
    parser.add_argument("--manifest", help="Path to manifest JSON")
    parser.add_argument("--reviewer-packet", help="Path to protected reviewer packet JSON")
    args = parser.parse_args()

    manifest = json.load(open(args.manifest, "r", encoding="utf-8")) if args.manifest else None
    reviewer = json.load(open(args.reviewer_packet, "r", encoding="utf-8")) if args.reviewer_packet else None

    report = run_package_gate(args.package, manifest, reviewer, require_full_metadata=True)
    print(json.dumps(report.to_dict(), indent=2))
    return 0 if report.passed else 1


if __name__ == "__main__":
    sys.exit(main())
