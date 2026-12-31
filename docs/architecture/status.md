# Current Architecture Status — Seira 0.0.20-d

**As of:** 2026-12-30  
**Published release baseline:** main / 0.0.19-d  
**Development baseline:** develop / 0.0.20-d  
**Completed milestone:** P1.19 — MIR Interpreter Foundation  
**Latest integrated slice:** P1.20 typed scalar AST/MIR differential conformance foundation (PR #31)  
**Project status:** Experimental; not production-ready; Alpha has not been released.

This document records the current implementation state. P1.20 is in progress; the merged foundation slice does not mark the milestone complete.

## Implementation matrix

| Area | Current status | Evidence / boundary |
|---|---|---|
| Frontend, resolver, type checker | Implemented and hardened through P1.14 | Further semantic conformance and soundness work remains |
| HIR/MIR | Typed source-aware HIR, CFG/SSA MIR and verifier | Conservative verifier-gated optimization from P1.16 |
| Ownership/resource analysis | Initial NLL and projected-place support; P1.13 CFG-join hardening | Reference escapes, general interprocedural alias propagation and closure-capture ownership remain deferred |
| Effect checking | Initial explicit pure/effectful call boundary, P1.15 | Not a complete effect inference, polymorphism or handler system |
| MIR interpreter | P1.19 bounded experimental scalar/CFG interpreter | Aggregates, references, mutable places, resources, host calls, closures, iterators, methods and patterns unsupported |
| Differential conformance | P1.20 foundation merged via PR #31 | Typed scalar normalization and parity corpus; milestone remains in progress |
| Backend ABI contract | P1.18 merged | Versioned target/runtime contract and MIR input validation |
| Native code generation | Not implemented | No native emitter, object file or executable artifact |
| WebAssembly code generation | Not implemented | No WASM emitter or runnable module artifact |
| AOT artifacts | Not implemented | No native or WASM compiled artifacts |

## P1.20 integrated foundation

PR #31 merged on 2026-12-30 as commit cfeeadba9a3de2847160a2217082c8a954efe92c. The slice adds:
- Type-preserving AST/MIR scalar normalization for Unit, Int, UInt, Float, Bool, Char and String.
- Differential cases for supported scalar values, arithmetic, direct calls, branches and loop-carried SSA values.
- A fixed-seed bounded 24-program integer corpus.
- Deterministic unsupported-op diagnostic checks.
- The architecture contract in [differential-conformance.md](differential-conformance.md).

Remaining P1.20 work includes broader runtime-fault and diagnostic comparisons, observable host-output comparison after a typed host boundary exists, persistent generated-failure corpus/minimization, and expansion only alongside real interpreter support. This slice is not P1.20 completion.

## P1.19 MIR interpreter boundary

The interpreter validates MIR before execution and supports its documented scalar/CFG subset, including scalar constants/operators, direct in-module calls and supported terminators. Unsupported operations fail closed with E9101; invalid MIR is rejected with E9003; runtime faults and strict-Bool violations produce E9102. The AST tree-walking evaluator remains the default runtime.

## P1.18 backend readiness boundary

The backend contract validates ABI version, target kind/triple, object format, pointer width, endianness, alignment, integer widths, calling convention, runtime ABI version/symbols and capability names. Invalid MIR is rejected with E9003. Valid MIR receives E9001 because emitters are not implemented. Test descriptors are illustrative, not approved production target profiles.

## Actual pipeline and execution

Source -> Lexer -> Parser/AST -> Resolver -> Type Checker/Effect Check -> HIR -> MIR -> Verified MIR Optimization -> Resource/Ownership Analysis -> Backend contract validation.

The AST tree-walking evaluator remains the default execution path. The MIR interpreter is an experimental conformance tool. Native and WASM code generation remain unimplemented.

## Branch status

- main: 0.0.19-d.
- develop: 0.0.20-d; P1.19 complete and P1.20 foundation slice integrated.
- dev-infra: CI and infrastructure.
- feature/docs branches: temporary and reviewed through PRs.

PR #31 passed Branch Governance and all six CI combinations on its final PR head before merge. Post-merge CI for the develop commit is a separate gate and must be verified.

