# Changelog

## 0.8.0 (2026-12-30)

### Fixed

- **Typing the decimal mark first no longer scrambles the number.** In a
  decimal field `.5` became `5.`, because the caret landed in front of the mark
  after the `0` was filled in. It now reads `0.5`. Replacing the `1` of `1.50`
  with `2` gives `2.50`, not `20.50`. The caret is also right after typing a
  leading zero in front of a number and after pasting `(1,234)`.
  Applies to `bind` and to the React and Vue components.
  / 소수 필드에서 소수점부터 입력하면 `.5`가 `5.`로 바뀌던 문제를 고쳤습니다.
  커서가 채워진 `0`과 소수점 사이에 놓이던 것이 원인입니다. `1.50`의 `1`을
  지우고 `2`를 입력해도 `20.50`이 아니라 `2.50`이 됩니다.
- **`fromKorean` is exact.** `1.15억` gave `114999999.99999999`, and an integer
  field settled on `114,999,999`. The amount is now computed on decimal digits
  instead of floating point, at any size. A full-width point (`１．５억`) is read
  as a decimal point instead of being dropped.
  / `fromKorean`이 부동소수점 대신 십진 자릿수로 계산합니다. `1.15억`은 이제
  정확히 `115000000`입니다. 전각 소수점(`１．５억`)도 소수점으로 읽습니다.
- `data-numkey-group="0"` turns grouping off, as `group: 0` already did.
  / `data-numkey-group="0"`이 `group: 0`처럼 구분자를 끕니다.
- Korean shorthand obeys `negative`: on a positive-only field `-3만` settles to
  `30,000` and posts `30000`, not `-30000`.
  / 한글 축약 입력도 `negative` 옵션을 따릅니다. 양수 전용 필드에서 `-3만`은
  `30,000`이 됩니다.
- **`setValue` refreshes the hidden canonical input and the Korean reading** of
  a bound field, so a form submitted right after it no longer posts the previous
  amount. `form.reset()` is followed too.
  / `setValue`와 `form.reset()` 뒤에 hidden 정식 값과 한글 병기가 이전 금액으로
  남아 그대로 전송되던 문제를 고쳤습니다.
- `setValue` cuts fraction digits beyond `decimals`. `5000.00` on an integer
  field used to be shown as `5,000.00` and read back as `500000`.
  / `setValue`가 `decimals`를 넘는 소수 자리를 버립니다. 정수 필드에 `5000.00`을
  넣으면 `5,000.00`으로 표시되고 `500000`으로 읽히던 문제를 고쳤습니다.
- **Decimals can be typed under Arabic and Persian locales.** `.` was dropped
  (`1.5` became `15`), and so were native digits. Arabic-Indic and Persian
  digits and `٫` are now read in every field, and `.` works as the decimal mark
  where the display uses `٫`.
  / 아랍어와 페르시아어 로케일에서 소수를 입력할 수 있습니다. 해당 숫자와 `٫`를
  읽고, `٫`를 표시하는 필드는 `.`도 소수점으로 받습니다.
- `-0` settles to `0`, and a `min` / `max` of 22 digits or more given as a string
  is no longer returned as `1e+21`.
  / `-0`은 `0`으로 정리되고, 문자열로 준 22자리 이상의 `min` / `max`가 `1e+21`
  꼴로 나오지 않습니다.

### Changed

- `getValue` / `setValue` without `opts` use the options the element was bound
  with, and fall back to the `data-numkey*` attributes. Before, options passed to
  `bind(el, opts)` were ignored here. Explicit `opts` still win.
  / `getValue` / `setValue`에서 `opts`를 생략하면 `bind`에 준 옵션을 쓰고, 없으면
  속성을 읽습니다.
- When only one of `separator` / `decimalPoint` is set and it equals the other's
  default, the other one moves: `{ decimalPoint: ',' }` alone shows `1.234,5`
  instead of the unreadable `1,234,5`.
  / `separator`와 `decimalPoint` 중 하나만 지정해 둘이 겹치면 나머지가 바뀝니다.
  `{ decimalPoint: ',' }`만 주면 `1.234,5`로 표시됩니다.

## 0.7.1 (2026-11-09)

Republish — no code changes. npm releases now go through Trusted Publishing
(OIDC from `publish.yml`) instead of a long-lived token; this version is the
one that validates the connection.
/ 재배포 — 코드 무변경. npm 발행이 토큰 대신 Trusted Publishing(OIDC)으로
전환되었고, 이 버전이 그 연결을 검증합니다.

## 0.7.0 (2026-11-08)

### Added

- **Spelled-out Korean readings** — `toKorean(value, { style })` and
  `data-numkey-korean-style` add three spellings next to the existing mixed
  "150만": `hangul` ("백오십만", spoken — leading 일 dropped), `formal`
  ("일백오십만", contracts/receipts — every 일 written, no spaces), `hanja`
  ("壹佰伍拾萬", 갖은자 anti-forgery numerals). The default is unchanged;
  unknown style values fall back to it. New exported type `KoreanReadingStyle`.
  / 한글 금액 병기에 완전 표기 3종 추가 — `hangul`(백오십만)·`formal`(일백오십만)·
  `hanja`(壹佰伍拾萬). 기본값은 기존 "150만" 그대로.

## 0.6.1 (2026-08-08)

Docs-only republish — no code changes. Runnable `examples/svelte` and
`examples/solid` and their StackBlitz try-online links now appear on the npm
page, so the framework list there matches what 0.5.0 actually shipped.
/ 문서 재배포 — 코드 무변경. Svelte·Solid 예제와 원클릭 실행 링크가 npm
페이지에 반영됩니다.

## 0.6.0 (2026-08-08)

### Added

- **Indian lakh/crore grouping** — `group` now accepts a
  `[primary, secondary]` pair, so the last `primary` digits form one group
  and everything above is cut every `secondary`: `{ group: [3, 2] }` gives
  `12,34,56,789` (and `1,00,000` for a lakh, `1,00,00,000` for a crore).
  Available as `data-numkey-group="3,2"` too. A single number still means
  uniform grouping (`4` → `1234,5678`), and `group: 0` now turns separators
  off instead of producing a pathological regex.
  **인도식 lakh/crore 그룹핑** — `group`에 `[primary, secondary]` 쌍 지원
  (`12,34,56,789`), 속성은 `data-numkey-group="3,2"`.

### Fixed

- **`locale` now derives group sizes, not just separators.** A field with
  `locale: 'en-IN'` (or `data-numkey-locale="en-IN"`) rendered
  `123,456,789` — the separator was right but the grouping was not what
  that locale uses. It now formats `12,34,56,789`, matching
  `Intl.NumberFormat`. Locales with ordinary thousands grouping are
  unaffected, and an explicit `group` still wins.
  **`locale`가 구분자만 따르고 그룹 크기는 무시하던 문제 수정** — `en-IN`
  필드가 이제 `12,34,56,789`로 나옵니다. 다른 로케일은 영향 없음.

### Changed

- `localeSeparators(tag)` additionally returns `group: [primary, secondary]`.
  / `localeSeparators`가 `group`을 함께 반환합니다.

## 0.5.0 (2026-08-08)

### Added

- **Svelte adapter** (`@devslab/numkey/svelte`) — `use:numkey` action taking
  an options object, a decimals shorthand (`use:numkey={2}`), or nothing
  (options from the `data-numkey*` attributes). `bind:value` works: the
  action binds with `resync`, so after a reformat it re-dispatches `input`
  and the binding picks up the formatted display. `onValue` reports the
  CANONICAL value — the action's counterpart to React's `onValueChange`.
  Imports nothing from `svelte`, so there is no peer dependency.
  **Svelte 어댑터** — `use:numkey` 액션. `bind:value`(표시 값) 동작,
  `onValue`로 정식 값 수신. `svelte` import 없음 — peer dependency 없음.
- **Solid adapter** (`@devslab/numkey/solid`) — `use:numkey` directive
  reactive to a signal, plus a `useNumkey` ref factory. No resync needed:
  Solid delegates `input` at the document level, so `onInput` already reads
  the formatted value. `solid-js` is an optional peer dependency.
  **Solid 어댑터** — 시그널에 반응하는 `use:numkey` 디렉티브 + `useNumkey`
  ref 팩토리. `solid-js`는 optional peer.
- **`bind(el, opts, { resync })`** — opt-in re-dispatch of `input` after a
  reformat changes the value, for frameworks whose own listeners run before
  the binding (what the Svelte action uses). Loop-safe because reformatting
  is idempotent. / **`bind` `resync` 옵션** — 포맷 후 `input` 재발행(루프 안전).

## 0.4.2 (2026-08-08)

### Fixed

- **Accounting negatives no longer lose their sign.** `(1,234)` — the
  parenthesised negative Excel's accounting format and most ERP exports
  produce — parsed to `1234`, silently flipping the sign on pasted money.
  It now reads as `-1234` on a `negative` field, with the currency sign
  allowed outside the parens (`₩(1,234)`, `(1,234)원`) and full-width
  parens normalized. Parentheses that don't enclose digits (`(주)한국 1234`)
  are ignored, a minus inside the parens doesn't negate twice, and
  positive-only fields are unaffected. / **회계식 음수 부호 소실 수정** —
  엑셀·ERP가 내보내는 `(1,234)`가 `1234`로 파싱되어 붙여넣은 금액의 부호가
  조용히 뒤집히던 문제. 이제 `negative` 필드에서 `-1234`로 읽힙니다.

## 0.4.1 (2026-07-17)

Docs-only republish — no code changes. Runnable `examples/{vanilla,vue,react}`
and the StackBlitz / CodeSandbox try-online links now appear on the npm page.
/ 문서 재배포 — 코드 무변경. examples 3종과 원클릭 실행 링크가 npm 페이지에
반영됩니다.

## 0.4.0 (2026-07-17)

- **Smart deletion** — Backspace/Delete next to a group separator now takes
  out the adjacent digit in one keystroke instead of bouncing off the
  separator. Automatic in the DOM layer and both components; also exported
  as `adjustDeleteCaret(el, key, opts?)` for custom wiring. / 구분자 옆
  백스페이스/Delete가 한 번에 숫자를 지웁니다 (기존: 두 번).
- **`min` / `max`** (`data-numkey-min` / `data-numkey-max`) — bounds applied
  on blur only, never mid-keystroke (you can still type 50 in a min-10
  field). Applies to Korean shorthand too (`1.5억` with max 100만 → 100만).
  Exported as `clamp(canonical, opts?)`. / blur 시에만 적용되는 최소/최대 —
  입력 도중에는 간섭하지 않습니다.

## 0.3.0 (2026-07-17)

- **`fromKorean(text)`** — Korean-shorthand amount parsing, the inverse of
  `toKorean`: `'3만5천'` → `"35000"`, `'1.5억'` → `"150000000"`,
  `'삼십오만'` → `"350000"`. Digits + units (만/억/조/경, 천/백/십), full
  Hangul digits, decimal units, commas/spaces/"원" ignored, bare unit = 1.
  / 만/억 축약 파싱 — 부동산·주식 앱에서 실제로 입력하는 그대로.
- **`data-numkey-korean-entry`** / `koreanEntry` option — accept shorthand
  in the field itself: a Korean draft is left alone while typing (no live
  reformat fighting the IME) and converted on blur (`3만5천` → `35,000`).
  `getValue` and the `data-numkey-name` hidden sync see the parsed value
  even mid-draft. / 인풋에서 바로 축약 입력 — 조합 중에는 건드리지 않고
  blur에 변환, hidden 동기화는 초안 상태에서도 파싱된 값 유지.

## 0.2.0 (2026-07-17)

The Korean release. / 한국 특화 릴리스.

- **`toKorean(canonical)`** — mixed digits-plus-units amount reading:
  `'1500000'` → `"150만"`, `'927483041001'` → `"9,274억 8,304만 1,001"`.
  Zero groups omitted, per-group comma grouping, sign kept, fraction
  ignored, units up to 양 (10^28). / 한글 금액 읽기 — 은행·핀테크 UI의
  "150만" 병기를 함수 하나로.
- **`data-numkey-korean`** — live reading next to the input: empty value
  generates a `<span class="numkey-korean">` after the field (style it
  yourself; add "원" via CSS `::after`), or pass a CSS selector to use an
  existing element. / 인풋 옆 실시간 한글 병기 — 마크업만으로.
- **`data-numkey-name="amount"`** — generated hidden input that always
  carries the settled CANONICAL value, so a classic form POST submits
  `1234567` while the field shows `1,234,567`. No server-side comma
  stripping needed. / 클래식 폼 전송용 hidden 정식 값 동기화 — JSP/PHP
  폼에서 서버측 콤마 제거가 필요 없어집니다.

## 0.1.0 (2026-07-17)

Initial release. / 최초 릴리스.

- Opt-in locale formatting: `locale: 'auto' | 'de-DE' | …` /
  `data-numkey-locale` derives separators via `Intl.NumberFormat`; without it
  the display stays deterministic regardless of the visitor's browser. /
  옵트인 로케일 포맷팅 — 지정하지 않으면 브라우저와 무관하게 표시 고정.
- `setValue(el, canonical)` — programmatic canonical writes (the counterpart
  of `getValue`). / 정식 값 프로그래매틱 기록.
- GitHub Pages demo site (`site/`, deployed on main push). / 데모 사이트.
- Core: `parse` / `format` / `finalize` — string-first canonical value model
  (money-safe, no IEEE 754), thousands grouping, leading-zero cleanup,
  full-width digit normalization, custom group size / separator /
  decimal mark. / 문자열 우선 정식 값 모델, 천 단위 그룹핑, 앞자리 0 정리,
  전각 숫자 정규화, 그룹 크기·구분자·소수점 커스텀.
- DOM: `bind` / `observe` / `getValue` — caret-preserving live formatting,
  `data-numkey*` attribute API, automatic `inputmode` + right alignment,
  IME-composition safety, blur settling. / 커서 보존 실시간 포맷팅,
  `data-numkey*` 속성 API, `inputmode`·오른쪽 정렬 자동 설정, IME 조합 안전,
  blur 시 중간 상태 정리.
- CDN global build with `data-numkey` auto-init (no build step — JSP/PHP
  friendly). / `data-numkey` 자동 초기화가 포함된 CDN 글로벌 빌드.
- Vue 3: `NumkeyInput` (v-model speaks canonical values) + `vNumkey`
  directive. / Vue 3 컴포넌트·디렉티브.
- React: `NumkeyInput` (controlled, `onValueChange`) + `useNumkey` hook. /
  React 컴포넌트·훅.
