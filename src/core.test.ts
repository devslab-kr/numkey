import { describe, expect, it } from 'vitest'
import {
  caretIndex,
  clamp,
  countSignificant,
  finalize,
  format,
  localeSeparators,
  parse
} from './core'

describe('parse — display/paste mess → canonical', () => {
  it('strips separators and garbage', () => {
    expect(parse('1,234,567')).toBe('1234567')
    expect(parse('₩ 1,234원')).toBe('1234')
    expect(parse('abc')).toBe('')
    expect(parse('')).toBe('')
  })

  it('collapses leading zeros but keeps a lone zero', () => {
    expect(parse('007')).toBe('7')
    expect(parse('00')).toBe('0')
    expect(parse('0')).toBe('0')
    expect(parse('0075')).toBe('75')
  })

  it('normalizes full-width digits (Korean/Japanese IME)', () => {
    expect(parse('１２３４')).toBe('1234')
    expect(parse('１,２３４')).toBe('1234')
  })

  it('rejects the decimal mark unless decimals > 0', () => {
    expect(parse('1.5')).toBe('15')
    expect(parse('1.5', { decimals: 1 })).toBe('1.5')
  })

  it('keeps only the first decimal mark and cuts the fraction', () => {
    expect(parse('1.2.3', { decimals: 2 })).toBe('1.23')
    expect(parse('1.23456', { decimals: 2 })).toBe('1.23')
  })

  it('completes bare decimals: ".5" → "0.5", "00.5" → "0.5"', () => {
    expect(parse('.5', { decimals: 2 })).toBe('0.5')
    expect(parse('00.5', { decimals: 2 })).toBe('0.5')
  })

  it('preserves transient typing states', () => {
    expect(parse('1234.', { decimals: 2 })).toBe('1234.')
    expect(parse('-', { negative: true })).toBe('-')
  })

  it('rejects the minus unless negative, and only leading', () => {
    expect(parse('-123')).toBe('123')
    expect(parse('-123', { negative: true })).toBe('-123')
    expect(parse('1-23', { negative: true })).toBe('123')
    expect(parse('USD -5', { negative: true })).toBe('-5')
    expect(parse('−123', { negative: true })).toBe('-123') // U+2212
  })

  it('respects a custom decimal point (European style)', () => {
    expect(parse('1.234.567,89', { decimals: 2, decimalPoint: ',' })).toBe(
      '1234567.89'
    )
  })

  it('reads parentheses as an accounting negative (Excel / ERP exports)', () => {
    const o = { negative: true, decimals: 2 }
    expect(parse('(1,234)', o)).toBe('-1234')
    expect(parse('(1,234.56)', o)).toBe('-1234.56')
    expect(parse('₩(1,234)', o)).toBe('-1234') // currency outside the parens
    expect(parse('(1,234)원', o)).toBe('-1234')
    expect(parse('( 1,234 )', o)).toBe('-1234')
    expect(parse('（1,234）', o)).toBe('-1234') // full-width, Korean IME
  })

  it('does not negate twice when a minus sits inside the parens', () => {
    expect(parse('(-1,234)', { negative: true })).toBe('-1234')
  })

  it('ignores parentheses that do not enclose digits', () => {
    expect(parse('(주)한국 1234', { negative: true })).toBe('1234')
    expect(parse('(abc)', { negative: true })).toBe('')
    expect(parse('1234)', { negative: true })).toBe('1234') // unpaired
    expect(parse('(1234', { negative: true })).toBe('1234') // unpaired
  })

  it('ignores the accounting form on a positive-only field', () => {
    expect(parse('(1,234)')).toBe('1234')
  })
})

describe('format — canonical → display', () => {
  it('groups thousands', () => {
    expect(format('1234567')).toBe('1,234,567')
    expect(format('123')).toBe('123')
    expect(format('0')).toBe('0')
    expect(format('')).toBe('')
  })

  it('formats decimals and negatives', () => {
    expect(format('-1234567.89', { decimals: 2, negative: true })).toBe(
      '-1,234,567.89'
    )
    expect(format('-')).toBe('-')
    expect(format('1234.', { decimals: 2 })).toBe('1,234.')
  })

  it('supports custom group size and separators', () => {
    expect(format('12345678', { group: 4 })).toBe('1234,5678')
    expect(
      format('1234567.89', { decimals: 2, separator: '.', decimalPoint: ',' })
    ).toBe('1.234.567,89')
  })

  it('groups the Indian way with [primary, secondary] sizes', () => {
    const o = { group: [3, 2] as [number, number] }
    expect(format('100000', o)).toBe('1,00,000') // 1 lakh
    expect(format('10000000', o)).toBe('1,00,00,000') // 1 crore
    expect(format('123456789', o)).toBe('12,34,56,789')
    expect(format('1234', o)).toBe('1,234') // below the first cut
    expect(format('999', o)).toBe('999')
  })

  it('matches Intl en-IN across integer widths', () => {
    const nf = new Intl.NumberFormat('en-IN')
    for (let width = 1; width <= 15; width++) {
      const digits = '1234567890123456'.slice(0, width)
      expect(format(digits, { group: [3, 2] })).toBe(nf.format(BigInt(digits)))
    }
  })

  it('keeps negatives and decimals intact under Indian grouping', () => {
    expect(
      format('-12345678.9', { group: [3, 2], negative: true, decimals: 1 })
    ).toBe('-1,23,45,678.9')
  })

  it('treats a secondary size of 0 as uniform grouping', () => {
    expect(format('123456789', { group: [3, 0] })).toBe('123,456,789')
  })

  it('turns grouping off with group 0', () => {
    expect(format('1234567', { group: 0 })).toBe('1234567')
  })

  it('round-trips: format(parse(x)) is stable', () => {
    for (const v of ['1,234,567', '007', '0.50', '-9,999']) {
      const o = { decimals: 2, negative: true }
      const once = format(parse(v, o), o)
      expect(format(parse(once, o), o)).toBe(once)
    }
  })
})

describe('Arabic-script digits and decimal mark', () => {
  // the marks ar-EG and fa-IR derive, spelled out so ICU data cannot matter
  const arabic = { decimals: 2, separator: '\u066c', decimalPoint: '\u066b' }

  it('takes "." as the decimal mark where the display uses U+066B', () => {
    expect(parse('1.5', arabic)).toBe('1.5')
    expect(parse('1,234.5', arabic)).toBe('1234.5')
    expect(parse('1\u066c234\u066b5', arabic)).toBe('1234.5')
  })

  it('reads Arabic-Indic and Persian digits', () => {
    expect(parse('\u0661\u0662\u0663\u066b\u0665', arabic)).toBe('123.5')
    expect(parse('\u06f1\u06f2\u06f3\u066b\u06f5', arabic)).toBe('123.5')
    // pasted into a field with the default marks
    expect(parse('\u0661\u066c\u0662\u0663\u0664\u066b\u0665', { decimals: 2 })).toBe('1234.5')
  })

  it('works through the locale option', () => {
    const o = { decimals: 2, locale: 'ar-EG' }
    expect(parse('1.5', o)).toBe('1.5')
    expect(parse(format('1234567.5', o), o)).toBe('1234567.5')
  })

  it('does not widen the decimal mark for other locales', () => {
    expect(parse('1.234,5', { decimals: 2, locale: 'de-DE' })).toBe('1234.5')
  })
})

describe('separator and decimal mark never share a character', () => {
  it('the side left at its default yields', () => {
    const point = { decimals: 2, decimalPoint: ',' }
    expect(format('1234.5', point)).toBe('1.234,5')
    expect(parse(format('1234.5', point), point)).toBe('1234.5')
    expect(format('1234.5', { decimals: 2, separator: '.' })).toBe('1.234,5')
  })
})

describe('locale — opt-in separator derivation via Intl', () => {
  it('derives separators from a BCP 47 tag', () => {
    expect(localeSeparators('de-DE')).toEqual({
      separator: '.',
      decimalPoint: ',',
      group: [3, 3]
    })
    expect(localeSeparators('ko-KR')).toEqual({
      separator: ',',
      decimalPoint: '.',
      group: [3, 3]
    })
  })

  it('derives the Indian group sizes from the tag', () => {
    expect(localeSeparators('en-IN')).toEqual({
      separator: ',',
      decimalPoint: '.',
      group: [3, 2]
    })
    expect(format('123456789', { locale: 'en-IN' })).toBe('12,34,56,789')
  })

  it('explicit group wins over the locale', () => {
    expect(format('123456789', { locale: 'en-IN', group: 3 })).toBe(
      '123,456,789'
    )
  })

  it('format/parse round-trip under a locale', () => {
    const o = { decimals: 2, locale: 'de-DE' }
    expect(format('1234567.89', o)).toBe('1.234.567,89')
    expect(parse('1.234.567,89', o)).toBe('1234567.89')
  })

  it('explicit separator/decimalPoint win over the locale', () => {
    expect(format('1234567', { locale: 'de-DE', separator: ' ' })).toBe(
      '1 234 567'
    )
  })

  it('falls back to deterministic defaults on an invalid tag', () => {
    expect(localeSeparators('no-such-locale-tag-!!!')).toEqual({
      separator: ',',
      decimalPoint: '.',
      group: [3, 3]
    })
  })

  it('without locale the display never depends on the environment', () => {
    expect(format('1234567.5', { decimals: 1 })).toBe('1,234,567.5')
  })
})

describe('finalize — settle transient states', () => {
  it('drops the sign of a negative zero', () => {
    expect(finalize('-0')).toBe('0')
    expect(finalize('-0.00')).toBe('0.00')
    expect(finalize('-0.')).toBe('0')
    expect(finalize('-0.01')).toBe('-0.01')
  })

  it('drops a trailing decimal mark and a lone minus', () => {
    expect(finalize('1234.')).toBe('1234')
    expect(finalize('-')).toBe('')
    expect(finalize('1234.5')).toBe('1234.5')
    expect(finalize('')).toBe('')
  })
})

describe('clamp — min/max on settled values', () => {
  it('clamps to the bounds and returns them canonically', () => {
    expect(clamp('5', { min: 10 })).toBe('10')
    expect(clamp('500', { max: 100 })).toBe('100')
    expect(clamp('50', { min: 10, max: 100 })).toBe('50')
    expect(clamp('-5', { negative: true, min: 0 })).toBe('0')
  })

  it('accepts string bounds and decimal values', () => {
    expect(clamp('99.99', { decimals: 2, max: '50.5' })).toBe('50.5')
  })

  it('returns huge bounds in plain digits, not as an exponent', () => {
    expect(clamp('9'.repeat(30), { max: '1' + '0'.repeat(22) })).toBe('1' + '0'.repeat(22))
  })

  it('passes transient and empty states through untouched', () => {
    expect(clamp('', { min: 10 })).toBe('')
    expect(clamp('-', { negative: true, min: 10 })).toBe('-')
    expect(clamp('123.', { decimals: 2, min: 500 })).toBe('123.')
  })

  it('without bounds it is the identity', () => {
    expect(clamp('123456789')).toBe('123456789')
  })
})

describe('caret math', () => {
  it('counts only chars that survive parse', () => {
    expect(countSignificant('1,234')).toBe(4)
    expect(countSignificant('1.2', { decimals: 2 })).toBe(3)
    expect(countSignificant('1.2')).toBe(2) // point not significant for integers
    expect(countSignificant('-1', { negative: true })).toBe(2)
    expect(countSignificant('-1')).toBe(1) // minus not significant
  })

  it('places the caret after N significant chars', () => {
    expect(caretIndex('1,234', 4)).toBe(5) // end
    expect(caretIndex('1,234,567', 4)).toBe(5) // "1,234|,567"
    expect(caretIndex('1,234', 1)).toBe(1) // "1|,234"
    expect(caretIndex('1,234', 0)).toBe(0)
    expect(caretIndex('123', 99)).toBe(3) // clamps to end
  })
})
