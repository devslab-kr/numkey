# numkey

<p align="center">
  <a href="https://devslab.kr/brand/open-source/"><img src="docs/assets/brand/readme-header.png" alt="numkey - a stable caret across grouped numeric units" width="960"></a>
</p>

Open source by [DevsLab](https://devslab.kr/brand/open-source/)

[![npm](https://img.shields.io/npm/v/%40devslab%2Fnumkey)](https://www.npmjs.com/package/@devslab/numkey)
[![CI](https://github.com/devslab-kr/numkey/actions/workflows/ci.yml/badge.svg)](https://github.com/devslab-kr/numkey/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?logo=typescript&logoColor=white)
[![License](https://img.shields.io/badge/License-MIT-blue)](./LICENSE)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/devslab-kr/numkey/tree/main/examples/vanilla)

**English** | [한국어](README.ko.md) · [📺 Live demo](https://devslab-kr.github.io/numkey/)

Try it online: [⚡ StackBlitz — Vanilla](https://stackblitz.com/github/devslab-kr/numkey/tree/main/examples/vanilla) · [Vue](https://stackblitz.com/github/devslab-kr/numkey/tree/main/examples/vue) · [React](https://stackblitz.com/github/devslab-kr/numkey/tree/main/examples/react) · [Svelte](https://stackblitz.com/github/devslab-kr/numkey/tree/main/examples/svelte) · [Solid](https://stackblitz.com/github/devslab-kr/numkey/tree/main/examples/solid) | [📦 CodeSandbox](https://codesandbox.io/s/github/devslab-kr/numkey/tree/main/examples/vanilla)

<p align="center">
  <a href="https://devslab-kr.github.io/numkey/"><img src="https://raw.githubusercontent.com/devslab-kr/numkey/main/docs/preview.png" alt="numkey demo — live thousands grouping, Korean amount reading (150만 원), paste sanitizing" width="720"></a>
</p>

**"It's a string, but it's a number."** Every business app has these fields —
amounts, quantities, prices — and every team rebuilds the same input by hand:
live thousands grouping (`10,000`), no leading zeros, right-aligned, numeric
keypad on mobile, and a caret that doesn't jump while separators appear and
disappear around it.

numkey is that input, done once:

- **Caret-safe live formatting** — type into the middle of `1,234,567` and the
  cursor stays where you expect, even as groups reflow
- **String-first value model** — the canonical value is a plain numeric string
  (`"1234567.89"`), never an IEEE 754 float, so money is safe
- **Leading-zero cleanup** (`007` → `7`), full-width digit normalization
  (`１２３` → `123` — Korean/Japanese IME), paste sanitizing (`₩ 1,234원` → `1234`)
- **Right alignment + `inputmode`** set automatically (opt-out available)
- **IME-safe** — nothing runs mid-composition
- **Zero dependencies**, TypeScript-first, ESM/CJS dual + a CDN global build
- Works with **plain `<script>` (JSP/PHP/anything server-rendered), Vue 3, and React**

*Wrong-keyboard-layout text in the same form? That's numkey's sibling,
[kokey](https://github.com/devslab-kr/kokey).*

## No build step (JSP, PHP, static pages)

One script tag; everything else is markup. Inputs are auto-bound, including
ones added to the DOM later.

```html
<script src="https://cdn.jsdelivr.net/npm/@devslab/numkey"></script>

<input data-numkey>                            <!-- integers: 1,234,567 -->
<input data-numkey="2">                        <!-- 2 decimals: 1,234.56 -->
<input data-numkey data-numkey-negative>       <!-- minus allowed -->
<input data-numkey data-numkey-align="left">   <!-- keep left alignment -->
```

Server-rendered values (`<input data-numkey value="1234567">`) are formatted
on load. To read the raw value back before submitting:

```html
<script>
  const raw = numkey.getValue(document.querySelector('#amount')) // "1234567"
</script>
```

(Or simply strip separators server-side — the posted value is the display
value.)

### How the attributes work

**`data-numkey` is the on-switch.** It is what gets an input bound (auto-init
watches `input[data-numkey]`), and its value doubles as the max decimal
places — empty means integers only. Every other `data-numkey-*` attribute is
an *option* that is only read from inputs that have `data-numkey`; on its own
it does nothing:

```html
<input data-numkey>                        <!-- ON, integers: 1,234,567 -->
<input data-numkey="2">                    <!-- ON, 2 decimals: 1,234.56 -->
<input data-numkey="2" data-numkey-negative>  <!-- options stack -->
<input data-numkey-locale="auto">          <!-- ✗ does NOTHING — no data-numkey -->
<input>                                    <!-- plain input, untouched -->
```

| Attribute | Meaning |
|---|---|
| `data-numkey` | **the switch** — binds the input; the value is the max decimal places (empty = integer) |
| `data-numkey-negative` | allow a leading minus |
| `data-numkey-align="left"` | opt out of automatic right alignment |
| `data-numkey-group="4"` | group size (default 3); `"3,2"` for Indian lakh, `"0"` for none — see below |
| `data-numkey-separator=" "` | group separator (default `,`) |
| `data-numkey-point=","` | decimal mark shown in the field (default `.`) |
| `data-numkey-locale` | derive separators from a locale — see below |
| `data-numkey-korean` | live Korean amount reading ("150만") — see below |
| `data-numkey-korean-style` | how that reading is spelled: `hangul` ("백오십만"), `formal` ("일백오십만"), `hanja` ("壹佰伍拾萬"); default mixed ("150만") — see below |
| `data-numkey-korean-entry` | accept Korean shorthand entry ("3만5천" → blur → "35,000") — see below |
| `data-numkey-name="amount"` | hidden input posting the canonical value — see below |
| `data-numkey-min` / `data-numkey-max` | bounds, applied on blur only (typing is never interrupted) |

### Locale-aware display (opt-in)

By default the display is **deterministic**: every visitor sees
`1,234,567.89`, whatever their browser is set to — which is what business
forms usually need. `data-numkey-locale` opts a field into locale separators:

```html
<!-- everyone sees 1,234,567.89 — the default, no locale involved -->
<input data-numkey="2">

<!-- follows the visitor's browser language:
     a German browser shows  1.234.567,89
     a Korean browser shows  1,234,567.89 -->
<input data-numkey="2" data-numkey-locale="auto">

<!-- pinned to German formatting for every visitor -->
<input data-numkey="2" data-numkey-locale="de-DE">
```

The locale changes **only how the value is drawn**. The canonical value is
always `"1234567.89"` — `numkey.getValue(el)` returns the same string in all
three cases. Since a plain form POST submits the *display* value, a form
using locales should post through `data-numkey-name` (below) or normalize
server-side.

Digits are always **drawn** as ASCII, also in Arabic and Persian locales. For
**input**, Arabic-Indic (`١٢٣`) and Persian (`۱۲۳`) digits and the Arabic decimal
mark (`٫`) are understood in every field. A field that displays `٫`
(`ar-EG`, `fa-IR`) accepts `.` as the decimal mark too.

### Indian lakh/crore grouping

The Indian system groups the last three digits and then every two —
`12,34,56,789`, not `123,456,789`. Give `group` a `[primary, secondary]`
pair, or just name the locale:

```html
<input data-numkey data-numkey-group="3,2">      <!-- 1,00,000 (1 lakh) -->
<input data-numkey data-numkey-locale="en-IN">   <!-- same, derived -->
```

```ts
format('10000000', { group: [3, 2] })   // '1,00,00,000'  (1 crore)
format('123456789', { locale: 'en-IN' }) // '12,34,56,789'
```

An explicit `group` always wins over the locale, and a single number stays
uniform grouping (`4` → `1234,5678` for 만-style). `group: 0` turns
separators off entirely.

### Korean amount reading (한글 금액 병기)

The "150만" hint that banking and fintech UIs render next to amount fields —
usually rebuilt by hand in every project:

```html
<input data-numkey data-numkey-korean>
<!-- typing 1500000 renders:
     <input value="1,500,000"> <span class="numkey-korean">150만</span> -->

<input data-numkey data-numkey-korean="#my-hint">  <!-- use your own element -->
```

An empty attribute generates a `<span class="numkey-korean">` right after the
input (unstyled — add "원" with CSS `.numkey-korean::after { content: " 원" }`);
a value is treated as a CSS selector for an existing element. The same engine
is available as a pure function:

```ts
import { toKorean } from '@devslab/numkey'

toKorean('1500000')      // "150만"
toKorean('927483041001') // "9,274억 8,304만 1,001"
toKorean('100000001')    // "1억 1" — zero groups omitted
```

#### Spelled-out readings (`style`)

The mixed "150만" is what banking UIs show, but contracts, receipts, and bank
paper need the amount written out in full. `style` picks the spelling; the
default is unchanged, so existing fields keep rendering "150만":

```ts
toKorean('1500000', { style: 'hangul' }) // "백오십만"    — spoken: leading 일 dropped (천오백, 만 오천 — but 일억)
toKorean('1500000', { style: 'formal' }) // "일백오십만"  — contracts/receipts: every 일 written, no spaces
toKorean('1500000', { style: 'hanja' })  // "壹佰伍拾萬"  — 갖은자 anti-forgery numerals (수표·어음)
toKorean('15000',   { style: 'formal' }) // "일만오천"
toKorean('0',       { style: 'hangul' }) // "영"
```

```html
<input data-numkey data-numkey-korean data-numkey-korean-style="formal">
<!-- typing 1500000 renders:  <span class="numkey-korean">일백오십만</span> -->
```

`formal` and `hanja` default to no spaces between groups because a document
amount is one unbroken token; pass `spacing: true` to opt back in (`hangul`
and mixed space the groups by default). The frame around the number —
"금 … 원정", "일금 … 원整" — differs per document and stays yours to add.
`fromKorean` reads the `hangul` and `formal` output back; 갖은자 input is out
of scope.

And the inverse — accept the shorthand people actually type into
부동산/주식 apps, either as a pure function or on the field itself:

```ts
import { fromKorean } from '@devslab/numkey'

fromKorean('3만5천')   // "35000"
fromKorean('1.5억')    // "150000000"
fromKorean('삼십오만')  // "350000"
```

```html
<input data-numkey data-numkey-korean-entry>
<!-- typing 3만5천 is left alone (no live reformat fighting the IME);
     blur converts it to 35,000 -->
```

`getValue` and the `data-numkey-name` hidden sync (below) see the parsed
value even while the draft is still on screen. The converted value obeys the
field's own limits: without `data-numkey-negative`, `-3만` becomes `30,000`,
the same as typing `-30000`.

### Posting the canonical value (`data-numkey-name`)

A plain form POST submits what the field displays — `1,234,567` — which every
server handler then has to de-comma. `data-numkey-name` generates a hidden
input that always carries the settled canonical value instead:

```html
<form method="post">
  <!-- the visible input has NO name; the hidden one posts amount=1234567 -->
  <input data-numkey data-numkey-name="amount" value="1234567">
</form>
```

The hidden value is kept settled even mid-typing (`1,234.` posts `1234`), so
whatever moment the form submits, the server sees a clean number. It also
follows `numkey.setValue(el, …)` and `form.reset()`. Assigning `el.value`
directly fires no event, so use `setValue` for programmatic updates.

> Use `type="text"` inputs. numkey sets `inputmode` so mobile keyboards show
> the numeric keypad; `type="number"` has no caret API and fights formatting.

## npm

```sh
npm install @devslab/numkey
```

```ts
import { format, parse, bind, observe } from '@devslab/numkey'

format('1234567.5', { decimals: 2 })   // "1,234,567.5"
parse('₩ 1,234,567원')                  // "1234567"

bind(document.querySelector('#amount'), { decimals: 2 }) // one element
observe()                                                // all [data-numkey]
```

## Vue 3

```vue
<script setup>
import { ref } from 'vue'
import { NumkeyInput, vNumkey } from '@devslab/numkey/vue'

const amount = ref('') // always canonical: "1234567"
</script>

<template>
  <!-- v-model gets the canonical value; the field shows 1,234,567 -->
  <NumkeyInput v-model="amount" :decimals="2" negative />

  <!-- or the directive for plain inputs -->
  <input v-numkey="2">
</template>
```

## React

```tsx
import { NumkeyInput, useNumkey } from '@devslab/numkey/react'

// Controlled: value/onValueChange speak canonical strings
const [amount, setAmount] = useState('')
<NumkeyInput value={amount} onValueChange={setAmount} decimals={2} negative />

// Uncontrolled: ref-callback hook
<input ref={useNumkey({ decimals: 2 })} defaultValue="1234567" />
```

## Svelte

An action — and it imports nothing from `svelte`, so there is no peer
dependency at all. `bind:value` works: the action re-syncs the binding after
formatting, so the bound variable holds the **display** value. For the
**canonical** value use `onValue`.

```svelte
<script>
  import { numkey } from '@devslab/numkey/svelte'
  let amount = ''   // canonical: "1234567"
  let display = ''  // display:   "1,234,567"
</script>

<input use:numkey={{ decimals: 2, onValue: (v) => (amount = v) }} />
<input use:numkey={2} bind:value={display} />
<input use:numkey />                      <!-- options from data-numkey* -->
```

## Solid

A `use:` directive (reactive to a signal) and a ref factory. Solid delegates
`input` at the document level, so `onInput` already reads the formatted
value — no re-sync needed.

```tsx
import { numkey, useNumkey } from '@devslab/numkey/solid'

const [amount, setAmount] = createSignal('') // canonical
<input use:numkey={{ decimals: 2, onValue: setAmount }} />
<input ref={useNumkey({ decimals: 2 })} value="1234567" />
```

## API

### Options

| Option | Default | |
|---|---|---|
| `decimals` | `0` | max fraction digits (0 = integers only) |
| `negative` | `false` | allow a leading minus |
| `group` | `3` | digits per group — `4` for 만-style, `[3, 2]` for Indian lakh, `0` for none |
| `separator` | `","` | group separator in the display |
| `decimalPoint` | `"."` | decimal mark in the display (canonical always uses `.`) |
| `locale` | — | **opt-in**: derive `separator`/`decimalPoint` via `Intl` — `"auto"` (browser language) or a BCP 47 tag. Without it the display is deterministic no matter the visitor's browser, which is what business forms usually need. Explicit `separator`/`decimalPoint` win. |
| `min` / `max` | — | bounds, applied on blur only — clamping mid-keystroke would make 50 untypeable in a min-10 field |

### Core (pure functions)

| | |
|---|---|
| `parse(display, opts?)` | display/paste mess → canonical `"1234567.89"` |
| `format(canonical, opts?)` | canonical → display `"1,234,567.89"` |
| `finalize(canonical)` | settle transient typing states (`"1234."` → `"1234"`) |
| `toKorean(canonical, opts?)` | Korean amount reading (`"1500000"` → `"150만"`; `style: 'hangul' \| 'formal' \| 'hanja'` spells it out) |
| `fromKorean(text)` | Korean shorthand → canonical (`"3만5천"` → `"35000"`) |

### DOM

| | |
|---|---|
| `bind(el, opts?)` | attach live formatting; returns an unbind function |
| `observe(root?)` | bind all `[data-numkey]` now and as they appear |
| `getValue(el, opts?)` | canonical value of a bound input; `opts` defaults to the options it was bound with |
| `setValue(el, canonical, opts?)` | write a canonical value as the formatted display, and refresh the hidden input and Korean reading of a bound field; cuts fraction digits beyond `decimals`; fires no event |
| `applyToInput(el, opts?)` | one caret-preserving reformat (building block) |
| `createRefBinder(opts?)` | ref-callback factory for any framework |

### Framework entry points

| | |
|---|---|
| `@devslab/numkey/vue` | `NumkeyInput` (v-model → canonical), `vNumkey` directive |
| `@devslab/numkey/react` | `NumkeyInput` (`value`/`onValueChange` → canonical), `useNumkey` |
| `@devslab/numkey/svelte` | `use:numkey` action (`bind:value` → display, `onValue` → canonical) |
| `@devslab/numkey/solid` | `use:numkey` directive, `useNumkey` ref factory |

## Notes

- European formats work via options: `{ separator: '.', decimalPoint: ',' }`
  displays `1.234.567,89` while the canonical value stays `"1234567.89"`.
  Give only one of the two and the other moves out of its way:
  `{ decimalPoint: ',' }` alone groups with `.`.
- Accounting negatives paste correctly: `(1,234)` — what Excel and most ERP
  exports produce — reads as `-1234` on a `negative` field (currency signs
  may sit outside the parens). Parentheses that don't enclose digits, like
  `(주)한국 1234`, are left alone, and a positive-only field ignores the
  form entirely.
- Backspace/Delete next to a group separator deletes the adjacent digit in
  one keystroke (the separator is skipped, and the reformat handles the rest).

## Roadmap

- ~~`v0.2` — Korean amount reading (`150만`) + hidden canonical sync~~ ✅ shipped
- ~~`v0.3` — Korean shorthand entry (`3만5천` → 35,000)~~ ✅ shipped
- ~~`v0.4` — smart deletion across separators + `min`/`max`~~ ✅ shipped
- ~~`v0.5` — Svelte action / Solid directive~~ ✅ shipped
- ~~`v0.6` — Indian lakh/crore grouping (`12,34,567`) + locale-derived group sizes~~ ✅ shipped

Nothing else is planned — [open an issue](https://github.com/devslab-kr/numkey/issues)
if your form needs something this doesn't do.

Ideas we considered and why they are not here (in-field prefix/suffix, the
unspecified Korean reading of negatives): [docs/backlog.md](./docs/backlog.md).

## Contributing

Issues and PRs welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md) for the dev
setup and the ground rules (string-first values, IME safety, char-by-char
regression tests).

## Family

- [kokey](https://github.com/devslab-kr/kokey) — the keyboard-layout sibling in the "-key" input family: wrong-layout text restoration with a full Korean IME automaton
- More open source from [devslab](https://github.com/devslab-kr)

## License

MIT © [devslab](https://github.com/devslab-kr)
