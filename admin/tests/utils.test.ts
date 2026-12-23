import { describe, expect, it } from 'vitest';
import { countries as countryList } from 'countries-list';

import { countries } from '../src/utils/countries';
import { getTranslation } from '../src/utils/getTranslation';
import { prefixPluginTranslations } from '../src/utils/prefixPluginTranslations';

describe('countries', () => {
  it('contains every country from countries-list exactly once', () => {
    const codes = countries.map((c) => c.code);

    expect(codes).toHaveLength(Object.keys(countryList).length);
    expect(new Set(codes).size).toBe(codes.length);
    expect([...codes].sort()).toEqual(Object.keys(countryList).sort());
  });

  it('uses ISO 3166-1 alpha-2 codes', () => {
    for (const { code } of countries) {
      expect(code).toMatch(/^[A-Z]{2}$/);
    }
  });

  it('is sorted by country name', () => {
    const names = countries.map((c) => c.name);
    const sorted = [...names].sort((a, b) => a.localeCompare(b));

    expect(names).toEqual(sorted);
  });

  it('keeps the country details next to the code', () => {
    const sriLanka = countries.find((c) => c.code === 'LK');

    expect(sriLanka).toMatchObject({ code: 'LK', name: 'Sri Lanka', ...countryList.LK });
    expect(countries.find((c) => c.code === 'US')?.name).toBe('United States');
  });

  it('gives every country a non-empty name', () => {
    for (const { name } of countries) {
      expect(name.trim()).not.toBe('');
    }
  });
});

describe('getTranslation', () => {
  it('prefixes the id with the plugin id', () => {
    expect(getTranslation('form.label')).toBe('strapi-country-select.form.label');
  });
});

describe('prefixPluginTranslations', () => {
  it('prefixes every key and keeps the values', () => {
    expect(
      prefixPluginTranslations({ 'form.label': 'Country Select', other: 'Other' }, 'my-plugin')
    ).toEqual({
      'my-plugin.form.label': 'Country Select',
      'my-plugin.other': 'Other',
    });
  });

  it('returns an empty object for empty translations', () => {
    expect(prefixPluginTranslations({}, 'my-plugin')).toEqual({});
  });

  it('does not change the input object', () => {
    const trad = { a: 'A' };
    prefixPluginTranslations(trad, 'my-plugin');
    expect(trad).toEqual({ a: 'A' });
  });

  it('throws when the plugin id is empty', () => {
    expect(() => prefixPluginTranslations({ a: 'A' }, '')).toThrow(TypeError);
  });
});
