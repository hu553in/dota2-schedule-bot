const GRAPHEME_SEGMENTER = new Intl.Segmenter('en', {
  granularity: 'grapheme',
});

export function graphemeBoundaryAtOrBefore(value: string, maximumCodeUnits: number): number {
  let boundary = 0;
  for (const { index, segment } of GRAPHEME_SEGMENTER.segment(value)) {
    const end = index + segment.length;
    if (end > maximumCodeUnits) {
      break;
    }
    boundary = end;
  }
  return boundary;
}

export function isSingleGrapheme(value: string): boolean {
  const iterator = GRAPHEME_SEGMENTER.segment(value)[Symbol.iterator]();
  const first = iterator.next();
  return first.done !== true && iterator.next().done === true;
}

export function codePointLength(value: string): number {
  return Array.from(value).length;
}

function sliceGraphemesByCodePoints(value: string, maxCodePoints: number): string {
  let boundary = 0;
  let count = 0;
  for (const { index, segment } of GRAPHEME_SEGMENTER.segment(value)) {
    const segmentCodePoints = codePointLength(segment);
    if (count + segmentCodePoints > maxCodePoints) {
      break;
    }
    count += segmentCodePoints;
    boundary = index + segment.length;
  }
  return value.slice(0, boundary);
}

export function normalizeWhitespace(value: string): string {
  return value.replaceAll(/\s+/gu, ' ').trim();
}

export function cleanText(value: string, limit: number): string {
  if (limit <= 0) {
    return '';
  }
  const normalized = normalizeWhitespace(value);
  if (codePointLength(normalized) <= limit) {
    return normalized;
  }
  const sliced = sliceGraphemesByCodePoints(normalized, limit).trimEnd();
  return sliced.length > 0 ? sliced : Array.from(normalized).slice(0, limit).join('');
}

export function truncateText(value: string, limit: number): string {
  if (limit <= 0) {
    return '';
  }
  if (codePointLength(value) <= limit) {
    return value;
  }
  if (limit === 1) {
    return '…';
  }
  return `${sliceGraphemesByCodePoints(value, limit - 1)}…`;
}
