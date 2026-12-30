import assert from 'node:assert/strict';
import test from 'node:test';
import { CompilerDriver, CompilerStage } from '../../../compiler/index.ts';
import { MIRInterpreter } from '../../../compiler/mir/interpreter.ts';
import type { MIRModule } from '../../../compiler/mir/index.ts';
import { HIR_INT_TYPE } from '../../../compiler/hir/types.ts';
import { ExecutionEngine } from '../../../runtime/index.ts';
import { normalizeASTScalar, normalizeMIRScalar } from '../../conformance/differential-values.ts';

function compileToMIR(source: string, file: string): MIRModule {
  const result = new CompilerDriver().compile(source, file, {
    stopAfter: CompilerStage.Optimize,
    config: { optLevel: 0 },
  });
  assert.equal(result.success, true, result.diagnostics.format());
  assert.ok(result.mir);
  return result.mir;
}

function assertDifferential(source: string, file: string): void {
  const compilation = new CompilerDriver().compile(source, file, {
    stopAfter: CompilerStage.Optimize,
    config: { optLevel: 0 },
  });
  assert.equal(compilation.success, true, compilation.diagnostics.format());
  assert.ok(compilation.mir);

  const entry = compilation.mir.functions.find((fn) => fn.name === 'main');
  assert.ok(entry, 'compiled MIR must contain the main entry function');

  const ast = new ExecutionEngine().executeSource(source, file, { enableOutput: false });
  assert.equal(ast.success, true, ast.diagnostics.format());
  assert.ok(ast.value, 'AST execution must produce a runtime value');

  const mir = new MIRInterpreter(compilation.mir).execute();
  assert.equal(mir.success, true, mir.error?.message);
  assert.ok(Object.hasOwn(mir, 'value'), 'MIR execution must return a value, including Unit');

  assert.deepEqual(
    normalizeMIRScalar(mir.value!, entry.returnType.name),
    normalizeASTScalar(ast.value!),
    'AST and MIR must produce the same type-preserving scalar result',
  );
}

function generateIntegerPrograms(seed: number, count: number): ReadonlyArray<string> {
  let state = seed >>> 0;
  const next = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
  return Array.from({ length: count }, () => {
    const left = next() % 101;
    const factor = (next() % 19) + 1;
    const right = next() % 201;
    return `fn main() -> Int { return ${left} * ${factor} - ${right}; }`;
  });
}

test('MIR interpreter executes scalar arithmetic and direct calls', () => {
  assertDifferential(`
    fn add(a: Int, b: Int) -> Int { return a + b; }
    fn main() -> Int { let left = 10; let right = 20; return add(left, right); }
  `, 'mir-call.sr');
});

test('MIR interpreter preserves Seira scalar type identity during AST/MIR comparison', () => {
  const cases = [
    { name: 'Int', source: 'fn main() -> Int { return 12 + 3 * 4; }' },
    { name: 'Float', source: 'fn main() -> Float { return 1.5 * 2.0 + 0.25; }' },
    { name: 'Bool', source: 'fn main() -> Bool { return 5 >= 5; }' },
    { name: 'String', source: 'fn main() -> String { return "Seira" + " language"; }' },
    { name: 'Char', source: "fn main() -> Char { return 'S'; }" },
    { name: 'Unit', source: 'fn main() { return; }' },
  ] as const;

  for (const entry of cases) {
    assertDifferential(entry.source, 'mir-scalar-' + entry.name.toLowerCase() + '.sr');
  }
});

test('MIR scalar normalizers keep Int and UInt distinct despite their shared BigInt representation', () => {
  const astInt = normalizeASTScalar({ tag: 'Int', value: 7n });
  const astUInt = normalizeASTScalar({ tag: 'UInt', value: 7n });
  const mirInt = normalizeMIRScalar(7n, 'Int');
  const mirUInt = normalizeMIRScalar(7n, 'UInt');

  assert.deepEqual(astInt, { kind: 'Int', value: '7' });
  assert.deepEqual(astUInt, { kind: 'UInt', value: '7' });
  assert.deepEqual(mirInt, { kind: 'Int', value: '7' });
  assert.deepEqual(mirUInt, { kind: 'UInt', value: '7' });
  assert.notDeepEqual(astInt, astUInt);
  assert.notDeepEqual(mirInt, mirUInt);
  assert.throws(() => normalizeMIRScalar(-1n, 'UInt'), /non-negative bigint/);
});

test('MIR interpreter executes loop-carried SSA block parameters', () => {
  assertDifferential(`
    fn main() -> Int {
      let mut count = 0;
      while count < 4 { count += 1; }
      return count;
    }
  `, 'mir-loop.sr');
});

test('MIR interpreter executes compound assignment through loop-carried SSA values', () => {
  assertDifferential(`
    fn main() -> Int {
      let mut count = 0;
      while count < 5 { count += 2; }
      return count;
    }
  `, 'mir-compound-loop.sr');
});

test('MIR interpreter executes conditional branches with strict Bool semantics', () => {
  assertDifferential(`
    fn main() -> Int {
      let value = 2;
      if value == 2 { return 7; } else { return 9; }
    }
  `, 'mir-branch.sr');
});

test('MIR interpreter differential corpus is deterministic for a fixed seed', () => {
  const first = generateIntegerPrograms(0x5e1a2026, 24);
  const second = generateIntegerPrograms(0x5e1a2026, 24);
  assert.deepEqual(first, second);

  for (let index = 0; index < first.length; index++) {
    assertDifferential(first[index], 'mir-generated-' + index.toString().padStart(2, '0') + '.sr');
  }
});

test('MIR interpreter fails closed for unsupported opcodes', () => {
  const module: MIRModule = {
    name: 'unsupported-operation',
    functions: [{
      name: 'main', functionId: 'fn:main', parameters: [], returnType: HIR_INT_TYPE, entry: 0,
      blocks: [{
        id: 0, name: 'entry', parameters: [],
        operations: [{
          op: 'construct', opcode: 'construct', dest: 1, operands: [], type: HIR_INT_TYPE,
          attributes: { constructKind: 'List', elementCount: 0 },
        }],
        resourceOps: [], terminator: { kind: 'Return', value: 1 },
      }],
    }],
  };
  const interpreter = new MIRInterpreter(module);
  const first = interpreter.execute();
  const second = interpreter.execute();
  assert.equal(first.success, false);
  assert.equal(first.error?.code, 'E9101');
  assert.match(first.error?.message ?? '', /construct/);
  assert.deepEqual(second.error, first.error, 'unsupported-op diagnostics must remain deterministic');
});

test('MIR interpreter enforces the execution step budget', () => {
  const source = `
    fn main() -> Int {
      let mut count = 0;
      while count < 3 { count = count + 1; }
      return count;
    }
  `;
  const limited = new MIRInterpreter(compileToMIR(source, 'mir-step-limit.sr'), { maxSteps: 3 }).execute();
  assert.equal(limited.success, false);
  assert.equal(limited.error?.code, 'E9103');
});

test('MIR interpreter enforces the call-depth budget for recursion', () => {
  const source = `
    fn descend(value: Int) -> Int {
      if value == 0 { return 0; }
      return descend(value - 1);
    }
    fn main() -> Int { return descend(20); }
  `;
  const compiled = compileToMIR(source, 'mir-call-depth.sr');
  const limited = new MIRInterpreter(compiled, { maxCallDepth: 4 }).execute();
  assert.equal(limited.success, false);
  assert.equal(limited.error?.code, 'E9104');
});

test('MIR interpreter reports a missing entry function explicitly', () => {
  const module = compileToMIR('fn main() -> Int { return 1; }', 'mir-missing-entry.sr');
  const result = new MIRInterpreter(module).execute('not_found');
  assert.equal(result.success, false);
  assert.equal(result.error?.code, 'E9100');
});

test('MIR interpreter rejects invalid MIR before executing it', () => {
  const module: MIRModule = {
    name: 'invalid-mir',
    functions: [{
      name: 'main', functionId: 'fn:main', parameters: [], returnType: HIR_INT_TYPE, entry: 99,
      blocks: [],
    }],
  };
  const result = new MIRInterpreter(module).execute();
  assert.equal(result.success, false);
  assert.equal(result.error?.code, 'E9003');
});
