import { describe, expect, test } from 'vitest';
import { stringify } from '../';
import { TomlDate } from '../smol-toml-date';

describe("vendored TomlDate", () => {
  test.each([
    ["1984-02-14", true, false, false, true, "1984-02-14"],
    ["09:15:30", false, true, false, true, "09:15:30.000"],
    [
      "1984-02-14T09:15:30",
      false,
      false,
      true,
      true,
      "1984-02-14T09:15:30.000",
    ],
    [
      "1984-02-14 09:15:30",
      false,
      false,
      true,
      true,
      "1984-02-14T09:15:30.000",
    ],
    [
      "1984-02-14T09:15:30Z",
      false,
      false,
      true,
      false,
      "1984-02-14T09:15:30.000Z",
    ],
    [
      "1984-02-14T09:15:30-07:00",
      false,
      false,
      true,
      false,
      "1984-02-14T09:15:30.000-07:00",
    ],
    [
      "1984-02-14T09:15:30+07:00",
      false,
      false,
      true,
      false,
      "1984-02-14T09:15:30.000+07:00",
    ],
  ] as const)(
    "classifies %s",
    (raw, isDate, isTime, isDateTime, isLocal, iso) => {
      const date = new TomlDate(raw);
      expect(date.isValid()).toBe(true);
      expect(date.isDate()).toBe(isDate);
      expect(date.isTime()).toBe(isTime);
      expect(date.isDateTime()).toBe(isDateTime);
      expect(date.isLocal()).toBe(isLocal);
      expect(date.toISOString()).toBe(iso);
    },
  );

  test.each(["24:00:00", "not-a-date", "1984-02-14T24:15:30"])(
    "rejects %s",
    (raw) => {
      expect(new TomlDate(raw).isValid()).toBe(false);
    },
  );

  test("stringify emits each wrap helper as the matching TOML kind", () => {
    const instant = new Date("1984-02-14T09:15:30.000Z");
    expect(stringify({ k: TomlDate.wrapAsOffsetDateTime(instant) })).toBe(
      "k = 1984-02-14T09:15:30Z\n",
    );
    expect(
      stringify({ k: TomlDate.wrapAsOffsetDateTime(instant, "+07:00") }),
    ).toBe("k = 1984-02-14T16:15:30+07:00\n");
    expect(
      stringify({ k: TomlDate.wrapAsOffsetDateTime(instant, "-07:00") }),
    ).toBe("k = 1984-02-14T02:15:30-07:00\n");
    expect(stringify({ k: TomlDate.wrapAsLocalDateTime(instant) })).toBe(
      "k = 1984-02-14T09:15:30\n",
    );
    expect(stringify({ k: TomlDate.wrapAsLocalDate(instant) })).toBe(
      "k = 1984-02-14\n",
    );
    expect(stringify({ k: TomlDate.wrapAsLocalTime(instant) })).toBe(
      "k = 09:15:30\n",
    );
  });
});
