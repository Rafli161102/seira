# AST–MIR Differential Conformance — P1.20

## Purpose

P1.20 establishes a trustworthy comparison harness between Seira's AST tree-walking evaluator and the experimental MIR interpreter. The harness compares semantic values, not only formatted display strings.

The AST evaluator remains the current default execution engine. The MIR interpreter is still limited to its explicitly supported scalar/CFG subset; this document does not claim full runtime parity.

## Type-preserving scalar normalization

The test helper at `tests/conformance/differential-values.ts` normalizes supported scalar results into a tagged representation:

- `Unit`
- `Int` and `UInt` (decimal BigInt text, kept as distinct kinds)
- `Float`
- `Bool`
- `Char`
- `String`

MIR values alone do not distinguish every Seira primitive representation (for example, Int and UInt both use BigInt, and Char/String both use JavaScript strings). The normalizer therefore requires the entry function's declared HIR return type. Unknown or aggregate types fail explicitly instead of being compared using a lossy display string.

## Supported differential corpus

The initial P1.20 corpus covers typed scalar returns, arithmetic, comparisons, direct calls, loop-carried block parameters, branches, and deterministic generated integer expressions. Generated programs use a fixed seed and bounded operands so failures can be reproduced.

The helper intentionally does not normalize references, aggregates, resources, closures, iterators, or host values. Those require the corresponding runtime semantics milestone before they can be included in a parity claim.

## Conformance rules

1. Both execution paths must compile the same source under the same compiler semantics.
2. AST and MIR executions must both succeed for a positive parity case.
3. Compare normalized tagged values, preserving the Seira scalar type.
4. Unsupported values or operations must fail explicitly; never coerce them into a misleading match.
5. Keep generated input deterministic and bounded; retain any discovered failure as a fixed regression.
6. Expand the corpus only when interpreter support and semantic rules have landed together.

## Remaining P1.20 work

- Compare observable host output once a typed host/output boundary is implemented.
- Add MIR error/diagnostic conformance cases for runtime faults and unsupported operations.
- Add a persistent generated-failure corpus and minimization workflow.
- Expand generated coverage to additional syntax only after the matching interpreter opcode support exists.
