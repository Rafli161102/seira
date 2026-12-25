# Seira Master Roadmap — 0.0.20-d to 1.0.0

| Field | Value |
|---|---|
| Roadmap status | Planning baseline; milestones are dependency-ordered, not date commitments |
| Audit date | 2026-12-26 |
| Development baseline | `develop` / `0.0.20-d` |
| Published baseline observed | `main` / `0.0.19-d` |
| Latest development commit observed | `db9cc202daa8d3bc2a478a411f453982e3029819` |
| Completed development milestone | P1.19 — MIR Interpreter Foundation |
| Next planned milestone | P1.20 — Differential Conformance Expansion |

This is the canonical end-to-end roadmap for Seira from the current Development baseline through the 1.0.0 stable release. It extends the detailed near-term plan in [P1.19–P1.24](P1.19-P1.24.md); it does not replace that document's implementation scope.

> **Status truth:** the `develop` branch contains Seira `0.0.20-d` and the bounded P1.19 MIR interpreter. The AST tree-walking evaluator remains the default execution path. The MIR interpreter is a development conformance oracle for a limited subset. Native code generation, WebAssembly code generation, and runnable compiled artifacts are not implemented at this baseline. The `main` branch is still at `0.0.19-d`; release promotion is a separate reviewed step.

---

## 1. Product destination

Seira aims to become a predictable, strongly typed, effect-aware programming language with safe resource and memory semantics, a portable compiler pipeline, and first-class native and WebAssembly targets.

The 1.0 product must provide:

1. **A locked language specification.** Grammar, type rules, evaluation order, numeric behavior, ownership, references, effects, panic behavior, and resource cleanup are explicit and testable.
2. **A trustworthy compiler.** Source programs pass deterministic parsing, resolution, type/effect checking, HIR/MIR validation, and target-specific lowering. Invalid programs fail with stable diagnostics instead of silently producing partial output.
3. **Real compiled artifacts.** Supported native and WebAssembly targets emit artifacts that can be validated and executed on their declared environments.
4. **Memory and resource safety.** Ownership, borrowing, references, and cleanup rules are enforced consistently across branches, calls, closures, and runtime boundaries.
5. **A useful standard library.** Core data structures, text, math, iteration, errors, I/O, filesystem, and time APIs have documented contracts and target-aware implementations.
6. **A usable toolchain.** Project creation, dependency management, build, run, test, format, documentation, diagnostics, and editor integration work predictably.
7. **A maintainable ecosystem.** Versioning, package lockfiles, compatibility policy, security reporting, CI, releases, and contribution governance are documented.

The product principle remains: **Simple to write. Predictable to run.** The language specification must remain independent from the language used to implement its compiler.

## 2. Current baseline and honest status

| Area | Baseline at `develop` / `0.0.20-d` | Remaining gap |
|---|---|---|
| Frontend | Lexer, parser, AST, resolver, modules, static type checking | Broader conformance and soundness closure |
| HIR/MIR | Typed HIR, CFG/SSA MIR, verifier, conservative optimizer | Runtime parity and backend lowering coverage |
| Ownership | NLL foundation, reborrowing, field/tuple/List/Map projections, CFG-join hardening | Escaping references, closure captures, interprocedural aliasing, and remaining lifetime rules |
| Effects | Explicit pure/effectful call boundary | Built-in capability mapping, effect propagation/polymorphism, and approved handler semantics |
| Execution | TypeScript AST evaluator is the default runtime | A complete shared runtime semantics layer |
| MIR interpreter | P1.19 bounded scalar/CFG interpreter, AST-vs-MIR differential tests | Aggregates, references, mutable places, resource events, host calls, closures, iterators, methods, and patterns |
| Backend contract | Versioned target/runtime ABI validation and MIR input validation | Production target profiles and actual emitters |
| Native | No native emitter or executable artifacts | Native backend vertical slice and supported-target matrix |
| WebAssembly | No WASM emitter or runnable module artifacts | Concrete WASM ABI/runtime profile and backend vertical slice |
| Toolchain | CLI version/info/check/run and package foundation | Complete build/test/fmt/doc/cache/package workflows and editor tooling |
| Standard library | Core, Option/Result, collections/iterators, and I/O/resource foundation | Broader modules, target implementations, docs, and compatibility policy |

**Branch synchronization note:** the observed repository has `develop` at `0.0.20-d` and `main` at `0.0.19-d`. Their histories have diverged. Do not merge this documentation branch directly to `main`, and do not treat `main` as the active Development baseline. Development work follows the repository's three-branch governance and lands in `develop` through reviewed temporary branches.

## 3. Engineering strategy

### 3.1 One language, several replaceable implementations

Keep the Seira language specification independent from TypeScript, Node.js, LLVM, or any single backend. The current TypeScript implementation remains the bootstrap compiler until measured evidence justifies a subsystem migration. A migration to Rust, Zig, C++, or another implementation language requires a separate architecture decision; it is not a prerequisite for native code generation.

Maintain a shared, target-independent semantic pipeline:

Source → AST → Resolver/Type Checker → HIR → MIR → Verified Optimization → Backend Adapter → Target Artifact

The AST evaluator and MIR interpreter are execution oracles during development. They must not become accidental specifications that override the written language semantics.

### 3.2 Hybrid backend strategy

Use a hybrid, adapter-based backend architecture rather than coupling the compiler to one code generator:

- Keep typed HIR/MIR, verification, optimization, source mapping, diagnostics, and target-independent semantics shared.
- Isolate native and WebAssembly emission behind explicit backend contracts and target profiles.
- Evaluate LLVM, Cranelift, a dedicated WASM toolchain, or a small purpose-built emitter against real Seira workloads before locking a backend choice.
- Reuse mature toolchains where they provide a demonstrable advantage; permit a specialized lowering path where ABI, sandboxing, binary size, or portability requires it.
- Record ABI and toolchain decisions in RFCs. Do not present illustrative target descriptors as supported production profiles.
- Use external ABI documentation and compiler/toolchain experiments as compatibility evidence, not as substitutes for Seira's own normative semantics.

The architecture should make it possible to support the intended target set over time without claiming that every target is supported from the first backend release.

### 3.3 Target support tiers

Every target must be labelled accurately:

| Tier | Meaning | Required evidence |
|---|---|---|
| Tier 1 — Supported | Officially supported for production use | Build and execution CI, ABI tests, runtime tests, documented host requirements |
| Tier 2 — Compatible | Buildable and tested, but with documented limitations | Reproducible build and target-specific conformance tests |
| Experimental | Prototype or partial implementation | Explicit feature limits; no production-support claim |
| Planned | Design or implementation not yet complete | Roadmap/RFC only; no capability claim |

Candidate expansion order after the first vertical slices: x86_64 Linux, x86_64 Windows, x86_64 macOS, AArch64 Linux/macOS, then additional native targets based on demand and toolchain/CI feasibility. WASM profiles must distinguish bare `wasm32-unknown-unknown` from a WASI environment; they are not interchangeable. This is a candidate matrix, not a promise that all listed targets are already supported.

---

## 4. Development Series — complete the compiler and runtime (0.0.21-d to 0.0.30-d)

Development continues from P1.19. The next ten milestones are sequenced by dependency. Release numbers are intended targets and may change only through the repository's versioning and release process.

### P1.20 — Differential Conformance Expansion
**Target:** `0.0.21-d`  
**Goal:** Establish a reliable comparison harness between the AST evaluator and the MIR interpreter for every operation both claim to support.

Work:
- Build a shared test-value normalization and comparison layer. Preserve distinctions between Int, UInt, Float, Bool, String, Unit, aggregate values, and structured runtime errors.
- Expand deterministic AST-vs-MIR tests across arithmetic, comparisons, functions, nested calls, branches, loops, block parameters, and supported panic paths.
- Add generated bounded programs with reproducible seeds, minimized regression fixtures, and repeat-run determinism checks.
- Compare diagnostic categories and source locations for invalid or unsupported execution paths where equivalent behavior is defined.
- Add explicit support metadata for MIR operations so tests cannot accidentally claim coverage for unimplemented opcodes.
- Keep unsupported MIR operations fail-closed; never silently skip an operation or side effect.

Exit criteria:
- The same supported source corpus produces equivalent normalized observable results in AST and MIR execution.
- Every interpreter opcode and terminator has a positive test, a negative test where applicable, and a documented semantic rule.
- Generated failures can be reproduced from a stored seed and converted into regression fixtures.

### P1.21 — MIR Runtime Semantics
**Target:** `0.0.22-d`  
**Goal:** Expand MIR execution from scalar control flow toward the language's actual value, reference, ownership, and resource semantics.

Work:
- Define one canonical runtime value contract shared by the AST evaluator and MIR interpreter; avoid two subtly different definitions of Seira values.
- Add aggregate values and operations: tuples, structs, Lists, Maps, Sets, Option, and Result, with consistent equality, indexing, projection, and error behavior.
- Implement MIR place projections and reads/writes for named fields, tuple positions, List indices, and Map keys.
- Implement reference creation, dereference, reborrow, mutable stores, and runtime checks that agree with static ownership rules.
- Model resource acquire/release events and guarantee deterministic LIFO cleanup on normal return, early exit, panic, and nested scopes.
- Add parity tests for collection mutation, reference paths, borrow conflicts, resource cleanup, and runtime errors.
- Keep closures, iterators, indirect calls, and host operations explicitly unsupported until their individual semantic contracts and tests are ready.

Exit criteria:
- The interpreter supports a documented, coherent MIR subset including aggregate values, projected places, references, and resource operations.
- AST/MIR differential tests cover every newly supported semantic operation.
- Resource cleanup and mutable-reference behavior are validated over all control-flow exits in the supported subset.

### P1.22 — Runtime Host ABI and Capabilities
**Target:** `0.0.23-d`  
**Goal:** Define a stable boundary between Seira programs and host-provided functionality.

Work:
- Specify versioned host-call descriptors: symbol identity, parameter/result types, calling convention, effect requirements, ownership transfer, error behavior, and capability requirements.
- Define explicit registration and dispatch for built-ins and external functions. Reject unknown imports and signature mismatches before execution.
- Map host capabilities to effect signatures for output, input, filesystem, time, networking, and process/environment access.
- Define deterministic output capture and test injection so host effects are testable without relying on ambient machine state.
- Standardize panic, error, cancellation, and resource-cleanup behavior across AST execution, MIR execution, and compiled targets.
- Define sandbox profiles and deny-by-default behavior for unavailable capabilities.
- Version runtime symbols and ABI compatibility independently from compiler package versions.

Exit criteria:
- Every host interaction crosses an explicit, typed, testable boundary.
- No hidden JavaScript/Node.js API or implicit host call leaks into language semantics.
- A host ABI compatibility test suite validates signatures, capability permissions, error transport, and resource cleanup.

### P1.23 — Native Backend Vertical Slice
**Target:** `0.0.24-d`  
**Goal:** Produce and execute a minimal native artifact from verified Seira MIR.

Work:
- Use an RFC to select the first official native target and ABI profile. Evaluate candidate toolchains with a reproducible technical comparison; do not assume a backend solely from repository topics or an earlier placeholder.
- Implement MIR-to-native lowering for the P1.21/P1.22-supported subset.
- Implement target data layout, integer and floating-point conventions, function calls, entry-point handling, panic/error paths, and runtime ABI integration.
- Generate a real object or executable artifact and invoke a real linker/toolchain where required.
- Add artifact inspection, execution smoke tests, and negative tests for unsupported MIR/ABI features.
- Preserve source maps and useful diagnostics through the backend boundary.

Exit criteria:
- CI can compile, inspect, and execute a real native artifact for the declared first target.
- The backend rejects invalid MIR and unsupported target/operation combinations deterministically.
- Documentation names the exact target, ABI, toolchain, and supported language subset; no broader native-support claim is made.

### P1.24 — WebAssembly Backend Vertical Slice
**Target:** `0.0.25-d`  
**Goal:** Produce and execute a minimal valid WebAssembly artifact using a declared runtime profile.

Work:
- Decide through RFC whether the first supported environment is bare `wasm32-unknown-unknown`, WASI, or both as separate profiles.
- Specify imports, exports, memory limits, entry point, panic/error transport, and host capability mapping.
- Lower the P1.21/P1.22-supported MIR subset into valid WASM modules.
- Add validation and execution tests using a real WASM runtime; test only the declared profile and supported host capabilities.
- Add artifact-level differential tests against AST and MIR execution.
- Document the difference between compiling a module and providing a host/runtime capable of executing it.

Exit criteria:
- CI emits, validates, and executes a real WASM artifact for the declared profile.
- Imports/exports and runtime ABI are versioned and tested.
- Unsupported operations, features, and host capabilities fail explicitly.

### P1.25 — Cross-Target Backend and Build Pipeline
**Target:** `0.0.26-d`  
**Goal:** Turn the two initial backend slices into a repeatable, target-aware build system.

Work:
- Add a target registry with explicit tier, triple, object format, data layout, ABI version, runtime profile, and feature capabilities.
- Implement target selection and validation in project manifests and CLI build configuration.
- Expand the backend support matrix to the next highest-value native targets, based on toolchain and CI availability.
- Add deterministic build inputs, artifact metadata, linker configuration, build profiles, and reproducible build checks.
- Define the boundary between compiler cache, package cache, generated artifacts, and clean operations.
- Add target-specific CI jobs and artifact execution tests. A green host build must not be treated as proof of cross-target support.

Exit criteria:
- Each declared Tier 1/Tier 2 target has independent build and conformance evidence.
- Build artifacts record compiler, target, ABI, runtime, and relevant build settings.
- The CLI reports unsupported target combinations before attempting emission.

### P1.26 — Type, Ownership, and Lifetime Soundness Closure
**Target:** `0.0.27-d`  
**Goal:** Close the known safety gaps before compiled execution is promoted beyond an experimental subset.

Work:
- Specify reference escape, return, parameter, closure-capture, and lifetime rules before implementation.
- Complete interprocedural alias propagation where required for soundness; retain conservative rejection whenever aliasing cannot be proven safe.
- Define and test partial moves, reborrowing of projected places, closure capture, reference invalidation, and calls involving references.
- Audit ownership data-flow joins, loops, recursive calls, and all return/panic paths for missed conflicts and resource leaks.
- Formalize generic constraint behavior, trait implementation coherence, function variance/compatibility, and any associated-type or dynamic-dispatch proposal through RFCs.
- Add negative tests that demonstrate unsafe programs are rejected and positive tests that prove disjoint safe programs remain accepted.
- Use targeted fuzzing and minimized counterexamples to harden parser, type checker, MIR verifier, and ownership analysis.

Exit criteria:
- The language specification and compiler agree on all supported ownership and type rules.
- Every known soundness limitation is either resolved or clearly excluded from the supported language subset.
- No unresolved critical/high safety issue remains in the release audit.

### P1.27 — Effects, Capability Semantics, and Structured Execution
**Target:** `0.0.28-d`  
**Goal:** Make effect behavior complete and consistent from source checking through runtime and compiled targets.

Work:
- Specify whether Seira uses explicit-only effects, inferred effects, effect rows, polymorphism, or a combination; lock the decision with an RFC before changing syntax.
- Assign effect signatures to all built-in and standard-library host operations.
- Enforce effect compatibility through generic functions, callbacks, traits, closures, modules, and host imports.
- Add capability-aware runtime dispatch and deterministic test handlers.
- If algebraic effect handlers are approved, implement their typing, continuation, unwind, and resource-cleanup semantics as one coherent increment; otherwise keep the simpler explicit capability model.
- Define async/task semantics separately from ordinary effects: cancellation, task ownership, structured concurrency, panic propagation, and resource cleanup.
- Implement an async scheduler only after the language semantics and backend/runtime ABI are specified.

Exit criteria:
- Pure code cannot access undeclared host effects through direct calls, callbacks, or hidden built-ins.
- Effect and capability behavior is identical across AST, MIR, native, and WASM paths for the supported subset.
- Async remains marked planned unless its semantics, runtime, and target tests are all complete.

### P1.28 — Standard Library and Package Ecosystem
**Target:** `0.0.29-d`  
**Goal:** Provide a coherent, portable library and a reproducible dependency workflow.

Work:
- Audit and version the standard library modules: core, option, result, collections, iterator, text, math, time, I/O, filesystem, networking, and system capabilities.
- Separate target-independent APIs from native- or WASM-specific implementations.
- Define stable error types, trait contracts, resource ownership, text/Unicode behavior, numeric limits, and API documentation.
- Expand collections, iterators, string/text utilities, path and filesystem operations, clocks/time, and networking only where target/runtime support exists.
- Implement dependency commands (add/remove/update/fetch), registry/index resolution, integrity checks, lockfile reproducibility, and dependency policy.
- Add package graph, version conflict, offline/cache, and workspace integration tests.
- Publish a standard-library compatibility policy and deprecation rules.

Exit criteria:
- Every shipped module has documented behavior and tests on every target where it is advertised.
- Package resolution is deterministic and lockfiles identify exact dependency content.
- Platform-dependent functionality fails with a clear capability diagnostic when unavailable.

### P1.29 — Developer Tooling and Development-Series Exit
**Target:** `0.0.30-d`  
**Goal:** Make the Development Series a usable foundation for external Alpha testing.

Work:
- Complete CLI contracts for build, run, check, test, format, documentation, clean, cache, and package dependency workflows.
- Implement a stable source formatter and doc-comment/documentation generator with snapshot and idempotence tests.
- Add an integrated test runner with deterministic output and clear failure summaries.
- Deliver a minimum Language Server Protocol implementation: diagnostics, document symbols, go-to-definition, hover, and completion for the supported syntax.
- Add compiler performance and memory benchmarks with reproducible fixtures; set baselines before optimization claims.
- Add binary/artifact packaging, install instructions, platform support tables, migration notes, and first-project tutorials.
- Perform a complete security, reliability, semantics, and documentation audit. Freeze the Development feature set only after blocking findings are closed.

Exit criteria:
- A new user can install Seira, create a project, resolve dependencies, build, run, test, format, and read generated documentation using documented workflows.
- The minimum editor integration works against the locked language grammar.
- Both backends pass the supported conformance suite; remaining limitations are listed and reproducible.
- README, CHANGELOG, manifests, CLI output, architecture status, and version metadata agree on `0.0.30-d`.

---

## 5. Alpha Series — prove end-to-end compilation (0.1.0-alpha)

**Purpose:** Release a real but explicitly experimental compiler to external users.

Alpha entry gates:
- Development exit criteria for P1.29 are met.
- At least one declared native profile and one declared WASM profile emit real artifacts and have repeatable execution tests.
- The supported MIR subset and remaining unsupported features are published.
- Type/effect/ownership restrictions are documented; no experimental feature is marketed as complete.
- Installation, project creation, build, run, and diagnostics work from a clean environment.
- Security reporting, known issues, and a reproducible test command are published.

Alpha work:
- Gather external feedback on syntax, diagnostics, compile time, runtime behavior, installation, and standard-library ergonomics.
- Fix correctness and usability defects before expanding the language surface.
- Validate the compiler on real small projects rather than only synthetic compiler fixtures.
- Add only narrowly scoped features that do not destabilize the locked semantic foundation.

Alpha exit criteria:
- No unresolved critical data-loss, code-generation, memory-safety, or sandbox-boundary defect.
- Supported artifacts can be built and executed from a clean checkout on the published target matrix.
- The language and standard-library limitations are transparent enough for informed experimentation.

Alpha is not production-ready and does not promise backward compatibility.

## 6. Beta Series — feature completeness and compatibility preparation (0.1.0-beta)

**Purpose:** Complete the declared 1.0 feature set and stabilize language and library behavior.

Work:
- Complete the 1.0 language specification and conformance corpus.
- Finish the Tier 1 target set and publish Tier 2/experimental status separately.
- Complete standard-library API documentation, examples, and target coverage.
- Stabilize package metadata, lockfile semantics, dependency resolution, formatter output, generated docs, and minimum LSP behavior.
- Establish compatibility tests for compiler, runtime ABI, package format, and standard-library APIs.
- Publish deprecation policy and migration tooling for any breaking changes still permitted before 1.0.
- Profile compile time, runtime performance, memory use, startup, and binary size using repeatable benchmarks.

Beta exit criteria:
- No planned 1.0 language feature remains unimplemented.
- Public syntax and standard-library APIs are feature complete.
- All Tier 1 targets pass conformance and artifact tests on CI.
- Breaking changes require an explicit migration note; new syntax/features are feature-frozen near the end of Beta.

## 7. Release Candidate — freeze and verify (0.1.0-rc)

**Purpose:** Stop feature development and prove that the release is safe to publish.

Release-candidate rules:
- No new language features, syntax, standard-library surface, or ABI changes.
- Accept only critical fixes, portability corrections, documentation fixes, and release-blocking regressions.
- Run the complete compiler, runtime, ownership, effect, package, standard-library, backend, and artifact conformance suites.
- Run deterministic fuzzing, security audits, dependency audits, and supported-target CI.
- Verify clean installation, reproducible builds, package integrity, generated documentation, and upgrade/migration paths.
- Publish release notes, known limitations, supported target matrix, and checksums for release artifacts.

RC exit criteria:
- No open critical/high release blocker.
- All Tier 1 target jobs and release artifact smoke tests pass.
- No unexplained semantic difference between the normative specification and supported implementation behavior.
- Release candidate validation is repeatable from a clean checkout.

## 8. Stable Release — Seira 1.0.0

Seira 1.0.0 is reached only when the project can make and keep the following commitments:

| Contract | 1.0 requirement |
|---|---|
| Language specification | Versioned normative grammar and semantics with a conformance suite |
| Compatibility | Documented source, package, standard-library, and runtime ABI compatibility rules |
| Compiler | Deterministic diagnostics, verified IR pipeline, and no known critical soundness defect |
| Ownership/resources | Specified and enforced safety model across all supported control-flow and call boundaries |
| Effects/capabilities | Explicit, consistent host-effect model with no hidden ambient access |
| Backends | Real native and WASM artifacts for the published Tier 1 target matrix |
| Runtime ABI | Versioned ABI with documented compatibility and host integration contracts |
| Standard library | Documented, tested, target-aware modules with deprecation policy |
| Toolchain | Reproducible build/test/package workflows and minimum editor support |
| Quality | Clean CI, security policy, reliability suite, benchmarks, migration docs, and release process |

A target, language feature, or library API is not part of the 1.0 promise merely because a type, folder, manifest entry, or interface exists. It must have implementation, documentation, and test evidence.

## 9. Post-1.0 direction (1.1+)

After 1.0, prioritize ecosystem and capability growth without weakening the core compatibility contract:

- Expand native architecture and operating-system coverage based on real contributor and user demand.
- Improve optimization, link-time optimization, incremental compilation, caching, and compile-time diagnostics based on benchmark evidence.
- Explore advanced generic features, associated types, dynamic trait objects, specialization, macros, and metaprogramming only through RFCs.
- Consider debugger, profiler, package registry services, richer LSP refactoring, and a browser playground.
- Evaluate a native compiler-core implementation only if measured maintenance, performance, or portability constraints justify it.
- Explore async runtime and concurrency expansion only after the safety and effect model is stable.
- Maintain semver, ABI, package, and standard-library compatibility promises.

These are directions for evaluation, not features promised by 1.0.

---

## 10. Cross-milestone quality gates

Every milestone must pass the gates relevant to its scope before it is marked complete:

### Semantics and correctness
- Every new language or MIR behavior has a written rule before implementation.
- Add positive, negative, edge-case, and regression tests.
- Preserve AST/MIR differential tests for the common supported subset.
- Preserve verifier-before-optimizer and verifier-after-each-optimization-pass invariants.
- Unsupported operations and target combinations fail closed with stable diagnostics.
- Test deterministic behavior, source spans, resource cleanup, panic paths, and cross-module calls where applicable.

### Compiler and runtime quality
- `npm run typecheck` passes.
- `npm test` passes with no unexplained skips or flaky tests.
- CLI smoke tests pass for version, info, check, and every changed command.
- `npm audit --audit-level=high` passes or has a documented, reviewed exception.
- Native/WASM changes include real artifact inspection and execution tests, not interface-only tests.
- Performance claims include before/after benchmark data and reproducible commands.

### Platform and release quality
- Run the supported OS/Node CI matrix and target-specific jobs.
- Treat target support as a tested matrix, not a list of aspirations.
- Update README, CHANGELOG, package metadata, lockfiles, Seira.toml, CLI version/status, and architecture documentation together when a release version changes.
- Update this roadmap only when milestone scope or status genuinely changes.
- Keep `main`, `develop`, and `dev-infra` responsibilities intact; all product milestones merge to `develop` through reviewed temporary branches.
- Do not merge a documentation or implementation PR to `main` merely to make the public branch appear current; use the release process.

## 11. Milestone status tracker

| Milestone | Intended release | Status at audit | Notes |
|---|---:|---|---|
| P1.19 — MIR Interpreter Foundation | 0.0.20-d | Complete on develop | Bounded experimental scalar/CFG interpreter; not the default runtime |
| P1.20 — Differential Conformance Expansion | 0.0.21-d | Planned | Next milestone |
| P1.21 — MIR Runtime Semantics | 0.0.22-d | Planned | Depends on conformance harness |
| P1.22 — Runtime Host ABI and Capabilities | 0.0.23-d | Planned | Requires explicit host/effect contracts |
| P1.23 — Native Backend Vertical Slice | 0.0.24-d | Planned | First target and ABI require RFC |
| P1.24 — WebAssembly Backend Vertical Slice | 0.0.25-d | Planned | WASM runtime profile requires RFC |
| P1.25 — Cross-Target Backend and Build Pipeline | 0.0.26-d | Planned | Expand beyond vertical slices |
| P1.26 — Type, Ownership, and Lifetime Soundness | 0.0.27-d | Planned | Resolve or explicitly constrain safety gaps |
| P1.27 — Effects and Structured Execution | 0.0.28-d | Planned | Full host capability semantics; async only after design lock |
| P1.28 — Standard Library and Package Ecosystem | 0.0.29-d | Planned | Portable APIs and reproducible dependencies |
| P1.29 — Developer Tooling and Development Exit | 0.0.30-d | Planned | Alpha entry gate |
| Alpha | 0.1.0-alpha | Planned | Real experimental artifacts |
| Beta | 0.1.0-beta | Planned | Feature complete and compatibility preparation |
| Release Candidate | 0.1.0-rc | Planned | Feature freeze and release verification |
| Stable | 1.0.0 | Planned | Full compatibility and support commitments |

## 12. Change control and ownership

- Milestone changes that affect syntax, types, ownership, effects, ABI, runtime behavior, or package compatibility require an RFC under [docs/rfcs](../rfcs/README.md).
- Implementation must not outrun the approved semantic specification.
- A milestone is complete only after implementation, tests, audits, documentation, CI, and reviewed merge evidence exist.
- If a dependency milestone slips, later milestones remain planned; do not bypass a missing semantic/runtime contract to preserve a release number.
- Scope reductions must be reflected in the supported-feature matrix and release notes, not hidden in documentation wording.
- Update this roadmap together with the current-state architecture document and changelog when the baseline or milestone status changes.

---

**North-star rule:** Seira 1.0 is not defined by a feature count. It is defined by a language contract users can trust, compiler and runtime behavior that match that contract, real artifacts for explicitly supported targets, and a toolchain that can be reproduced and maintained.
