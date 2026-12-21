# qustody-site

Website for [Qustody](https://github.com/Arkessiah/qustody), post-quantum custody accounts on Stellar. English at `/en`, Spanish at `/es`, and the testnet wallet at `/app`.

## Run locally

```sh
pnpm install
cp .env.example .env.local      # then set CHANNELS_API_KEY
pnpm build && pnpm start
```

## Environment

| Variable | Required | Purpose |
|---|---|---|
| `CHANNELS_API_KEY` | yes | OpenZeppelin Channels key (testnet: https://channels.openzeppelin.com/testnet/gen). Used only by `/api/relay`; without it the relay answers 500. |
| `NEXT_PUBLIC_SITE_URL` | in production | Public origin, for canonical URLs, the sitemap and Open Graph tags. |
| `CHANNELS_URL` | no | Defaults to the testnet Channels endpoint. |

## The wallet at /app

`public/app` is a build of `wallet/` from the main repository. Rebuild it after changing the wallet:

```sh
scripts/sync-wallet.sh ../qustody
```

The wallet sends `{func, auth}` to `/api/relay`, which adds the Channels key and forwards it. The relay accepts only two calls, deploying an account through the Qustody factory and transferring XLM, and limits request size and rate.

## Deploy

Import the repository in Vercel as a Next.js project and set the variables above.

## License

Apache-2.0
