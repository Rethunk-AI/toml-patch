import { parse, patch, parseDocument, stringify } from '../index';
import ParseError from '../parse-error';

const DEPTH = 20_000;
const docs = {
  array: `a = ${'['.repeat(DEPTH)}${']'.repeat(DEPTH)}`,
  inlineTable: `a = ${'{b='.repeat(DEPTH)}1${'}'.repeat(DEPTH)}`,
};

describe('deep nesting', () => {
  it('stringify walks deeply nested objects without overflowing the stack', () => {
    let value: object = { b: 1 };
    for (let i = 1; i < 1000; i++) value = { b: value };

    expect(stringify(value)).toContain('{ b = 1 }');
  });
});

// Above the 1000 levels the benchmark fixtures use, so that a lost margin fails
// here before it fails there.
describe('nesting within the stack margin', () => {
  const nested = (leaf: number) => `a = ${'{ k = '.repeat(1100)}${leaf}${' }'.repeat(1100)}\n`;

  it('patch keeps an unchanged document and edits the innermost value', () => {
    const toml = nested(1);

    expect(patch(toml, parse(toml))).toBe(toml);
    expect(patch(toml, parse(nested(2)))).toBe(nested(2));
  });
});

describe('too-deep nesting', () => {
  for (const [name, toml] of Object.entries(docs)) {
    for (const [fn, call] of Object.entries({
      parse: () => parse(toml),
      parseDocument: () => parseDocument(toml),
      patch: () => patch(toml, {}),
    })) {
      it(`${fn} reports deep ${name} as ParseError`, () => {
        let error: unknown;
        try { call(); } catch (e) { error = e; }
        expect(error).toBeInstanceOf(ParseError);
        expect((error as ParseError).message).toContain('nesting too deep');
        expect((error as ParseError).cause).toBeInstanceOf(RangeError);
      });
    }
  }
});
