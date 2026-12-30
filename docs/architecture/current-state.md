# Seira Architecture — Current Implementation Status

| Field | Value |
|---|---|
| Published baseline | main / 0.0.19-d |
| Development baseline | develop / 0.0.20-d |
| P1.19 merged | 0.0.20-d (PR #26); resolver correction PR #27 |
| P1.20 foundation merged | PR #31; typed scalar AST/MIR differential harness |
| P1.20 status | In progress; the merged foundation does not complete the milestone |
| Audit date | 2026-12-30 |
| Project status | Experimental; not production-ready; Alpha not released |

## Implementation matrix

| Area | Status | Limitations |
|---|---|---|
| Frontend, resolver, type checker | Implemented through P1.14 | Further language conformance and soundness work remains |
| HIR/MIR | Typed HIR, CFG/SSA MIR, verifier and conservative verified optimizer | Runtime semantics and backend lowering coverage remain incomplete |
| MIR interpreter | P1.19 bounded scalar/CFG interpreter | Aggregates, references, mutable places, resource events, host calls, closures, iterators, methods and patterns remain unsupported |
| Ownership | NLL foundation, reborrowing, projected places and CFG-join hardening | Reference escapes, general interprocedural alias propagation and closure-capture ownership remain deferred |
| Effects | Explicit pure/effectful call boundary | No complete effect inference, polymorphism, handlers or host-operation classification |
| Runtime | TypeScript AST tree-walking evaluator remains the default | No shared complete runtime value/semantics layer with MIR |
| Conformance | P1.17 semantic matrix plus P1.20 typed scalar AST/MIR differential foundation | P1.20 remains in progress; host output, runtime diagnostics breadth and unsupported runtime operations are not fully compared |
| Backend contract | P1.18 versioned target/runtime ABI validation and MIR input validation | No approved production target profile or emitter |
| Native backend | Interface and readiness contract only; E9001 for valid MIR | No native emitter or executable/object artifacts |
| WASM backend | Interface and readiness contract only; E9001 for valid MIR | No WASM emitter or runnable module artifacts |

## P1.19 MIR interpreter boundary

The interpreter validates MIR before execution and evaluates constants, supported scalar arithmetic/comparisons, scalar unary operators, direct calls within the same MIR module, and Return/Branch/CondBranch/Panic terminators. Block parameters transfer simultaneously on control-flow edges. Unsupported operations fail closed with E9101; invalid MIR is rejected with E9003; runtime faults and strict-Bool violations produce E9102. The AST evaluator remains the default runtime.

## P1.20 differential conformance status

PR #31 merged the initial typed scalar differential harness into develop on 2026-12-30 (merge commit cfeeadba9a3de2847160a2217082c8a954efe92c). It adds type-preserving AST/MIR normalization for Unit, Int, UInt, Float, Bool, Char and String; scalar parity cases; a fixed-seed bounded 24-program integer corpus; deterministic unsupported-op diagnostic checks; and the architecture contract in differential-conformance.md.

This is a verified foundation slice, not completion of P1.20. Remaining work includes broader MIR runtime-fault/diagnostic comparisons, observable host-output comparison when a typed host boundary exists, persistent generated-failure corpus/minimization, and additional syntax only when corresponding interpreter support is implemented.

See [AST–MIR Differential Conformance](differential-conformance.md), [MIR interpreter architecture](mir-interpreter.md), and [P1.19–P1.24 roadmap](../roadmap/P1.19-P1.24.md).

## P1.18 backend contract boundary

The backend contract validates ABI version, target kind/triple, object format, pointer width, endianness, maximum alignment, supported integer widths, calling convention, runtime ABI version/symbols, and capability names. Backend request validation also runs MIR verification. Invalid MIR is rejected with E9003. Valid MIR still receives E9001 because code generation is not implemented. Test triples and symbols are illustrative fixtures, not approved production target profiles.

## Runtime and backend truth

The AST runtime remains the supported execution path. The MIR interpreter is an experimental, bounded conformance tool, not the default execution engine. Native executable/object-file and WASM artifact generation remain unimplemented. No native executable, object file, or WASM artifact is produced or executed.

## Branch synchronization

- main: 0.0.19-d published baseline; release promotion remains separate.
- develop: 0.0.20-d development baseline; P1.19 and the P1.20 foundation slice are integrated.
- dev-infra: CI and infrastructure branch.
- feature/docs branches: temporary branches; merge through reviewed PRs.

The P1.20 foundation PR #31 passed Branch Governance and all six CI matrix jobs (Ubuntu/macOS/Windows × Node.js 22/24) on its final head before merge. The post-merge develop workflow must still be checked independently.

Future milestones retain the required standard: implementation, regression/conformance tests, typecheck, full test suite, npm security audit, CLI smoke tests, full CI matrix, README/CHANGELOG/version synchronization, architecture updates, and a reviewable PR.
