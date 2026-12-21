# ZeroDev’s USDC lookup failed before it reached the paymaster

In ZeroDev’s [ERC-20 gas payment guide](https://github.com/zerodevapp/docs/blob/17089793cb87c30c46bd22719dc33dc994da8caf/docs/pages/smart-accounts/pay-gas-with-erc20s.mdx#L38-L50), the example assigns `mainnet.id` to `chain`. A few lines later it reads `chain.id` to find the USDC token. By then, `chain` is already the number 1.

## Reproduce the failure locally

Install `viem@2.58.15` and run this reduced example as an ES module. The string in the table is a test value, so the example needs no wallet, RPC endpoint or token balance.

```js
import { mainnet } from 'viem/chains'

const gasTokenAddresses = { 1: { USDC: 'sentinel' } }
const chain = mainnet.id
console.log(gasTokenAddresses[chain.id]['USDC'])
```

On Node.js 24.22.3 the lookup threw **Cannot read properties of undefined (reading 'USDC')**. Reading `.id` from the number returned `undefined`. The table had no entry for that key, so the next property access failed.

## Keep the chain object

```diff
- const chain = mainnet.id
+ const chain = mainnet
```

With that one edit, the same lookup printed `sentinel`. Keeping the object also preserves the later uses of `chain.id` in the guide. For a regression check, assert that the lookup returns the fixture value before constructing the paymaster request.

[PR #102](https://github.com/zerodevapp/docs/pull/102) includes this correction and was open at review time. This test covers the lookup only. It does not establish that a real payment would succeed.

*Independent review of public documentation, 21 December 2026. The project did not commission this study.*
