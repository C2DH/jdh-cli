import { describe, expect, test } from 'bun:test';
import { templateExportOptions } from '../src/commands/build.js';

describe('preprint watermark options (JDH-077)', () => {
  test('a normal build turns the watermark off, so an earlier --preprint is cleared', () => {
    expect([...templateExportOptions('none', false)]).toEqual([
      ['figure_placement', 'none'],
      ['preprint', false],
      ['csl', null],
      ['code_appendix', null],
      ['hyphenate', null],
      ['lang', null],
    ]);
  });

  test('--preprint turns it on with the template default wording', () => {
    const options = templateExportOptions('none', true);
    expect(options.get('preprint')).toBe(true);
    expect(options.has('preprint_text')).toBe(false);
  });

  test('--preprint-text sets the wording', () => {
    expect(templateExportOptions('auto', true, 'ACCEPTED MANUSCRIPT').get('preprint_text')).toBe(
      'ACCEPTED MANUSCRIPT',
    );
  });

  test('--preprint-text without --preprint is an error', () => {
    expect(() => templateExportOptions('none', false, 'ACCEPTED MANUSCRIPT')).toThrow(
      '--preprint-text only applies with --preprint.',
    );
  });

  test('an unknown figure placement is still rejected', () => {
    expect(() => templateExportOptions('sideways', false)).toThrow('--figure-placement');
  });
});

describe('citation style (JDH-078)', () => {
  test('no --csl removes the option, so the build falls back to the built-in APA', () => {
    expect(templateExportOptions('none', false).get('csl')).toBeNull();
  });

  test('--csl passes the file through to the template', () => {
    expect(templateExportOptions('none', false, undefined, '/styles/apa.csl').get('csl')).toBe(
      '/styles/apa.csl',
    );
  });
});

describe('code appendix', () => {
  test('--code-appendix passes code_appendix: true to the template', () => {
    expect(
      templateExportOptions('none', false, undefined, undefined, true).get('code_appendix'),
    ).toBe(true);
  });

  test('without it the option is removed, so an earlier build is undone', () => {
    expect(templateExportOptions('none', false).get('code_appendix')).toBeNull();
  });
});

describe('hyphenation and language (JDH-112)', () => {
  test('sends nothing when hyphenation is on, so a default build is unchanged', () => {
    expect(templateExportOptions('none', false).get('hyphenate')).toBeNull();
  });

  test('sends hyphenate: false for --no-hyphenate', () => {
    expect(
      templateExportOptions('none', false, undefined, undefined, false, false).get('hyphenate'),
    ).toBe(false);
  });

  test('sends nothing for the default language, so a default build is unchanged', () => {
    expect(templateExportOptions('none', false).get('lang')).toBeNull();
  });

  test('sends the language when it is not the default', () => {
    expect(
      templateExportOptions('none', false, undefined, undefined, false, true, 'fr').get('lang'),
    ).toBe('fr');
  });

  test('rejects a language the template has not been checked against', () => {
    expect(() =>
      templateExportOptions('none', false, undefined, undefined, false, true, 'eo'),
    ).toThrow('--lang must be one of en, fr, de');
  });
});
