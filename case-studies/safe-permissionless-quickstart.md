# Safe’s quickstart needs more than a renamed import

The [Safe quickstart](https://github.com/safe-global/safe-docs/blob/32dc8caf817e73fc4bcbef7935287811b0b1a5c8/pages/advanced/erc-4337/guides/permissionless-quickstart.mdx#L43) asks readers to install `viem` and `permissionless` without pinning versions. We tried the account import with `permissionless@0.5.2` and `viem@2.58.15`. The first failure happens before a reader needs a wallet or a paymaster.

```ts
import { signerToSafeSmartAccount } from 'permissionless/accounts'
```

TypeScript 5.9.3 reported **TS2724**. The [account exports](https://unpkg.com/permissionless@0.5.2/_types/accounts/index.d.ts) include `toSafeSmartAccount` instead.

## Follow the change into the call site

The [original call](https://github.com/safe-global/safe-docs/blob/32dc8caf817e73fc4bcbef7935287811b0b1a5c8/pages/advanced/erc-4337/guides/permissionless-quickstart.mdx#L145-L153) passes a public client as its first argument. The [new helper](https://unpkg.com/permissionless@0.5.2/_types/accounts/safe/toSafeSmartAccount.d.ts) takes a single options object. Move the client inside it, wrap the signer in an owners array and use `version` for the Safe version.

```ts
import { toSafeSmartAccount } from 'permissionless/accounts'
import { entryPoint06Address } from 'viem/account-abstraction'

const safeAccount = await toSafeSmartAccount({
  client: publicClient,
  owners: [signer],
  version: '1.4.1',
  entryPoint: { address: entryPoint06Address, version: '0.6' }
})
```

We kept EntryPoint 0.6 explicit so this edit preserves the guide’s choice. For the isolated check, we declared `publicClient` as viem’s `Client<Transport, Chain, undefined>` and `signer` as a `LocalAccount`.

## What passed

The replacement import and call compiled under strict NodeNext settings with library declaration checks skipped. We did not deploy an account, request sponsorship or validate the rest of the tutorial. A useful release check would compile the imports and account setup together, so a renamed export cannot hide a changed call signature.

*Independent review of public documentation, 21 December 2026. The project did not commission this study.*
