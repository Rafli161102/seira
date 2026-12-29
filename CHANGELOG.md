# Changelog

## [Unreleased]

### P1.20 — Differential Conformance (in progress)
- Added type-preserving AST/MIR scalar normalization, typed scalar parity cases, a fixed-seed bounded integer program corpus, and deterministic unsupported-op diagnostic checks. Aggregate/reference/resource parity remains deferred until the corresponding MIR runtime semantics exist.


### Documentation
- Added the master roadmap from the 0.0.20-d Development baseline through Alpha, Beta, Release Candidate, and Seira 1.0.0; it extends the existing P1.19–P1.24 plan.


### P1.19 — Post-merge CI correction
- Restored resolver lookup for bare `BindingStmt` to the current lexical scope, preserving nested block shadowing instead of treating inner declarations as assignments to outer bindings.
- Kept explicit assignment/compound assignment as the mutation path and updated loop mutation fixtures to use `count += 1`.
- Verified the corrective PR #27 on all six CI combinations (Ubuntu/macOS/Windows × Node.js 22/24); the merged develop commit's CI run #190 also passed all six jobs.

### Repository Engineering
- Added an audited current-state architecture reference and historical P1.13–P1.18 roadmap references and the new P1.19–P1.24 roadmap.
- Marked Seed-era architecture documents as historical baselines.
- Added ancestry-checked automatic cleanup for merged temporary branches and a guarded manual cleanup workflow.
- Added a P1.18 backend readiness contract and P1.19 bounded MIR interpreter without claiming operational native or WASM emission.



## [0.0.20-d] - 2026-10-31

### P1.19 — MIR Interpreter Foundation
- Added an experimental MIR interpreter with verified SSA value execution, simultaneous block-parameter transfer, strict boolean branches, and direct calls within the current MIR module.
- Added scalar constants, Int/UInt/Float arithmetic and comparisons, primitive equality, String concatenation, numeric negation, and Bool negation.
- Added configurable instruction/terminator step and call-depth limits.
- Added fail-closed handling for unsupported opcodes (E9101), runtime faults (E9102), invalid MIR (E9003), missing entry functions (E9100), and execution limits (E9103/E9104).
- Added AST-versus-MIR differential tests for function calls, loops, conditional branches, and scalar return values.
- Added loop-carried and compound-assignment differential regression coverage using Seira's explicit mutation operator, while preserving bare-binding lexical shadowing semantics.
- Kept the AST tree-walking evaluator as the default runtime; no native or WASM emitter was added.

## [0.0.19-d] - 2026-10-31

### P1.18 — Backend Readiness Contract
- Added a versioned backend ABI contract and explicit target descriptors for native and wasm32 profiles.
- Added validation for target triple, object format, pointer width, endianness, alignment, integer widths, calling convention, runtime ABI version/symbols, and target capabilities.
- Added a backend request validator that checks both the target contract and MIR verifier result.
- Made CompilerBackend reject invalid MIR with E9003 before returning E9001 for the still-unimplemented code generator.
- Added tests for native/wasm32 contract shape, invalid ABI/layout combinations, invalid MIR rejection, and the explicit unsupported-emitter boundary.
- No LLVM/native or WASM emitter was added; artifact generation remains unimplemented.

## [0.0.18-d] - 2026-10-31

### P1.17 — Compiler Conformance & Deterministic Testing
- Added a Development semantic conformance matrix for generic inference, mutable-reference syntax, explicit effect boundaries, invalid pure-to-effectful calls, type errors, and parser rejection cases.
- Added deterministic repeated-compilation checks for diagnostic code and source-span stability.
- Added bounded deterministic lexer token fuzzing across valid and invalid token fragments, asserting EOF presence and monotonic in-range source spans.
- Kept true AST-versus-MIR differential execution explicitly deferred because no MIR interpreter or native/WASM emitter exists.

## [0.0.17-d] - 2026-10-31

### P1.16 — MIR Optimization Foundation
- Added conservative typed-MIR constant folding for supported integer/float arithmetic, comparisons, and selected unary operations.
- Simplified constant conditional branches and removed unreachable basic blocks.
- Added dead pure-operation elimination while retaining calls, resource events, dereferences, potentially trapping division, and unknown operations.
- Preserved and remapped resource event positions when preceding pure operations are removed.
- Added an Optimize compiler checkpoint, a named MIR pass manager, and MIR verification after every optimization pass.
- Kept optimization disabled by default at optLevel 0; optLevel 2/3 currently reuse the conservative pass set.

## [0.0.16-d] - 2026-10-31

### P1.15 — Effect System Foundation
- Added an initial effect boundary for explicit `fn name!` declarations and effectful function types.
- Pure functions calling effectful callees now receive `E8001`; effectful callers may invoke effectful callees.
- Preserved top-level script calls as the explicit host boundary.
- Included effect markers in trait method implementation compatibility checks (`E4006`).
- Added an EffectCheck compiler checkpoint after effect-aware type checking and regression coverage for pure/effectful calls, function types, trait signatures, and the driver stage.
- Deferred full effect inference, algebraic effect handlers, capability-to-effect classification for built-in host operations, and effect polymorphism.

## [0.0.15-d] - 2026-10-31

### P1.14 — Type System Hardening
- Made generic unification transactional: failed nested matches no longer leak partially inferred substitutions.
- Repeated occurrences of a generic parameter now require the same structural type instead of accepting either-direction assignability.
- Unknown input types are provisional and may be refined by later concrete arguments; they do not block valid inference.
- Included the effect marker when unifying function types.
- Made function-parameter compatibility invariant until Seira defines a formal subtype/variance model; return types retain their existing assignability rule.
- Added regressions for repeated generic conflicts, rollback, unknown refinement, pure/effectful function mismatches, callback compatibility, and a source-level conflicting-generic call.

## [0.0.14-d] - 2026-10-31

### P1.13 — Ownership & Borrow Checker Hardening
- Fixed an unsound CFG-join merge that selected one owner when a reference could originate from different owners on predecessor paths.
- Added a conservative unknown-owner identity so a joined reference aliases every possible root owner.
- Preserved conservative parent suspension when joined child reborrows can originate from different parents.
- Added a synthetic MIR regression with two predecessor blocks and a conflicting mutable borrow after the join.
- Updated architecture status and documented the remaining alias/lifetime limitations.
- Kept general interprocedural alias propagation, reference escapes, and closure-capture ownership out of scope.

## [0.0.13-d] - 2026-10-31

### P1.12 — Runtime Map Key References & Collection Safety
- Added shared and mutable references to existing Map values through literal and dynamic key expressions.
- Kept ordinary safe Map indexing unchanged: `scores[key]` still returns `Option<V>`, while borrowing an existing entry refers to its stored value `V`.
- Added ordered Map-key runtime projections; dereference reads and writes resolve entries using Seira structural key equality.
- Mutable dereference updates rebuild the Map value entry while preserving its original key, entry order, and all sibling entries.
- Added type checking for Map key/value references and rejected mutable borrows rooted in immutable bindings.
- Added MIR Map places with key-type-aware literal segments and a dynamic-key wildcard. Distinct constant keys may be borrowed independently; a dynamic key conservatively aliases every Map key.
- Preserved key/index expressions as MIR operands so dynamic key evaluation and liveness are not erased during place lowering.
- Missing Map keys fail with a structured runtime diagnostic; this milestone does not implicitly insert new keys through a borrow.
- Added runtime, typecheck, and ownership regressions for mutation, reborrowing, dynamic aliases, disjoint keys, key type mismatches, and missing keys.
- Kept Map key mutation, reference escapes, and general interprocedural alias propagation out of scope.

## [0.0.12-d] - 2026-10-31

### P1.11 — Runtime List Index References & Alias Safety
- Added shared and mutable references to List elements through constant and dynamic index expressions.
- Kept ordinary safe List indexing unchanged: `values[index]` still returns `Option<T>`, while `&values[index]` and `&mut values[index]` refer to the element `T`.
- Added runtime List index projections to reference paths, including nested List/Tuple/Struct paths and copy-on-write mutation that preserves sibling values.
- Added MIR List place projections: constant positions use distinct path segments, while dynamic positions use a conservative wildcard that aliases any List index at the same path depth.
- Made indexed List reads place-sensitive in ownership analysis so disjoint constant positions remain accessible during another position's mutable loan.
- Added typecheck, ownership, and execution regressions for shared/mutable indexed references, dynamic alias conflicts, disjoint constant positions, reborrowing, and out-of-range access.
- Deliberately deferred Map index references, reference escapes, and general interprocedural alias propagation.

## [0.0.11-d] - 2026-10-31

### P1.10 — Runtime Struct Values & Field References
- Added first-class runtime Struct values with a type name and named field storage.
- Added positional struct constructor calls following declaration field order (for example, `Person("Mika", 23)`) with constructor arity and field type validation.
- Added runtime struct member reads and shared/mutable references to named fields, including nested mixed paths such as `player.stats.score`.
- Generalized runtime references to preserve ordered tuple-position and struct-field projections through dereference reads, mutable writes, and reborrowing.
- Made mutable dereference writes rebuild nested immutable tuple/struct containers from the modified leaf to the root binding without disturbing siblings.
- Added execution, typecheck, and ownership regressions for construction, field access, disjoint field loans, overlapping loans, nested mutation, and reborrow paths.
- Kept dynamic list/map index borrowing and named-argument struct constructors deferred.

### P1.9 — Runtime Tuple-Projection References
- Added runtime shared and mutable references to positional tuple places, including nested projections such as `&pair.0` and `&mut pair.1.0`.
- Preserved tuple projection paths through reference values and shared/mutable reborrows.
- Extended postfix parsing for chained tuple positions such as `pair.1.0`, which the numeric lexer otherwise groups into a float token after a dot.
- Made dereference reads resolve the projected tuple element and mutable dereference writes rebuild tuples from the modified leaf to the root binding, retaining sibling values.
- Included tuple projection paths in runtime reference formatting and structural reference equality.
- Added execution regressions for shared tuple reads, nested mutable tuple updates, sibling preservation, and reborrow path retention.
- Added compiler/ownership regressions proving disjoint tuple positions lower to independent MIR places while overlapping borrows of the same position are rejected.
- Kept dynamic list/map index borrowing and runtime references to user-defined struct fields deferred.

### P1.8 — Place-Sensitive & Field-Sensitive Borrowing
- Added MIR place-path metadata for borrows of named struct fields and nested field projections.
- Added overlap-aware loan conflict analysis: disjoint field paths can be borrowed independently, while identical and parent/nested paths conflict.
- Lowered field reads with root binding and projection metadata so ownership checks can permit disjoint field reads while rejecting access to borrowed fields.
- Extended source borrow validation to permit field projections rooted at named local bindings and to require a mutable root for mutable field borrows.
- Added typecheck, MIR lowering, and ownership regression tests for disjoint, overlapping, and nested field places.
- Documented the MIR/compiler scope and deferred tuple/index projections and runtime user-defined struct field references.

### P1.7 — Reborrowing & Loan Hierarchy
- Added source syntax for shared and mutable reborrows through dereference (`&*reference`, `&mut *reference`).
- Extended MIR borrow operations with explicit reborrow metadata so lowering preserves the parent reference instead of loading a copied value.
- Added parent-child loan relationships, shared-child coexistence, mutable-child exclusivity, and parent-reference suspension while exclusive child loans are live.
- Restored parent reference access after child loan expiration/end and rejected mutable reborrows from shared parents.
- Updated runtime reborrow evaluation to retain the original lexical binding cell and enforce parent mutability.
- Added typecheck, ownership, and execution regression tests; updated README and ownership/reference architecture documentation.

### P1.6 — MIR-Based Loan Liveness & Non-Lexical Lifetimes
- Added backward MIR CFG value-liveness analysis, including branch-edge argument to block-parameter mapping.
- Ended local and incoming reference loans after their last semantic SSA use; synthetic `borrow.end` markers are excluded from liveness so they do not extend a borrow.
- Preserved explicit lexical cleanup markers as harmless when the corresponding loan has already ended through liveness.
- Added a regression test proving that the original owner can be accessed after the last use of a mutable reference, before lexical scope exit.
- Updated README and ownership/reference architecture documentation to describe the initial NLL boundary and remaining limitations.

### P1.5 — Dereference & Borrowed Mutation

- Added prefix dereference syntax (`*reference`) and type-checked it against shared/mutable reference types.
- Added assignment and compound-assignment through mutable references (`*reference = value`, `*reference += value`); shared-reference writes are rejected with `E3008`.
- Lowered dereference reads/writes into MIR `deref.load` and `deref.store` operations.
- Extended ownership analysis to recognize incoming reference parameters and enforce mutable-only dereference stores.
- Replaced runtime reference erasure with reference values that point to the original lexical binding cell, enabling reads and writes through function parameters.
- Added parser, type-checker, MIR/ownership, and runtime regression tests for borrowed mutation.
- Updated README and reference/ownership architecture documentation to reflect the enabled syntax and remaining lifetime limitations.

### P1.4 — Reference Types & Borrow Syntax

- Added `&T` and `&mut T` reference annotations plus `&value` and `&mut value` borrow expressions.
- Added reference-aware structural type checking and HIR type lowering.
- Lowered shared/mutable borrows into MIR and emitted lexical `borrow.end` operations.
- Connected MIR operand reads to ownership analysis so an active mutable loan blocks direct owner access.
- Added `E3008` diagnostics for unsupported borrow places, mutable borrowing of immutable bindings, and reference escapes. Full lifetime inference/NLL and dereference syntax remain future work.


All notable changes to the Seira programming language will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to the Seira Staged Versioning Model:
- **Seed Series**: `0.0.1-s` through `0.0.10-s`
- **Development Series**: `0.0.11-d` through `0.0.30-d`
- **Alpha Series**: `0.1.0-alpha.1` through `0.1.0-alpha.10`
- **Beta Series**: `0.1.0-beta.1` through `0.1.0-beta.10`
- **Release Candidates**: `0.1.0-rc.1` ...
- **Stable**: `1.0.0`

### Added
- Added MIR ownership and borrow analysis as the ResourceCheck compiler stage, with CFG data-flow for resource acquisition/release, move state, shared/mutable borrow conflicts, and borrow lifetime validation.
- Added ordered MIR resource events and verifier checks for event positions.
- Added ownership/borrow regression tests for use-after-release, double release, leaks across branch merges, move errors, shared borrows, mutable-borrow conflicts, and escaping loans.
- Documented ownership-analysis opcodes, diagnostics, and current front-end limitations in docs/architecture/ownership.md.
- Implemented the HIR-to-MIR lowering pipeline with typed SSA values, basic blocks, explicit branch edges, block parameters for value merges, and source-node provenance.
- Lowered assignment expressions into explicit HIR mutation blocks with single-evaluation RHS temporaries and preserved assignment results.
- Updated `seira info` to report HIR and MIR as active development pipeline stages while native/WASM code generation remains reserved.
- Added SSA block-parameter merges for mutable bindings across `if` branches and loop-carried values across loop headers, back-edges, exits, `break`, and `continue` edges.
- Added MIR verifier checks for undefined and duplicate value definitions, use-before-definition, control-flow dominance, Boolean branch conditions, branch-target validity, block-argument arity, and edge argument type compatibility.
- Preserved lexical binding scopes while lowering nested HIR blocks and iterator loop bindings.
- Lowered expressions, calls, collections, closures, conditionals, match dispatch, loops, early returns, and `with` resource acquire/release operations into MIR operations and control flow.
- Added MIR structural validation for entry blocks, unique definitions, branch targets, and block-argument arity; the compiler driver now validates MIR before exposing it.
- Added MIR pipeline and resource-lifecycle regression tests.

### Fixed
- Hardened module discovery by refusing symbolic links and checking canonical paths against the source root.
- Restricted workspace members to real directories contained within the workspace root.
- Integrated workspace member maps into package dependency resolution.
- Kept module dependency graphs package-scoped so identical module paths in different packages cannot overwrite one another.
- Made package checksums independent of absolute checkout location and added strict lockfile parsing, dependency round-tripping, and checksum verification.
- Corrected virtual file mode handling for `w+`, `a`, and `a+`; unsupported modes now return `Result.Err`.
- Routed `print` and `println` through the same captured runtime output sink.
- Added npm dependency auditing to the cross-platform CI workflow.

### Notes
- Runtime file I/O remains an in-memory virtual filesystem. A native filesystem host adapter is still future work; this change does not claim real operating-system file access.
- Changes are being developed on the existing `develop` branch; no additional branch was created.

## [0.0.10-s] - 2026-10-01

### Added
- **I/O & Resource Boundary Foundation v1.0**:
  - Implemented composable capability architecture: `Reader`, `Writer`, `Seekable`, `Flushable`, `Sized`, `Resource`.
  - Established strict Byte/Text boundary: `Byte`, `Bytes`, `Char`, `String` distinct types; conversion requires explicit `encode` / `decode`; implicit byte<->text coercion is strictly prohibited.
  - Implemented encoding foundation: standard UTF-8 (default), ASCII, UTF-16LE/BE, UTF-32LE/BE support with deterministic `Result` types and structured error reporting (`InvalidEncoding`, `UnexpectedEof`, `UnsupportedEncoding`).
  - Added first-class immutable, normalized `Path` type distinct from `String` with composable operations (`join`, `parent`, `file_name`, `extension`, `is_absolute`, `normalize`).
  - Added safe, deterministic `File` I/O foundation: lifecycle `open` -> `use` -> `close`; operations on closed files or mode violations return deterministic `Result.Err` (`AlreadyClosed`, `PermissionDenied`, `NotFound`, `InvalidSeek`).
  - Integrated deterministic `with` statement resource management: guaranteed cleanup in strict LIFO order across all exit paths (normal scope exit, early return, break, continue, and panic).
  - Refined memory I/O: capability-separated `MemoryReader` (`Reader` + `Seekable` + `Sized`), `MemoryWriter` (`Writer` + `Flushable` + `Sized`), and `MemoryStream` (all 5 capabilities) enabling fast, hermetic testing without OS or network side effects.

### Fixed
- **Canonical Built-in Trait Registry (P1-1)**:
  - Unified built-in trait definitions in `compiler/resolver/builtin_traits.ts`, attaching canonical `TraitDecl` AST nodes to global scope symbols in the Resolver and pre-populating `TypeChecker.this.traits`.
  - Fixed user-defined implementations of standard traits (`Reader`, `Writer`, `Seekable`, `Flushable`, `Sized`, `Resource`, `Iterator`).
  - Preserved contract validation: missing required methods (`E4004`), signature mismatches (`E4006`), and extraneous methods (`E4004`).
  - Protected all 14 built-in traits against user shadowing (`E2002`).
- **Static Resource Validation for `with` (P1-2)**:
  - Enforced static resource constraint validation in `TypeChecker`, rejecting primitive values (`Int`, `String`, `Bool`), options, and un-unwrapped `Result<File, E>` wrappers with actionable diagnostics (`E3001`).
- **Unicode Scalar Boundary Handling (P1-3)**:
  - Ensured `MemoryReader` and `MemoryStream` slice strings along Unicode scalar code points instead of UTF-16 code units, preventing surrogate pair corruption on emoji and non-BMP characters.
- **Member Method Lookup Diagnostics (P1-4)**:
  - Emitted `E3003` for invalid method calls on known built-in types while avoiding spurious diagnostics on user-defined structs.
- **Type Equivalence & Covariance**:
  - Equated primitive `Unit` and 0-element tuple `()` in `areTypesEqual` and `isTypeAssignable` to support canonical `Result<Unit, String>` returns.
  - Implemented sound covariance for immutable value containers `Option<T>` and `Result<T, E>`.
- **CI Workflow**:
  - Corrected stale smoke-test path in `.github/workflows/ci.yml` from `examples/hello_world.sra` to canonical `examples/hello_world.sr`.

### Testing
- Added 12 permanent automated regression tests under Category I (`tests/unit/stdlib/io_boundary.test.ts`).
- Full test suite baseline expanded from 376 to 388 passing tests (0 failures, 0 skipped, 0 cancelled).
- TypeScript static typecheck verified with 0 errors (`tsc --noEmit`).

### Audit
- Completed Independent Re-Audit #3 with verdict: **AUDIT PASS WITH NON-BLOCKING FINDINGS**.

### Deferred
- Runtime evaluator host duck-typing fallback in resource cleanup (`FINDING-P2-01`) deferred to future runtime refactoring.

## [0.0.9-s] - 2026-10-01

### Added
- **Standard Library & Core Contract Foundation Architecture**:
  - Established formal architectural boundaries separating Language Core, Compiler Intrinsics, Runtime Execution, Standard Library (`std`), and External Packages.
  - Added native `std` package containing `std.core`, `std.option`, `std.result`, `std.collections`, `std.iter`, and `std.io`.
- **Intentionally Minimal Prelude**:
  - Global scope includes only fundamental value types (`Option`, `Result`, `Some`, `None`, `Ok`, `Err`), basic traits, output primitives (`print`, `println`), memory I/O primitives (`MemoryReader`, `MemoryWriter`, `MemoryStream`), resource acquisition (`open_resource`), and foundational iteration combinators.
  - Heavy subsystems (HTTP, Database, Process, Filesystem, Crypto) remain strictly excluded from the Prelude.
- **Option & Result Contracts**:
  - First-class `Option<T>` and `Result<T, E>` with no language-level `null` or `undefined`.
  - Functional combinators: `is_some`, `is_none`, `unwrap`, `expect`, `unwrap_or`, `unwrap_or_else`, `map`, `and_then`, `or_else` on `Option`.
  - Functional combinators: `is_ok`, `is_err`, `unwrap`, `expect`, `unwrap_or`, `unwrap_or_else`, `map`, `map_err`, `and_then`, `or_else` on `Result`.
  - Question mark operator (`?`) preserves value unwrapping and error propagation without JavaScript exception semantics.
  - Fallback operator (`??`) preserves lazy fallback evaluation.
- **Core Traits**:
  - Statically checked, deterministic traits: `Eq`, `Ord`, `Hash`, `Display`, `Debug`, `Clone`, `Default`, `Iterator`, `Reader`, `Writer`.
  - Value equality (`Eq`) and structural equality independent of JavaScript object identity.
  - Ordering (`Ord`) support in generic parameter constraints and comparison operators (`<`, `>`, `<=`, `>=`).
- **Collections Foundation**:
  - Generic, immutable-by-default `List`, `Map`, `Set`, and `Tuple`.
  - Safe indexing returning `Option<T>` on `List`, `Tuple`, and `Map` (`items[idx] -> Option<T>`).
  - Structural value equality across all collection types.
  - Foundation methods: `length`, `is_empty`, `contains`, `first`, `last`, `push`, `insert`, `remove`, `keys`, `values`.
- **Iterator Foundation**:
  - Lazy traversal computations with materialization boundary (`collect`).
  - Pipeline-friendly combinators: `next`, `map`, `filter`, `take`, `skip`, `enumerate`, `zip`, `fold`, `reduce`, `collect`.
  - Zero hidden parallelism and strict deterministic execution order.
- **Reader / Writer & Memory I/O**:
  - Abstract `Reader` and `Writer` contracts.
  - Hermetic in-memory test doubles: `MemoryReader`, `MemoryWriter`, and `MemoryStream` providing deterministic testing without operating system or network side effects.
- **Resource Management (`with`)**:
  - `with res = expr { ... }` and `with expr as res { ... }` syntax.
  - Deterministic LIFO cleanup order for nested resources.
  - Preservation of primary execution errors alongside resource cleanup error context.
- **String Foundation APIs**:
  - Immutable UTF-8 string foundation methods: `length`, `is_empty`, `contains`, `starts_with`, `ends_with`, `trim`, `split`, `replace`, `chars`, `bytes`.

## [0.0.8-s] - 2026-10-01

### Added
- **Canonical `.sr` Extension & `sr` CLI**:
  - Adopted `.sr` as the canonical source file extension for Seira, preserving full backward compatibility with `.sra`.
  - Added canonical `sr` command launcher (`bin/sr`) and CLI short command aliases (`r`, `c`, `b`, `t`, `f`, `i`, `v`, `h`).
  - Added `sr info` reporting active module and package pipeline stages, platform details, and active manifest metadata.
  - Added `sr init [path]` scaffolding standard project manifest (`Seira.toml`) and entry point (`src/main.sr`).
- **Single-File & Package Mode Compatibility**:
  - **Single-file mode**: execute standalone source scripts directly (`sr run script.sr`, `sr check script.sr`) without requiring a package manifest.
  - **Package mode**: execute and check full projects (`sr run`, `sr check`) driven by `Seira.toml`.
- **Filesystem Module Model & Deterministic Discovery**:
  - Filesystem is the module map: `src/user.sr` maps to module `user`, `src/http/client.sr` maps to module `http.client`. No mandatory file-top module declaration required.
  - Deterministic module ordering across platforms.
  - Source root boundaries strictly enforced; directory traversal escaping package source root rejected with `E6013`.
  - Duplicate module identities rejected with `E6003`.
- **Package Manifest (`Seira.toml`) & SHA-256 Lockfile (`Seira.lock`)**:
  - Manifest parser and semantic validator (`compiler/module/manifest.ts`) enforcing package name, SemVer 2.x versions, edition, dependencies, and workspace sections.
  - Duplicate keys/sections rejected with `E6010`.
  - Malformed dependencies rejected with `E6011`.
  - Deterministic SHA-256 source integrity lockfile (`Seira.lock`) architecture.
- **Import, Use, Alias & Re-Export Semantics**:
  - `import module [as alias]`: module-level import allowing qualified symbol access (`module.Symbol`).
  - `use module.Symbol [as alias]`: symbol import bringing declarations into local lexical scope. Aliases change local name without altering type identity.
  - `pub use module.Symbol`: public re-export enabling package facade modules (`src/lib.sr`). Re-exporting private symbols rejected with `E6015`.
  - Wildcard imports strictly forbidden: `use *` and `import *` rejected with `E6007` and `E6006`.
- **Visibility & Cross-Module Boundaries**:
  - Declarations are private by default; public declarations require `pub` modifier (`pub fn`, `pub type`, `pub trait`, `pub const`).
  - Accessing private declarations from outside their module boundary rejected with `E6005`.
  - Cross-module nominal type identity preserved across packages and modules (`package::module::declaration`).
  - Generic types, generic functions, type aliases, union types, and traits operate seamlessly across module boundaries.
- **Cycle Detection**:
  - Deterministic topological dependency sorting and circular dependency rejection for internal modules (`E6008`).
  - Deterministic package dependency graph resolution and circular package dependency rejection (`E6012`).
- **Global Mutable State Prohibition**:
  - Prohibited module-scope mutable bindings (`mut x = ...`) with `E2003`. Module-level constants (`const`) are fully supported.
- **Workspace Foundation**:
  - Multi-package workspace support via `[workspace] members = [...]` in root `Seira.toml`.
  - Deterministic member package discovery and workspace dependency resolution (`shared = { path = "../shared" }`).
- **Diagnostic Family (E6xxx — Module & Package)**:
  - `E6001`: Module not found
  - `E6002`: Symbol not found
  - `E6003`: Duplicate module
  - `E6004`: Duplicate declaration
  - `E6005`: Private symbol access
  - `E6006`: Invalid import (wildcard import rejected)
  - `E6007`: Invalid use (wildcard use rejected)
  - `E6008`: Cyclic module dependency detected
  - `E6009`: Package not found
  - `E6010`: Invalid package manifest
  - `E6011`: Invalid dependency
  - `E6012`: Cyclic package dependency detected
  - `E6013`: Invalid module path
  - `E6014`: Duplicate package
  - `E6015`: Invalid re-export
- **Testing & Quality Assurance**:
  - Added comprehensive test suites: `tests/unit/module/module.test.ts` (25 test suites) and `tests/unit/cli/cli.test.ts` (7 test suites).
  - Test suite expanded from 232 to 264 passing tests with 100% pass rate.

---

## [0.0.7-s] - 2026-09-30

### Added
- **Generic Types & Functions**:
  - Generic parameters on types and structs: `type Box<T> { value: T }`. Generic parameters exist strictly in type context; unknown generic parameter emits `E2001`, duplicate parameter emits `E4001`, and treating a generic parameter as a runtime value emits `E2001`.
  - Generic functions: `fn identity<T>(value: T) -> T { value }`. Generic parameter scope is strictly lexical to the function declaration.
  - Bidirectional generic argument inference (`unifyTypes`): infers type arguments from arguments (e.g. `identity(10)` -> `T = Int`).
  - Explicit generic invocation: `identity<Int>(10)` supported with safe parser lookahead without ambiguity with `<` comparison. Explicit argument count mismatch emits `E4001`.
  - Generic inference failure detection: functions with uninferred generic parameters produce structured diagnostic `E4002`.
- **Type Aliases**:
  - `type UserId = Int`: Transparent structural type equivalence (`UserId ≡ Int`). Does not introduce nominal newtype semantics.
- **Union Types**:
  - `type ID = Int | String`: Discriminated union maintaining a finite set of variants.
  - Static safety: Operations must be valid across all union variants; invalid operations produce structured diagnostic `E3002`.
  - Seamless integration with existing pattern matching (`match`).
- **Function Types & Contextual Lambda Typing**:
  - First-class function type syntax and semantics: `(Int) -> Int`, `(String, Int) -> Bool`.
  - Parameter contravariance and return covariance compatibility checking.
  - Higher-order generic functions: `fn apply<T, R>(f: (T) -> R, value: T) -> R { f(value) }`.
  - Contextual lambda parameter typing: unannotated lambda parameters infer types from contextual function types (e.g. `apply(x => x * 2, 10)` infers `x: Int`).
- **Option<T> & Result<T, E> Generic Integration**:
  - Generic `Option<T>` (`Some(T)` and contextually-typed `None`).
  - Generic `Result<T, E>` (`Ok(T)` and `Err(E)`). Validates both value and error parameters statically.
  - Propagation (`?`) and fallback (`??`) compose cleanly with generic instantiations.
- **Trait Foundation & Static Resolution**:
  - Trait declarations: `trait Printable { fn print() }` defining compile-time contracts.
  - Trait implementations: `impl Target: Trait { fn method() { ... } }` checked statically.
  - Missing trait method raises `E4004`.
  - Trait method signature mismatch raises `E4006`.
  - Duplicate trait implementations for the same Type + Trait pair rejected with `E4005`.
  - Trait constraints: `<T: Printable>` validated statically at call sites; unsatisfied constraints emit `E4003`.
  - Static trait dispatch: resolved deterministically at compile time. Zero runtime dynamic dispatch, vtables, or `dyn Trait`.
- **Pipeline Generic Typing**:
  - Piped expressions (`value |> identity`) infer generic arguments directly from the piped input expression.
- **Diagnostic Extensions (E4xxx Family)**:
  - `E4001`: Duplicate generic parameter / Generic argument count mismatch.
  - `E4002`: Generic inference failure.
  - `E4003`: Trait constraint not satisfied.
  - `E4004`: Trait not found / missing required trait method.
  - `E4005`: Duplicate trait implementation.
  - `E4006`: Trait method signature mismatch.
- **Testing**:
  - Added `tests/unit/typecheck/generics.test.ts` (36 test cases) covering all positive and negative generic, alias, union, function type, and trait semantics.
  - Total test suite expanded to 232 tests with 100% pass rate.

---

## [0.0.6-s] - 2026-09-30

### Added
- **Structured Control Flow**:
  - `if` / `if ... else`: Expression-oriented branching producing compatible values. Strict `Bool` condition required (`E3005`).
  - `while <cond> { ... }`: Evaluates strictly `Bool` condition, executing body deterministically.
  - `for <item> in <collection> { ... }`: Iterable over `List` and `Set` collections. Rejects non-iterable types with `E3007`. Scopes loop variable within iteration body.
  - `loop { ... }`: Unconditional explicit repetition without implicit termination.
  - `break`: Exits the innermost loop. Strictly rejected outside loops during name resolution with structured diagnostic `E2004`.
  - `continue`: Skips remainder of current iteration to next iteration. Strictly rejected outside loops during name resolution with structured diagnostic `E2004`.
  - Nested loops, blocks, and early returns (`return`, `?`) compose cleanly with control flow.
- **Pattern Matching Subsystem (`compiler/ast/`, `compiler/typecheck/`, `runtime/execution/`)**:
  - Executable `match <expr> { ... }` expressions producing values with strict left-to-right arm evaluation.
  - Supported pattern models:
    - Literal patterns: `0 => ...`, `"text" => ...`, `true => ...`
    - Wildcard pattern: `_ => ...`
    - Binding patterns: `x => ...` (receives matched value bound in arm scope)
    - Option patterns: `Some(x) => ...`, `None => ...`
    - Result patterns: `Ok(x) => ...`, `Err(e) => ...`
  - Pattern type compatibility checking: Invalid pattern kinds for the scrutinee type produce `E5002`.
  - Static exhaustiveness validation: Non-exhaustive matches (e.g. missing `None`, `Err`, or wildcard fallback) produce `E5001`.
  - Arm value type compatibility: Incompatible branch/arm types produce `E3001`.
- **Collections & Safe Indexing**:
  - `List<T>`: Homogeneous indexed sequence (`[1, 2, 3]`). Enforces type homogeneity on initialization (`E3001`). Safe indexing (`list[index]`) returns `Option<T>` (`Some(val)` for valid index, `None` for out-of-range index; zero runtime panic or JS `undefined`).
  - `Tuple`: Heterogeneous fixed-arity product type (`(1, "two", true)`). Positional numeric member access (`t.0`, `t.1`) statically validated against tuple arity (`E3006`).
  - `Map<K, V>`: Key-value associative collection (`{"a": 1, "b": 2}`). Index lookup (`map[key]`) returns `Option<V>` (`Some(val)` or `None`; zero runtime panic or JS `undefined`).
  - `Set<T>`: Unordered unique collection (`set[1, 2, 3]`). Operations: `.contains(item)` -> `Bool`, `.insert(item)` -> `Unit`, `.remove(item)` -> `Unit`, `.length` -> `Int`.
  - Structural value equality: `==` compares collections element-by-element by value, never by JS reference identity.
  - Immutable by default; mutable updates require explicit `mut` bindings.
- **Functions, Lambdas, Closures & Higher-Order Functions**:
  - First-class lambda expressions: `x => expr`, `(a, b) => expr`, and block lambdas `{ ... }`.
  - Lexical closures: Lambdas capture lexical bindings from enclosing scopes without mutating outer bindings or leaking JS closure state.
  - Higher-order functions: Functions can be passed as arguments, returned from other functions, stored in variables, and invoked through runtime function values.
- **Option & Result Integration**:
  - Integrated `Some`, `None`, `Ok`, `Err` with pattern matching, indexing, fallback operator (`??`), and propagation operator (`?`).
  - `?` operator immediately propagates `None` or `Err` across expressions, block statements, and variable bindings.
- **Pipeline Composition**:
  - Preserved and verified pipeline expressions `data |> f` and `data |> f(extra)`.
  - Full support for pipelines with function values and lambdas: `data |> (x => x * 2)`, `data |> double`.
- **Diagnostic Extensions**:
  - `E2004`: `break` or `continue` outside loop statement.
  - `E3006`: Tuple index out of bounds or invalid member access.
  - `E3007`: Target of `for` loop is not an iterable collection (`List` or `Set`).
  - `E5001`: Non-exhaustive pattern matching in `match` expression.
  - `E5002`: Pattern kind is invalid for the matched expression type.
- **Testing**:
  - Added `tests/unit/execution/data_control.test.ts` covering all control flow, pattern matching, collections, safe indexing, closures, higher-order functions, and negative diagnostic paths.
  - Total test suite expanded to 196 tests with 100% pass rate.

---

## [0.0.5-s] - 2026-09-30

### Added
- **Execution Foundation Pipeline (`runtime/execution/`)**:
  - Connected execution pipeline: `Source -> Compiler (Frontend Check) -> Validated AST -> Tree-Walking Evaluator -> RuntimeOutcome`.
  - Architecture deliberately employs tree-walking AST evaluation for 0.0.5-s to establish observable language semantics without premature backend coupling.
- **Seira Value Model v0.1 (`runtime/execution/values.ts`)**:
  - Implemented explicit runtime representations: `Int` (arbitrary-precision BigInt), `UInt`, `Float` (IEEE 754 double), `Bool` (strict true/false, no JS truthiness), `Char`, `String`, `Byte`, `Unit` (`()`), `Option<T>` (`Some`/`None`), `Result<T, E>` (`Ok`/`Err`), `List<T>`, `Function` (closure environment), and `Builtin`.
  - Implemented structural runtime equality (`runtimeValuesEqual`) independent of JavaScript object references.
  - Implemented Seira-idiomatic value formatting (`formatRuntimeValue`).
- **Runtime Outcomes & Panics (`runtime/execution/outcomes.ts`)**:
  - Defined explicit outcome categories: `NormalOutcome`, `ReturnOutcome` (function returns), and `PanicOutcome` (fatal runtime errors).
  - Implemented dedicated runtime diagnostic namespace `R0xxx` (preserving `E5xxx` for Pattern Matching):
    - `R0001`: Division by zero.
    - `R0002`: Unsupported runtime operation.
    - `R0003`: Internal execution state error.
    - `R0004`: Call stack depth exceeded (configurable stack depth limit safeguard).
    - `R0005`: Unsigned integer underflow (`a - b` where `a < b` panics; does not clamp to 0u, wrap, or produce negative UInt).
- **Tree-Walking Evaluator (`runtime/execution/evaluator.ts`)**:
  - Scoped runtime environments (`RuntimeEnvironment`) preserving lexical closure bindings.
  - Top-level function hoisting allowing mutual and forward recursion.
  - Application entry convention: `fn main()` is used as the application entry point when present. Top-level statements are not executed as an additional program body when `main()` is present (preventing dual execution). When `main()` is absent, top-level statements execute normally as scripts. `main` is an application entry convention, not a language keyword or mandatory requirement.
  - Left-to-right deterministic operand evaluation order.
  - Short-circuiting logical operations (`and`, `or`) requiring strict `Bool` operands.
  - Pipeline operator evaluation: `data |> f` ≡ `f(data)`, `data |> f(extra)` ≡ `f(data, extra)`, and chained pipelines.
  - Option fallback operator (`??`) and early propagation operator (`?`).
  - Expression-oriented block semantics where trailing expression statements yield block values.
  - Built-in host I/O primitives: `println`, `print` (full effect system enforcement deferred to Phase 2).
  - Built-in constructors: `Some`, `None`, `Ok`, `Err`.
  - Resource compatibility: `open_resource` and `with` blocks are maintained as Seed-series compatibility mock stubs (production RAII/ownership deferred to Phase 2).
- **Unified Execution Engine Interface (`runtime/execution/engine.ts`)**:
  - `ExecutionEngine.executeSource(source, filePath, config)`: runs source with front-end validation.
  - `ExecutionEngine.executeFile(filePath, config)`: runs file from disk with front-end validation.
  - Returns `ExecutionResult` containing success status, final value, captured output, and diagnostics.
- **Developer Tooling — `seira run` Command (`tools/cli/commands/run.ts`)**:
  - Added `seira run <file.sra>` to CLI: compiles through typechecking and executes the program.
  - Preserves compilation guard: syntax/type errors prevent execution and display formatted compiler diagnostics.
- **Comprehensive Test Suite (`tests/unit/execution/`)**:
  - Added 69 execution unit and integration tests covering value models, environments, arithmetic, UInt underflow, control flow, pipelines, options, entry conventions, and error panics.
  - Updated CLI integration tests with end-to-end `seira run` validation.
  - Test suite now includes 159 automated tests with 100% passing rate.

---

## [0.0.4-s] - 2026-09-30

### Added
- **Language Foundation Semantic Pipeline**:
  - Connected front-end semantic stages: `AST -> Name Resolution -> Basic Type Analysis -> Semantic Validation -> Diagnostics`.
- **Name Resolution Subsystem (`compiler/resolver/`)**:
  - Implemented lexical scope hierarchy (`global`, `module`, `function`, `block`).
  - Added deterministic symbol tables (`Scope`, `SymbolInfo`, `SymbolKind`).
  - Implemented top-level declaration hoisting for functions, structs, enums, and type aliases.
  - Implemented predictable lexical shadowing across nested scopes without accidental outer mutation.
  - Implemented duplicate declaration detection in the same lexical scope (`E2002`).
  - Implemented unresolved identifier detection (`E2001`).
  - Implemented mutability distinction: `x = value` (immutable) vs `mut x = value` (mutable), rejecting reassignment to immutable bindings (`E2003`).
- **Basic Type System & Analysis (`compiler/typecheck/`)**:
  - Established semantic type representations: primitives (`Int`, `UInt`, `Float`, `Bool`, `Char`, `String`, `Byte`, `Unit`, `Unknown`), compounds (`Option<T>`, `Result<T, E>`, `List<T>`, `Tuple`, `Function` `(P1, P2, ...) -> R`), and extensible types (`GenericParam`, `TypeAlias`, `Union`, `Custom`).
  - Implemented structural type equality (`areTypesEqual`, `isTypeAssignable`) independent of JavaScript/TypeScript object reference identity.
  - Implemented deterministic static type inference for literal values and binding expressions.
  - Implemented explicit type annotation verification, rejecting incompatible assignments with `E3001`.
  - Enforced strict Boolean conditions in `if` expressions and logical operators (`and`, `or`, `not`) with zero truthy/falsy coercion (`E3005`, `E3002`).
  - Implemented operator operand typing: arithmetic operations require matching numeric types (`E3002`); string concatenation (`+`) requires two strings; rejected arbitrary mixed-type coercions (`Int + String`, `Int + Float`).
  - Implemented comparison and equality operator typing returning `Bool`.
  - Implemented function semantic validation: parameter validation, function call argument count and type checking (`E3003`), and function return type validation for both expression and block bodies (`E3004`).
  - Implemented Option & Result foundational semantics (`Some`, `None`, `Ok`, `Err`), fallback operator (`??`), and propagation operator (`?`).
  - Implemented pipeline expression validation (`|>`) ensuring pipeline targets are callable and compatible.
- **Diagnostic Extensions**:
  - Added resolution error family `E2xxx` (`E2001`, `E2002`, `E2003`).
  - Added type error family `E3xxx` (`E3001`, `E3002`, `E3003`, `E3004`, `E3005`).
- **Test Suite Expansion**:
  - Added comprehensive unit tests in `tests/unit/resolver/` and `tests/unit/typecheck/`.
  - Added semantic driver execution tests in `tests/compiler/driver.test.ts`.
  - Added semantic fixture verification in `tests/compiler/fixtures.test.ts`.
  - Expanded test suite to 87 passing automated tests.

---

## [0.0.3-s] - 2026-09-30

### Added
- **Compiler Foundation Pipeline**:
  - Connected end-to-end pipeline: `Source -> SourceManager -> Lexer -> Tokens -> Parser -> AST -> Compiler Driver -> Diagnostics`.
- **Lexer & Token Model (`compiler/lexer/`)**:
  - Expanded lexical scanner with full token model according to locked Syntax & Symbol Bible and Operator Matrix.
  - Added scanning for literals: `Int` (decimal, hex `0x`, binary `0b`), `UInt` (`100u`), `Float` (`3.14`), `Bool` (`true`, `false`), `Char` (`'a'`, escape sequences), and `String` (`"..."`).
  - Added range operators (`..`, `..<`), compound assignments (`+=`, `-=`, `*=`, `/=`, `%=`), and expanded keyword recognition (`enum`, `const`, `mut`, `with`, `if`, `else`, `match`, `for`, `while`, `loop`, `break`, `continue`, `pub`, `priv`, `async`, `await`, `pure`, `unsafe`, `self`, `use`).
  - Guaranteed accurate source span preservation across single-line (`//`) and block (`/* ... */`) comments.
  - Enforced strict rejection of banned operators (`++`, `--`, `&&`, `||`, `null`, `===`, `!==`, `::`) with targeted diagnostics and suggestions.
- **Parser Architecture & Precedence Climbing (`compiler/parser/`)**:
  - Implemented Pratt-style precedence climbing adhering to the locked Operator Matrix (Assignment, Pipeline, Option Fallback, Or, And, Equality, Comparison, Range, Additive, Multiplicative, Unary, Postfix, Primary).
  - Implemented bare immutable bindings (`name = expr;`), mutable bindings (`mut name = expr;`), `let` statements, and `const` statements.
  - Implemented function parsing for standard block functions (`fn name(...) -> Type { ... }`) and expression-style functions (`fn name(...) => expr;`).
  - Implemented `if` expressions as both statements and first-class value expressions.
  - Implemented block expressions `{ ... }` with deterministic scoping.
  - Implemented controlled, deterministic error recovery (`synchronize()`) allowing multi-error diagnostic reporting across statements and blocks without cascade crashes.
- **AST Node Hierarchy (`compiler/ast/`)**:
  - Added AST representations for `EnumDecl`, `TypeAliasDecl`, `ConstStmt`, `BindingStmt`, `AssignStmt`, `AssignmentExpr`, `RangeExpr`, `IfExpr`, `BlockExpr`.
  - Guaranteed source span preservation across all AST node kinds.
- **Diagnostics Engine (`compiler/diagnostics/`)**:
  - Integrated diagnostics bag with compiler driver, generating formatted ASCII carets, source line snippets, hints, and suggestions.
- **Test Suite Expansion**:
  - Structured `tests/unit/` into modular directories: `lexer/`, `parser/`, `ast/`, `source/`, `diagnostics/`, `manifest/`.
  - Added fixture verification suite in `tests/compiler/fixtures.test.ts` testing `valid/`, `invalid/`, `diagnostics/`, and `programs/`.
  - Expanded test suite to 61 passing automated tests.

---

## [0.0.2-s] - 2026-09-30

### Added
- **Repository Architecture Foundation**:
  - Established formal subsystem boundaries and decoupled dependency flow (`CLI` -> `Driver` -> `Core` -> `Subsystems` -> `Backend`).
  - Documented strict architectural separation between Compiler, Runtime, Standard Library, and Developer Tooling.
- **Source Management Subsystem (`compiler/source/`)**:
  - Implemented `SourceId`, `SourceFile`, `Span`, `Position`, `LineMap`, and `SourceManager`.
  - Added deterministic $O(\log N)$ binary-search offset-to-line/column coordinate mapping.
  - Enforced zero global mutable source state; instances owned by compilation sessions.
- **Compiler Driver & Session Lifecycle (`compiler/driver/`)**:
  - Implemented `CompilerDriver` orchestrating pipeline stages: `Lex` -> `Parse` -> `Resolve` -> `Typecheck` -> `EffectCheck` -> `ResourceCheck` -> `HIR` -> `MIR` -> `Backend`.
  - Implemented `CompilerContext` managing session lifecycle: `create` -> `configure` -> `load source` -> `compile` -> `collect diagnostics` -> `finish`.
  - Implemented `CompilerConfig` supporting edition, target, profile, optimization levels, and debug flags without hidden environment state.
- **Internal Compiler Error (ICE) Boundary**:
  - Implemented `InternalCompilerError` cleanly distinguishing user code errors from compiler implementation defects.
- **AST Architecture Preparation (`compiler/ast/`)**:
  - Added prepared architectural node types for `ModuleDecl`, `ImportDecl`, `Attribute`, and `Pattern` hierarchies.
- **Intermediate Representation & Backend Contracts**:
  - Formalized `HIRProgram` and `HIRLowering` contracts in `compiler/hir/`.
  - Formalized `MIRModule`, `BasicBlock`, `MIROperation`, and `MIRResourceOp` contracts in `compiler/mir/`.
  - Formalized `BackendEmitter`, `BackendOptions`, and `BackendResult` contracts in `compiler/backend/` consuming MIR rather than raw source.
- **Runtime Boundary Formalization (`runtime/`)**:
  - Defined explicit interface boundaries for `RuntimeContext`, `MemoryService`, `ResourceManager`, `PanicService`, `TaskService`, and `HostAdapter`.
- **Test Architecture Reorganization (`tests/`)**:
  - Structured test suite into `unit/`, `integration/`, `compiler/`, `diagnostics/`, `runtime/`, and `conformance/`.
  - Established `tests/fixtures/` with `valid/`, `invalid/`, `diagnostics/`, and `programs/` fixture suites.
  - Added dedicated unit tests for source management and compiler driver, expanding suite to 43 passing tests.
- **Architecture Documentation**:
  - Added dedicated specifications in `docs/architecture/` (`repository.md`, `compiler.md`, `source-management.md`, `diagnostics.md`, `testing.md`, `runtime-boundary.md`, `backend-boundary.md`).

---

## [0.0.1-s] - 2026-09-30

### Added
- **Repository Architecture**: Established official open-source foundation with modular directories (`compiler/`, `runtime/`, `std/`, `tools/`, `tests/`, `examples/`, `docs/`).
- **Governance & Contribution**: Added `CONTRIBUTING.md`, `GOVERNANCE.md`, `CODE_OF_CONDUCT.md`, and `SECURITY.md`.
- **Git Branch Strategy**: Formalized 3 permanent branches (`main`, `develop`, `dev-infra`) and temporary branch naming rules.
- **RFC Process**: Established RFC directory structure, guidelines, and proposal template (`docs/rfcs/template.md`).
- **Documentation Foundation**: Added comprehensive documentation for language overview, architecture, compiler pipeline, runtime model, standard library layout, and development setup.
- **Project Manifest**: Defined `Seira.toml` manifest specification and implemented parser/validator foundation.
- **CLI Foundation (`seira`)**:
  - Implemented `seira --version` / `seira version` (identifying `Seira 0.0.1-s`).
  - Implemented `seira --help` with categorized commands (implemented vs reserved).
  - Implemented `seira info` showing runtime environment, toolchain details, and project status.
  - Implemented `seira check <file.sra>` for validating source syntax via Seed lexer/parser.
  - Implemented `seira init` and `seira new` for bootstrapping new Seira projects.
  - Reserved command skeletons (`build`, `run`, `test`, `fmt`, `doc`, `clean`, `cache`, `add`, `remove`, `update`, `fetch`) with clear diagnostic notices.
- **Compiler Skeleton**:
  - **Lexer**: Tokenization of Seira keywords (`fn`, `mut`, `with`, `and`, `or`, `not`, etc.), symbols (`=`, `:`, `->`, `=>`, `.`, `|>`, `?`, `?.`, `??`, `!`, `@`, `...`), identifiers, integer/floating-point literals, string literals, comments.
  - **Parser**: Recursive descent parser supporting function declarations, parameter lists, return types, blocks, statements, expressions, pipeline chains (`|>`), call expressions, and member access.
  - **AST**: Strongly-typed Abstract Syntax Tree node definitions.
  - **Diagnostics**: Source-span tracking with formatted errors, line/column coordinates, and error codes.
  - **Module Skeletons**: Architectural contracts and documented interfaces for `resolver`, `typecheck`, `hir`, `mir`, and `backend`.
- **Runtime Skeleton**:
  - Value model architecture and tag representation.
  - Memory scope model for deterministic resource cleanup (`with`).
  - Effect runtime interfaces and async scheduler foundation.
- **Testing Foundation**:
  - Automated test suite covering lexer, parser, diagnostics, manifest, and CLI.
  - Conformance test harness foundation for future multi-backend verification.
- **CI/CD Foundation**: GitHub Actions workflow testing build, type-checking, test suite, and repository invariants.
- **Language Example**: Added `examples/hello_world.sra` illustrating locked Seira syntax.