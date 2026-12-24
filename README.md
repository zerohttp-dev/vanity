# zerohttp-vanity

[![CI](https://github.com/zerohttp-dev/vanity/actions/workflows/ci.yaml/badge.svg)](https://github.com/zerohttp-dev/vanity/actions/workflows/ci.yaml)

Cloudflare Worker that serves the `go-import` meta tags for the zerohttp module
paths on `go.zerohttp.dev`.

## Prefixes served

| Prefix | Repository |
|---|---|
| `go.zerohttp.dev/zerohttp/v2` | `https://github.com/zerohttp-dev/zerohttp` |
| `go.zerohttp.dev/client` | `https://github.com/zerohttp-dev/zerohttp` (`client/` subdirectory) |
| `go.zerohttp.dev/contrib` | `https://github.com/zerohttp-dev/contrib` |
| `go.zerohttp.dev/config/v2` | `https://github.com/zerohttp-dev/config` |
| `go.zerohttp.dev/starter` | `https://github.com/zerohttp-dev/starter` |
| `go.zerohttp.dev/example-fullstack` | `https://github.com/zerohttp-dev/example-fullstack` |
| `go.zerohttp.dev/example-gateway` | `https://github.com/zerohttp-dev/example-gateway` |
| `go.zerohttp.dev/example-edge-cache` | `https://github.com/zerohttp-dev/example-edge-cache` |
| `go.zerohttp.dev/example-jobs` | `https://github.com/zerohttp-dev/example-jobs` |

Every path under a prefix serves the same tag, so package imports such as
`go.zerohttp.dev/contrib/middleware/cache/redis/v2` and
`go.zerohttp.dev/zerohttp/v2/middleware` resolve. Go re-fetches the prefix URL
and verifies that it serves the same tag. No domain-wide tag is served.

The client runtime is a nested module in the `client/` directory. Its
`go-import` tag uses the optional subdirectory field, so resolving
`go.zerohttp.dev/client/v2` requires Go 1.27 or newer.

## Deploy

The free Cloudflare plan allows 100,000 requests per day with 10 ms CPU per
invocation. This workload is a few requests per module lookup, so it fits
comfortably. A Worker custom domain requires the `zerohttp.dev` zone to be
active in Cloudflare, so the domain's nameservers move to Cloudflare. DNS
itself is free.

1. Add `zerohttp.dev` as a zone in the Cloudflare dashboard and change the
   nameservers at the registrar to the ones Cloudflare assigns. Recreate any
   existing DNS records in Cloudflare, including the record for the docs site.
2. Deploy the worker:

   ```sh
   npm ci
   npx cf auth login
   npx cf deploy
   ```

   `cloudflare.config.ts` declares the `go.zerohttp.dev` custom domain, so
   Cloudflare creates the DNS record and certificate. `cf` delegates local
   builds to the pinned Wrangler dev dependency; `npm run build` and
   `npm run dev` use the same configuration.

   To do it in the dashboard instead: create a Worker, paste `worker.js`,
   open Settings, Domains and Routes, and add `go.zerohttp.dev` as a custom
   domain.

## Validate

Prefix check, which works as soon as TLS is live:

```sh
for p in zerohttp/v2 client contrib config/v2 starter example-fullstack example-gateway example-edge-cache example-jobs; do
  echo "== $p"
  curl -fsS "https://go.zerohttp.dev/$p?go-get=1" | grep -o '<meta name="go-import"[^>]*>'
done
```

Module resolution, which requires the repository transfers to `zerohttp-dev`
to be complete:

```sh
export GOPROXY=direct
export GONOSUMDB=go.zerohttp.dev

go list -m go.zerohttp.dev/zerohttp/v2@master
go list -m -versions go.zerohttp.dev/zerohttp/v2
go list -m go.zerohttp.dev/contrib/middleware/cache/redis/v2@v2.0.0
```
