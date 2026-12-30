import test from "node:test";
import assert from "node:assert/strict";
import { validateAnalysisShape, validateClaimInput } from "../src/lib/validation.js";

const base = {
  claim: { text: "A bounded example claim", context: "Example" },
  evidence: [{
    title: "Example source",
    type: "Research / academic",
    url: "https://example.org/paper",
    date: "2026-12-01",
    position: "Supports",
    quality: "Not assessed",
    excerpt: "A short supplied excerpt."
  }],
  review: { humanReviewStatus: "Not yet reviewed", checklist: [] }
};

test("normalises a valid claim and assigns an evidence ID", () => {
  const result = validateClaimInput(base);
  assert.equal(result.claim.text, "A bounded example claim");
  assert.equal(result.evidence.length, 1);
  assert.ok(result.evidence[0].id);
});

test("rejects an empty claim", () => {
  assert.throws(() => validateClaimInput({ ...base, claim: { text: "  " } }), /Claim text is required/);
});

test("rejects non-http source URLs", () => {
  const input = structuredClone(base);
  input.evidence[0].url = "javascript:alert(1)";
  assert.throws(() => validateClaimInput(input), /http or https/);
});

test("rejects source URLs containing embedded credentials", () => {
  const input = structuredClone(base);
  input.evidence[0].url = "https://user:pass@example.org/";
  assert.throws(() => validateClaimInput(input), /without embedded credentials/);
});

test("rejects excessive evidence items", () => {
  const input = structuredClone(base);
  input.evidence = Array.from({ length: 26 }, (_, i) => ({ ...base.evidence[0], title: `Source ${i}` }));
  assert.throws(() => validateClaimInput(input), /at most 25/);
});

test("rejects analysis that cites an unknown evidence ID", () => {
  const result = {
    claimDecomposition: [],
    evidenceAssessments: [{ evidenceId: "not-in-this-review", relationship: "supports", explanation: "x", citedExcerpt: "x" }],
    contradictions: [],
    missingEvidence: [],
    uncertainty: [],
    overallSummary: "Example",
    limitations: []
  };
  assert.throws(() => validateAnalysisShape(result, [{ id: "known-id", excerpt: "A supplied passage." }]), /outside this review/);
});

test("does not introduce a numeric confidence or truth verdict field", () => {
  const result = {
    claimDecomposition: ["A testable statement"],
    evidenceAssessments: [],
    contradictions: [],
    missingEvidence: [],
    uncertainty: ["Only one user-supplied excerpt is available."],
    overallSummary: "Insufficient information for a conclusion.",
    limitations: ["Source not independently authenticated."]
  };
  const validated = validateAnalysisShape(result, []);
  assert.equal(validated.status, "AI_SUGGESTION_REQUIRES_HUMAN_REVIEW");
  assert.equal("confidence" in validated, false);
  assert.equal("truthVerdict" in validated, false);
});

test("rejects AI citations that are not exact excerpts from the supplied source", () => {
  const result = {
    claimDecomposition: [],
    evidenceAssessments: [{
      evidenceId: "source-1",
      relationship: "supports",
      explanation: "The source appears relevant.",
      citedExcerpt: "A model-invented quotation."
    }],
    contradictions: [],
    missingEvidence: [],
    uncertainty: [],
    overallSummary: "Example",
    limitations: []
  };
  assert.throws(
    () => validateAnalysisShape(result, [{ id: "source-1", excerpt: "The actual supplied source passage." }]),
    /exact excerpt/
  );
});

test("accepts only a verbatim excerpt from the matching evidence item", () => {
  const result = {
    claimDecomposition: [],
    evidenceAssessments: [{
      evidenceId: "source-1",
      relationship: "supports",
      explanation: "This supplied passage is relevant.",
      citedExcerpt: "actual supplied source"
    }],
    contradictions: [],
    missingEvidence: [],
    uncertainty: [],
    overallSummary: "Example",
    limitations: []
  };
  const validated = validateAnalysisShape(result, [{ id: "source-1", excerpt: "The actual supplied source passage." }]);
  assert.equal(validated.evidenceAssessments[0].citedExcerpt, "actual supplied source");
});
