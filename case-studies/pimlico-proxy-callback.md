# Pimlico’s Express example and the proxy callback that moved

Pimlico’s [API key protection guide](https://github.com/pimlicolabs/docs/blob/f4c45bd8190a87dcc3a9ce65979cf3a31cb1d28d/docs/pages/guides/how-to/security/protect-api-keys.mdx#L121) shows an Express proxy that prepares a request body before forwarding it. A reader installing version 4.2.2 of `http-proxy-middleware` can run into trouble at the point where the guide registers that callback.

## Isolate the option

We reduced the example to a target and an empty callback. This removes the need for a real API key and isolates the registration syntax from the body handling.

```ts
import { createProxyMiddleware } from 'http-proxy-middleware'

createProxyMiddleware({
  target: 'https://example.org',
  onProxyReq: () => {}
})
```

TypeScript 5.9.3 reported **TS2353**. The top-level option `onProxyReq` is absent from the [4.2.2 options declaration](https://unpkg.com/http-proxy-middleware@4.2.2/dist/types.d.ts).

## Register the event inside on

Keep the import and replace the options as shown below. In the real guide, move the existing callback body inside `proxyReq`.

```ts
createProxyMiddleware({
  target: 'https://example.org',
  on: { proxyReq: () => {} }
})
```

The reduced example now passes strict TypeScript checking with NodeNext resolution and library declaration checks skipped.

## What remains to test

A guide update should specify the tested middleware version. Before publishing a complete replacement, point the proxy at a local test server and compare the forwarded JSON body and content length with the original request. We verified the option shape only. We did not test forwarding, assess key exposure or evaluate the separate Fastify example.

*Independent review of public documentation, 21 December 2026. The project did not commission this study.*
