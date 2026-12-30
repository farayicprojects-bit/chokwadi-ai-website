export const MAX_REQUEST_BYTES = 128 * 1024;
const POSITIONS = new Set(["Supports", "Conflicts", "Context", "Unclear"]);
const QUALITIES = new Set(["Not assessed", "Potentially relevant", "Needs scrutiny", "Primary source"]);
const TYPES = new Set([
  "Research / academic",
  "Official / government",
  "News / media",
  "Organisation / company",
  "Dataset / technical record",
  "Other / unknown"
]);

const text = (value, max, field, required = false) => {
  if (value == null && !required) return "";
  if (typeof value !== "string") throw new Error(`${field} must be text.`);
  const clean = value.trim();
  if (required && !clean) throw new Error(`${field} is required.`);
  if (clean.length > max) throw new Error(`${field} exceeds ${max} characters.`);
  return clean;
};

export function validateClaimInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Request body must be a JSON object.");
  }
  const claim = input.claim;
  if (!claim || typeof claim !== "object" || Array.isArray(claim)) {
    throw new Error("A claim object is required.");
  }
  if (!Array.isArray(input.evidence ?? [])) {
    throw new Error("Evidence must be an array.");
  }
  const evidenceInput = input.evidence ?? [];
  if (evidenceInput.length > 25) throw new Error("A review may contain at most 25 evidence items.");

  const evidence = evidenceInput.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`Evidence item ${index + 1} must be an object.`);
    }
    const position = text(item.position, 24, "Evidence relationship", true);
    const quality = text(item.quality, 40, "Source assessment") || "Not assessed";
    const type = text(item.type, 60, "Source type") || "Other / unknown";
    if (!POSITIONS.has(position)) throw new Error(`Evidence item ${index + 1} has an invalid relationship.`);
    if (!QUALITIES.has(quality)) throw new Error(`Evidence item ${index + 1} has an invalid source assessment.`);
    if (!TYPES.has(type)) throw new Error(`Evidence item ${index + 1} has an invalid source type.`);
    const url = text(item.url, 1000, "Source URL");
    if (url) {
      let parsed;
      try { parsed = new URL(url); } catch { throw new Error(`Evidence item ${index + 1} has an invalid URL.`); }
      if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) {
        throw new Error(`Evidence item ${index + 1} must use a public http or https URL without embedded credentials.`);
      }
    }
    const date = text(item.date, 10, "Publication date");
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))) {
      throw new Error(`Evidence item ${index + 1} has an invalid publication date.`);
    }
    return {
      id: crypto.randomUUID(),
      title: text(item.title, 220, "Source title", true),
      type,
      url,
      date,
      position,
      quality,
      excerpt: text(item.excerpt, 3000, "Evidence excerpt"),
      submittedAt: new Date().toISOString()
    };
  });

  const review = input.review && typeof input.review === "object" ? input.review : {};
  const checklist = Array.isArray(review.checklist)
    ? review.checklist.slice(0, 12).map(entry => ({
        item: text(entry?.item, 180, "Checklist item"),
        completed: Boolean(entry?.completed)
      }))
    : [];

  return {
    claim: {
      text: text(claim.text, 1200, "Claim text", true),
      context: text(claim.context, 160, "Claim context"),
      claimSource: text(claim.claimSource, 160, "Claim source"),
      decisionQuestion: text(claim.decisionQuestion, 300, "Decision question")
    },
    evidence,
    review: {
      checklist,
      humanReviewStatus: text(review.humanReviewStatus, 120, "Human review status") || "Not yet reviewed",
      notes: text(review.notes, 3000, "Reviewer notes")
    }
  };
}

export function validateAnalysisShape(result, evidenceRecords) {\n  const evidenceById = new Map(evidenceRecords.map(item => [item.id, item]));
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new Error("The analysis service returned an invalid structured response.");
  }
  const arrays = ["claimDecomposition", "evidenceAssessments", "contradictions", "missingEvidence", "uncertainty", "limitations"];
  for (const key of arrays) {
    if (!Array.isArray(result[key])) throw new Error(`Analysis response is missing ${key}.`);
  }
  const evidenceAssessments = result.evidenceAssessments.map(item => {
    const source = evidenceById.get(item?.evidenceId);
    if (!source) {
      throw new Error("Analysis referenced an evidence item outside this review.");
    }
    const relationship = ["supports", "conflicts", "context", "unclear"].includes(item.relationship)
      ? item.relationship : "unclear";
    const citedExcerpt = text(item.citedExcerpt, 1200, "Cited excerpt");
    if (source.excerpt && (!citedExcerpt || !source.excerpt.includes(citedExcerpt))) {
      throw new Error("Analysis citation must be an exact excerpt from the supplied evidence.");
    }
    if (!source.excerpt && citedExcerpt) {
      throw new Error("Analysis cannot cite text when no excerpt was supplied.");
    }
    return {
      evidenceId: item.evidenceId,
      relationship,
      explanation: text(item.explanation, 1200, "Analysis explanation"),
      citedExcerpt
    };
  });
  return {
    claimDecomposition: result.claimDecomposition.map(x => text(x, 500, "Claim component")).slice(0, 12),
    evidenceAssessments,
    contradictions: result.contradictions.map(x => text(x, 700, "Contradiction")).slice(0, 20),
    missingEvidence: result.missingEvidence.map(x => text(x, 700, "Missing evidence")).slice(0, 20),
    uncertainty: result.uncertainty.map(x => text(x, 700, "Uncertainty")).slice(0, 20),
    overallSummary: text(result.overallSummary, 1800, "Analysis summary"),
    limitations: result.limitations.map(x => text(x, 500, "Limitation")).slice(0, 20),
    status: "AI_SUGGESTION_REQUIRES_HUMAN_REVIEW"
  };
}
