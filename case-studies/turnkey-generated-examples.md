# Turnkey’s missing commas were hiding in comments

A developer copying the [fiat on-ramp quote example](https://github.com/tkhq/docs/blob/40ebf99e1c2f4113753c4a8e122a74d3d245b60c/api-reference/queries/list-fiat-on-ramp-quotes.mdx#L160-L179) can see a comma at the end of the currency line. The parser never sees it. The comment starts first.

## How far did it spread?

We checked 229 MDX files under `api-reference/` in [this snapshot](https://github.com/tkhq/docs/tree/40ebf99e1c2f4113753c4a8e122a74d3d245b60c/api-reference). We extracted 203 fenced JavaScript examples titled “JavaScript”. **71 produced syntax diagnostics** with TypeScript 5.9.3. We parsed them as TypeScript because the samples use non-null assertions such as `process.env.API_PUBLIC_KEY!`. This deliberately leaves plain JavaScript compatibility untested.

That count covers all syntax failures. It does not establish a single cause for all 71.

## Two edits to one request

Here is a shortened illustration of the two problems in the quote request.

```ts
// Before
fiatCurrencyCode: "AUD" // currency,
caip19: "asset",
fiatAmount: "For example, "100" for 100 USD."
```

```ts
// After
fiatCurrencyCode: "AUD", // currency
caip19: "asset",
fiatAmount: "For example, \"100\" for 100 USD."
```

We applied those two edits to the full source block. Its syntax diagnostic count fell from **four to zero**. The strings above illustrate parsing only. A real request needs actual field values.

## Catch it at generation time

The [generator](https://github.com/tkhq/docs/blob/40ebf99e1c2f4113753c4a8e122a74d3d245b60c/scripts/openapi-gen/utils/mdx-generator/generator.ts) joins fields after adding descriptions. Emit separators before line comments and escape descriptions before inserting them into strings. Then parse the generated output before publishing.

[PR #961](https://github.com/tkhq/docs/pull/961) proposes the generator change. It was open at review time. We tested one corrected block locally. We did not regenerate the reference or send API requests.

*Independent review of public documentation, 21 December 2026. The project did not commission this study.*
