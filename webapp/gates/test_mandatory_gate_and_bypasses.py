import json
import os
import tempfile
import unittest
import zipfile
from mandatory_gate import (
    ALL_11_ACADEMIES,
    canonical_item_digest,
    run_package_gate,
    sha256_bytes,
)

OUT_DIR = "/working_dir/c_130bc9095cb7b1a4/artifacts/file_generation/ttl=63d/output"


def make_valid_bundle(academy="FI-I", lesson_id="FI1-M2-L01", item_id="SUPP-TEST-001"):
    extra = {}
    if academy == "EMT":
        extra["clinical_scope"] = "EMT-BASIC ONLY"
    if academy == "HM_TECHNICIAN":
        extra["track_status"] = "DEV ONLY / NOT SETTLED"
    item = {
        "item_id": item_id,
        "academy": academy,
        "lesson_id": lesson_id,
        "lesson_body": "Complete eleven-section instructional content verified structurally.",
        "stem": f"For {academy}, what operational requirement applies under the governing standard?",
        "choices": {"A": "Option A", "B": "Option B", "C": "Option C", "D": "Option D"},
        "marked_key": "B",
        "rationale": "Choice B directly satisfies the cited section and operational safety boundary.",
        "source_edition": "2021 IFC",
        "source_locator": "Section 315.3.1",
        "citation_id": f"REF-{academy}-001",
        "scoredSimulationEligible": False,
        "sme_approved": False,
        **extra,
    }
    file_bytes = json.dumps(item, indent=2).encode("utf-8")
    manifest = {
        "files": {"lesson.json": sha256_bytes(file_bytes)},
        "items": [item],
    }
    reviewer = {
        "author_id": "gemini-author",
        "reviewer_id": "slappy2-independent-qa",
        "signature_sha256": "a" * 64,
        "items": {
            item_id: {
                "expected_sha256": canonical_item_digest(item),
                "evidence_uri": "https://www.phmsa.dot.gov/sites/phmsa.dot.gov/files/2024-04/ERG2024-Eng-Web-a.pdf",
                "evidence_sha256": "b" * 64,
                "verbatim_anchor": "Initial Isolation and Protective Action Distances",
            }
        },
    }
    return file_bytes, manifest, reviewer, item


def write_zip(path, files_dict):
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for fn, data in files_dict.items():
            z.writestr(fn, data)


class TestMandatoryGateV3(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()

    def tearDown(self):
        self.tmp.cleanup()

    def _pkg(self, files_dict):
        zp = os.path.join(self.tmp.name, "pkg.zip")
        write_zip(zp, files_dict)
        return zp

    # --- Positive regression across ALL 11 academies ---
    def test_all_11_academies_pass_structural_gate_pending_sme(self):
        for idx, academy in enumerate(sorted(ALL_11_ACADEMIES)):
            lid = f"{academy}-M1-L01"
            iid = f"SUPP-{academy}-{idx:03d}"
            fb, mf, rv, _ = make_valid_bundle(academy=academy, lesson_id=lid, item_id=iid)
            rep = run_package_gate(
                self._pkg({"lesson.json": fb}),
                manifest_inventory=mf,
                reviewer_packet=rv,
                canonical_lessons={lid},
            )
            self.assertTrue(rep.passed, f"{academy} failed unexpectedly: {rep.failures}")
            self.assertEqual(rep.approval_state, "PENDING SME — NOT GRANTED")

    # --- Mandatory Negative Fixtures (Real Staged Archives) ---
    def test_negative_fixture_original_advexp01_fails(self):
        p = os.path.join(OUT_DIR, "TPD_AdvExp01_HMAwareness_Labs_Calcs_Instructor_20261219.zip")
        self.assertTrue(os.path.exists(p))
        rep = run_package_gate(p, manifest_inventory=None, reviewer_packet=None, require_full_metadata=True)
        self.assertFalse(rep.passed)
        self.assertTrue(any("C01_REVIEWER_PROVENANCE" in f for f in rep.failures))

    def test_negative_fixture_incomplete_advexp01_r1_fails(self):
        p = os.path.join(OUT_DIR, "TPD_AdvExp01_R1_Safety_Corrections_20261219.zip")
        self.assertTrue(os.path.exists(p))
        rep = run_package_gate(p, manifest_inventory=None, reviewer_packet=None, require_full_metadata=True)
        self.assertFalse(rep.passed)

    def test_negative_fixture_defective_advexp02_copy_fails(self):
        fb, mf, rv, item = make_valid_bundle(academy="HM_AWARENESS", lesson_id="HMA-M2-L02", item_id="ADVEXP02-DEFECT")
        item["stem"] = "Synthetic placeholder stem TBD."
        item["citation_id"] = ""
        item["marked_key"] = "C"
        rep = run_package_gate(self._pkg({"lesson.json": fb}), manifest_inventory=mf, reviewer_packet=rv)
        self.assertFalse(rep.passed)
        joined = " | ".join(rep.failures)
        self.assertIn("C07_PLACEHOLDER_DETECTED", joined)
        self.assertIn("C07_MISSING_CITATION", joined)
        self.assertIn("C04_REVIEWER_EVIDENCE", joined)

    def test_negative_fixture_rejected_fo1_remediation_bundle_fails(self):
        fb, mf, rv, item = make_valid_bundle(academy="FO1", lesson_id="FO1-M1-L02", item_id="FO1-CMD-001")
        item["fo1_original_custody_blocked"] = True
        fb = json.dumps(item).encode("utf-8")
        mf["files"]["lesson.json"] = sha256_bytes(fb)
        rv["items"]["FO1-CMD-001"]["expected_sha256"] = canonical_item_digest(item)
        rep = run_package_gate(self._pkg({"lesson.json": fb}), manifest_inventory=mf, reviewer_packet=rv)
        self.assertFalse(rep.passed)
        self.assertTrue(any("C06_FO1_CUSTODY_BLOCKED" in f for f in rep.failures))

    # --- Bypass Attempt Tests (Control #12) ---
    def test_bypass_self_review_blocked(self):
        fb, mf, rv, _ = make_valid_bundle()
        rv["reviewer_id"] = rv["author_id"]
        rep = run_package_gate(self._pkg({"lesson.json": fb}), manifest_inventory=mf, reviewer_packet=rv)
        self.assertFalse(rep.passed)
        self.assertTrue(any("Self-review blocked" in f for f in rep.failures))

    def test_bypass_undeclared_asset_rejected(self):
        fb, mf, rv, _ = make_valid_bundle()
        zp = self._pkg({"lesson.json": fb, "sneaky_override.md": b"Hidden unreviewed prose"})
        rep = run_package_gate(zp, manifest_inventory=mf, reviewer_packet=rv)
        self.assertFalse(rep.passed)
        self.assertTrue(any("C03_UNDECLARED_ASSET" in f for f in rep.failures))

    def test_bypass_nonempty_fake_evidence_rejected(self):
        fb, mf, rv, _ = make_valid_bundle()
        rv["items"]["SUPP-TEST-001"]["evidence_uri"] = "checked"
        rv["items"]["SUPP-TEST-001"]["evidence_sha256"] = "ok"
        rv["items"]["SUPP-TEST-001"]["verbatim_anchor"] = "looks good"
        rep = run_package_gate(self._pkg({"lesson.json": fb}), manifest_inventory=mf, reviewer_packet=rv)
        self.assertFalse(rep.passed)
        self.assertTrue(sum("C04_REVIEWER_EVIDENCE" in f for f in rep.failures) >= 3)

    def test_bypass_contradictory_diesel_table1_prose_caught(self):
        fb, mf, rv, _ = make_valid_bundle()
        zp = self._pkg({
            "lesson.json": fb,
            "scenario.md": b"275-gal diesel tote leaking. Select ERG Table 1 (Large / Night / East).",
        })
        mf["files"]["scenario.md"] = sha256_bytes(b"275-gal diesel tote leaking. Select ERG Table 1 (Large / Night / East).")
        rep = run_package_gate(zp, manifest_inventory=mf, reviewer_packet=rv)
        self.assertFalse(rep.passed)
        self.assertTrue(any("DIESEL_LABELED_AS_TABLE1_TIH" in f for f in rep.failures))

    def test_bypass_emt_without_clinical_scope_blocked(self):
        fb, mf, rv, item = make_valid_bundle(academy="EMT", lesson_id="EMT-M2-L01", item_id="EMT-001")
        del item["clinical_scope"]
        fb = json.dumps(item).encode("utf-8")
        mf["files"]["lesson.json"] = sha256_bytes(fb)
        rv["items"]["EMT-001"]["expected_sha256"] = canonical_item_digest(item)
        rep = run_package_gate(self._pkg({"lesson.json": fb}), manifest_inventory=mf, reviewer_packet=rv)
        self.assertFalse(rep.passed)
        self.assertTrue(any("C09_CLINICAL_RESTRICTION" in f for f in rep.failures))


if __name__ == "__main__":
    unittest.main(verbosity=2)
