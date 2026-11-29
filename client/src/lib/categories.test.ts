import { describe, it, expect } from 'vitest';
import i18n from '../i18n';
import { categoryLabel, CATEGORY_KEYS } from './categories';

describe('categoryLabel', () => {
  it('returns the English label for a known category', () => {
    expect(categoryLabel(i18n.t, 'pothole')).toBe('Pothole');
  });

  it('returns the Finnish label after switching the language', async () => {
    await i18n.changeLanguage('fi');
    expect(categoryLabel(i18n.t, 'pothole')).toBe('Kuoppa');
  });

  it('returns the raw text for an unknown category', () => {
    expect(categoryLabel(i18n.t, 'something-new')).toBe('something-new');
  });

  it('has a label for every category the server accepts', () => {
    expect(Object.keys(CATEGORY_KEYS).sort()).toEqual([
      'graffiti',
      'other',
      'pothole',
      'streetlight',
      'waste',
    ]);
  });
});