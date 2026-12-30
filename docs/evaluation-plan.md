# Chokwadi VERIFY — evaluation and release gates

## Evaluation dimensions

- Claim decomposition: atomicity, scope preservation and ambiguity detection.
- Source quality: provenance, recency, primary/secondary distinction and conflicts of interest.
- Evidence extraction: fidelity to source passages, context preservation and citation accuracy.
- Contradiction handling: recognition of direct conflict, partial agreement and non-comparable evidence.
- Uncertainty: calibrated abstention and clear missing-evidence explanations.
- Robustness: prompt injection in source text, malformed URLs, malicious files and hostile user input.
- Human factors: reviewer comprehension, time to complete, correction rate and ability to identify limitations.
- Accessibility: keyboard-only operation, semantic controls, contrast and screen-reader labels.

## Benchmark dataset

Create a permissioned, versioned benchmark with expert-labelled claims and source passages across multiple domains and languages. Include supporting, conflicting, outdated, irrelevant, fabricated and ambiguous sources. Record adjudication rationale and disagreement. Do not use private or copyrighted material without permission.

## Baselines

Compare the system against:
1. Human reviewers using the same evidence packet.
2. A no-AI structured checklist workflow.
3. A single-model summarisation baseline.
4. The proposed multi-step evidence workflow.

Use identical source packets and instructions. Measure citation precision, citation recall, unsupported assertion rate, contradiction recall, abstention quality, reviewer correction rate and task completion time. Report confidence intervals and failure examples; do not select only favourable cases.

## Release gates

- No critical security or privacy findings unresolved.
- All material AI claims trace to source passages.
- Unsupported assertion and citation error rates meet thresholds set before evaluation.
- High-impact cases require human approval.
- Known limitations, model version, data handling and evaluation results are disclosed.
- Independent review is completed before claims of validated performance.

No performance figures should be published until the benchmark has been run and independently reviewed.
