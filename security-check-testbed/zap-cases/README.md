# ZAP Test Cases

Express app on port **3003**, `GET /health` for readiness checks. Run:

    cd zap-cases && pnpm install && pnpm start

Then point ZAP (baseline or full scan) at `http://localhost:3003`.

## Docker-based ZAP baseline scan

    docker run --rm -v "$(pwd):/zap/wrk:rw" -t ghcr.io/zaproxy/zaproxy:stable \
      zap-baseline.py -t http://host.docker.internal:3003 -J zap_report.json

Compare `zap_report.json`'s alerts against `expected-findings.json`.

## Out of scope (not mocked — .NET/PHP/Java/bash-specific, or requires TLS)

- **30001 Buffer Overflow** — needs a native addon accepting unbounded buffer input; not meaningfully testable from pure Node.
- **20015 Heartbleed** — OpenSSL/TLS-layer specific, needs a dedicated old-OpenSSL environment.
- **40028 ELMAH Information Leak** — ASP.NET-specific (`elmah.axd`).
- **10106 HTTP Only Site** / **10047 HTTPS Content via HTTP** — this app intentionally runs HTTP-only on port 3003; no HTTPS listener or self-signed cert is set up (explicit decision, not an oversight).
- **40043 Log4Shell** — Java-specific (Log4j).
- **20018 RCE CVE-2012-1823** — PHP-CGI-specific.
- **10048 ShellShock** — old-bash-specific, unsafe to reproduce.
- **40045 Spring4Shell** / **40042 Spring Actuators** — Java Spring-specific.
- **40029 Trace.axd** — ASP.NET-specific.

## Note: info-leak.js's static mount serves the whole app directory

`routes/info-leak.js` mounts `express.static()` at the app root (`path.join(__dirname, '..')`), not a scoped fixture folder (see Task 11/12 — intentional, not to be changed here). Beyond the four originally-intended leaks (`.env`, `.htaccess`, `config.old.bak`, `.git/HEAD`), this also incidentally serves every other file in `zap-cases/`, including:

- `secret.txt` (also the path-traversal target for `/files?name=../secret.txt`)
- `package.json`, `pnpm-lock.yaml` (dependency manifest/lockfile)
- `data.sqlite` (the live database file)
- `server.js` and each file in `routes/` (`info-leak.js`, `injection.js`, `sql-ssrf.js`, `template-misc.js`, `xml-based.js`, `xss-content.js`), each individually reachable at its own URL, e.g. `/routes/injection.js` — full source code disclosure

All of the above are listed in `expected-findings.json`. `node_modules/` (dependency code), `README.md` and `expected-findings.json` (this test scaffolding, not app secrets), and the `files/` fixture dir (already covered via the `/browse` Directory Browsing case) are also technically servable by the same static mount but are judged not meaningful findings.

## Known gaps (implemented but likely won't fire, or not implemented)

- **40019-40027 SQL Injection (Time Based)**: sqlite has no `SLEEP()`/`WAITFOR DELAY` equivalent, so ZAP's DBMS-specific time-based payloads may not trigger a detectable delay. `/users-timed` exists for structural coverage only.
- **90017 XSLT Injection**: no XSLT engine wired into this app; `/xslt` route intentionally not implemented. Revisit if a Windows-safe XSLT library is found.
