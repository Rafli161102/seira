/**
 * Shared scalar normalization for AST-vs-MIR differential conformance tests.
 *
 * Keep language-level type identity in the normalized value. In particular,
 * Int and UInt both use bigint internally but are not interchangeable Seira types.
 * Unsupported aggregate values fail explicitly until the MIR interpreter supports them.
 */
import type { MIRRuntimeValue } from '../../compiler/mir/interpreter.ts';
import type { RuntimeValue } from '../../runtime/execution/values.ts';

export type NormalizedScalar =
  | { readonly kind: 'Unit' }
  | { readonly kind: 'Int'; readonly value: string }
  | { readonly kind: 'UInt'; readonly value: string }
  | { readonly kind: 'Float'; readonly value: number }
  | { readonly kind: 'Bool'; readonly value: boolean }
  | { readonly kind: 'Char'; readonly value: string }
  | { readonly kind: 'String'; readonly value: string };

/** Convert an AST runtime scalar into a type-preserving comparison value. */
export function normalizeASTScalar(value: RuntimeValue): NormalizedScalar {
  switch (value.tag) {
    case 'Unit':
      return { kind: 'Unit' };
    case 'Int':
      return { kind: 'Int', value: value.value.toString() };
    case 'UInt':
      return { kind: 'UInt', value: value.value.toString() };
    case 'Float':
      return { kind: 'Float', value: value.value };
    case 'Bool':
      return { kind: 'Bool', value: value.value };
    case 'Char':
      return { kind: 'Char', value: value.value };
    case 'String':
      return { kind: 'String', value: value.value };
    default:
      throw new Error('AST differential normalization does not support ' + value.tag + ' values yet.');
  }
}

/**
 * Convert an MIR interpreter scalar using the statically declared return type.
 * MIR currently stores Int/UInt as bigint and Char/String as string, so the
 * HIR return type is required to retain their Seira semantic identity.
 */
export function normalizeMIRScalar(value: MIRRuntimeValue, returnTypeName: string): NormalizedScalar {
  switch (returnTypeName) {
    case 'Unit':
      if (value !== null) throw new Error('MIR Unit result must be null.');
      return { kind: 'Unit' };
    case 'Int':
      if (typeof value !== 'bigint') throw new Error('MIR Int result must be bigint.');
      return { kind: 'Int', value: value.toString() };
    case 'UInt':
      if (typeof value !== 'bigint' || value < 0n) throw new Error('MIR UInt result must be a non-negative bigint.');
      return { kind: 'UInt', value: value.toString() };
    case 'Float':
      if (typeof value !== 'number') throw new Error('MIR Float result must be number.');
      return { kind: 'Float', value };
    case 'Bool':
      if (typeof value !== 'boolean') throw new Error('MIR Bool result must be boolean.');
      return { kind: 'Bool', value };
    case 'Char':
      if (typeof value !== 'string') throw new Error('MIR Char result must be string.');
      return { kind: 'Char', value };
    case 'String':
      if (typeof value !== 'string') throw new Error('MIR String result must be string.');
      return { kind: 'String', value };
    default:
      throw new Error('MIR differential normalization does not support return type ' + returnTypeName + ' yet.');
  }
}
