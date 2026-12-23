import { describe, expect, test } from 'vitest';
import parseTOML from '../parse-toml';
import { tokenize } from '../tokenizer';

describe('tokenizer errors', () => {
  test.each([
    ["a = 1\r", /CR/],
    ['a = """\r"""', /CR/],
    ["a = '''\r'''", /CR/],
    ['a = """\u0000"""', /Null \(0x00\) not allowed in multiline basic strings/],
    ['a = """\u007F"""', /DEL \(0x7F\) not allowed in multiline basic strings/],
    [
      'a = """\u000B"""',
      /Control char 0x0B not allowed in multiline basic strings/,
    ],
    [
      "a = '''\u0000'''",
      /Null \(0x00\) not allowed in multiline literal strings/,
    ],
    ["a = '''\u007F'''", /DEL \(0x7F\) not allowed in multiline literal strings/],
    [
      "a = '''\u000B'''",
      /Control char 0x0B not allowed in multiline literal strings/,
    ],
    ['a = """x""""""', /Invalid multiline string: 6 consecutive " characters/],
    ["a = '''x''''''", /Invalid multiline string: 6 consecutive ' characters/],
    ['a = """\\', /Unterminated multiline|escape sequences/],
    ['a = "foo', /Expected close of string with "/],
    ["a = 'foo", /Expected close of string with '/],
    ['a = "\n"', /Newline \(0x0A\) not allowed in basic strings/],
    ['a = "\r"', /Carriage return|CR/],
    ['a = "\u0000"', /Null \(0x00\) not allowed in basic strings/],
    ['a = "\u007F"', /DEL \(0x7F\) not allowed in basic strings/],
    ['a = "\u000B"', /Control char 0x0B not allowed in basic strings/],
    ["a = '\n'", /Newline \(0x0A\) not allowed in literal strings/],
    ["a = '\u0000'", /Null \(0x00\) not allowed in literal strings/],
    ["a = '\u007F'", /DEL \(0x7F\) not allowed in literal strings/],
    ["a = '\u000B'", /Control char 0x0B not allowed in literal strings/],
    ["x = 1.5\u0000", /Control char 0x00 not allowed in unquoted value/],
  ])("rejects %j", (src, re) => {
    expect(() => [...tokenize(src)]).toThrow(re);
  });
});

describe('parser errors', () => {
  test("should show correct error for multiline string as table key", () => {
    expect(() => {
      Array.from(parseTOML('["""key"""]'));
    }).toThrow(/Multiline strings cannot be keys/);
  });

  test("should show correct error for array of tables with whitespace between brackets", () => {
    expect(() => {
      Array.from(parseTOML("[ [table]]"));
    }).toThrow(/"\[\[" brackets must be adjacent/);
  });

  test("should show correct error for leading zeros in float integer part", () => {
    expect(() => {
      Array.from(parseTOML("a = 01.5"));
    }).toThrow(/Leading zeros are not allowed in the integer part of a float/);
  });

  test("should show correct error for incomplete hexadecimal", () => {
    expect(() => {
      Array.from(parseTOML("a = 0x"));
    }).toThrow(/Incomplete hexadecimal number/);
  });

  test("should show correct error for incomplete octal", () => {
    expect(() => {
      Array.from(parseTOML("a = 0o"));
    }).toThrow(/Incomplete octal number/);
  });

  test("should show correct error for incomplete binary", () => {
    expect(() => {
      Array.from(parseTOML("a = 0b"));
    }).toThrow(/Incomplete binary number/);
  });

  test.each([
    ["a = 1_e2", /Underscore before exponent is not allowed/],
    ["a = 1e_2", /Underscore at start of exponent is not allowed/],
    ["a = 1e", /Invalid float "1e": incomplete exponent/],
    ["a = 1e+", /Invalid float "1e\+": incomplete exponent/],
    ["a = 0x_1", /Underscore must be between digits/],
    ["a = 0o_1", /Underscore must be between digits/],
    ["a = 0b_1", /Underscore must be between digits/],
    ["a = _1", /Underscore must be between digits/],
    ["a$ = 1", /bare key/],
    ["[[]]", /Array of Tables header \[\[\]\] requires a table name/],
    ["[[]", /Array of Tables header \[\[\]\] requires a table name/],
    ["[a\nb]", /header|line/],
    ["[[a\nb]]", /header|line/],
    ["[a] extra = 1", /Extra content after table header/],
    ["[[a]] extra = 1", /Extra content after Array of Tables header/],
    ["[a", /Expected table closing "]", found end of file/],
    ["[[a", /Expected "]]" closing, found end of file/],
    ["[[a]", /Expected "]]" closing, found end of file/],
    ["a = 12:30:01.", /Expected fractional value for DateTime/],
    ["a = 1979-05-27T07:32:00.Z", /fractional seconds needs digit after dot/],
    ["a = 1979-05-27T07:32:00+", /offset needs HH:MM/],
    [
      "a = 1979-05-27T07:32:00+0700",
      /Offset "\+0700": missing colon separator/,
    ],
    ["a = 1979-05-27T07:32:00+7:00", /Offset "\+7:00": hour must be 2 digits/],
    ["a = 1979-05-27T07:32:00+07:", /Offset "\+07:": minute required/],
    [
      "a = 1979-05-27T07:32:00+07:0",
      /Offset "\+07:0": minute must be 2 digits/,
    ],
    ["a = 1979-05-27T07:32:00+24:00", /Offset "\+24:00": hour must be 00-23/],
    ["a = 1979-05-27T07:32:00-07:60", /Offset "-07:60": minute must be 00-59/],
  ])("rejects %j", (src, re) => {
    expect(() => {
      Array.from(parseTOML(src));
    }).toThrow(re);
  });
});
