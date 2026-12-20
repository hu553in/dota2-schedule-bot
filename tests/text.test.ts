import { describe, expect, it } from 'vitest';

import { cleanText, codePointLength, truncateText } from '../src/text.ts';

describe('text utilities', () => {
  it('counts Unicode code points in codePointLength', () => {
    expect(codePointLength('')).toBe(0);
    expect(codePointLength('Team Spirit')).toBe(11);
    expect(codePointLength('e\u0301')).toBe(2);
    expect(codePointLength('👨‍👩‍👧‍👦')).toBe(7);
  });

  it('caps cleanText at grapheme boundaries within the code point limit', () => {
    expect(cleanText('Team Spirit', 0)).toBe('');
    expect(cleanText('Team Spirit', -1)).toBe('');

    const familyClusters = '👨‍👩‍👧‍👦'.repeat(20);
    expect(codePointLength(familyClusters)).toBe(140);

    const cleanedFamily = cleanText(`  ${familyClusters}  `, 120);
    expect(cleanedFamily).toBe('👨‍👩‍👧‍👦'.repeat(17));
    expect(codePointLength(cleanedFamily)).toBe(119);

    const combining = 'e\u0301'.repeat(6);
    expect(codePointLength(combining)).toBe(12);

    expect(cleanText(combining, 10)).toBe('e\u0301'.repeat(5));
    expect(cleanText(combining, 9)).toBe('e\u0301'.repeat(4));

    const singleOversizedGrapheme = cleanText('👨‍👩‍👧‍👦', 3);
    expect(codePointLength(singleOversizedGrapheme)).toBe(3);

    expect(cleanText('Team 👨‍👩‍👧‍👦', 10)).toBe('Team');
  });

  it('caps truncateText at grapheme boundaries with an ellipsis', () => {
    expect(truncateText('Team Spirit', 0)).toBe('');
    expect(truncateText('Team Spirit', -1)).toBe('');
    expect(truncateText('Team Spirit', 1)).toBe('…');
    expect(truncateText('a', 1)).toBe('a');

    const familyClusters = '👨‍👩‍👧‍👦'.repeat(2);
    expect(codePointLength(familyClusters)).toBe(14);

    const truncatedFamily = truncateText(familyClusters, 10);
    expect(truncatedFamily).toBe('👨‍👩‍👧‍👦…');
    expect(codePointLength(truncatedFamily)).toBe(8);

    expect(truncateText('👨‍👩‍👧‍👦', 5)).toBe('…');

    const combining = 'e\u0301'.repeat(5);
    expect(codePointLength(combining)).toBe(10);

    const truncatedCombining = truncateText(combining, 8);
    expect(truncatedCombining).toBe(`${'e\u0301'.repeat(3)}…`);
    expect(codePointLength(truncatedCombining)).toBe(7);
  });
});
