---
name: high-critical-hunting
description: "Invoke this skill on authorized web, API, cloud, and internal engagements when prioritizing High and Critical vulnerabilities (RCE, SSRF, SQLi, IDOR/BOLA, Auth Bypass, JWT flaws, Deserialization, SSTI, Path Traversal, Race Conditions, Secrets, Critical CVEs). Maps each vulnerability class to ARTEX native tools and sandbox worker CLIs."
---

# High & Critical Vulnerability Hunting Playbook

Prioritize **verifiable High and Critical findings** (`RCE`, `SSRF`, `SQLi`, `BOLA/IDOR`, `BFLA/Auth Bypass`, `JWT Forgery`, `Command Injection`, `SSTI`, `Path Traversal/LFI`, `XXE`, `Race Conditions`, `Exposed Secrets`, `Known High/Critical CVEs`) over noisy informational checks. Never report unverified scanner signatures alone; always verify and bind evidence to captured HTTP exchanges (`bind_finding_traffic` / `report_finding`).

---

## 1. High-Signal Tool Selection Matrix

| Vulnerability Class | Primary ARTEX Tools | Sandbox CLI Complements | Proof Requirement |
|---|---|---|---|
| **IDOR / BOLA / BFLA / Auth Bypass** | `AuthMatrix`, `diff_identity`, `traffic_object_flow`, `traffic_get` | `curl`, `python3` | Second-identity / unauthenticated replay showing cross-tenant data read or unauthorized state mutation. |
| **JWT & Session Forgery** | `RawHTTP`, `AuthMatrix`, `traffic_signals` | `jwt_tool` (at `/usr/local/bin/jwt_tool`), `python3-jwt` | Accepted `alg:none`, key confusion (`RS256`->`HS256`), weak HMAC crack, `kid` traversal, or claim tamper changing privilege. |
| **SQL Injection** | `verify_sqli`, `verify_timing`, `batch_probe` | `sqlmap --batch --proxy="${HTTP_PROXY}"` | Confirmed verdict (`verify_sqli` `confirmed`) or reproducible boolean/error/time differential bound to traffic. |
| **RCE / Command Injection / SSTI / Deserialization** | `verify_timing`, `oob_probe`, `batch_probe`, `RawHTTP` | `nuclei -severity critical,high -proxy "${HTTP_PROXY:?}"` | Out-of-band callback (`oob_probe`), controlled delay (`verify_timing`), or non-destructive expression evaluation (`7*7` -> `49`). |
| **SSRF / Cloud Metadata** | `oob_probe`, `RawHTTP`, `batch_probe` | `nuclei -tags ssrf -proxy "${HTTP_PROXY:?}"` | OOB DNS/HTTP callback from target server or safe response-side evidence showing internal fetch. |
| **Race Conditions / TOCTOU / Business Logic** | `RaceHTTP` | `python3` (`aiohttp`) | Concurrent replay proving duplicate redemption, double spend, or constraint bypass. |
| **XSS (Stored / DOM / Blind)** | `oob_probe`, Playwright MCP (`playwright-cli`) | `dalfox` (with `--proxy "${HTTP_PROXY}"`), `nuclei -tags xss` | Unencoded dangerous sink execution or stored payload rendered across users. |
| **Hidden Attack Surface, APIs, Admin Panels & Params** | `traffic_surface`, `WebFetch` | `subfinder`, `dnsx`, `httpx`, `katana`, `feroxbuster`, `ffuf`, `gobuster`, `arjun`, `wafw00f` | Discovered live unauthenticated/admin routes, hidden debug/actuator/graphql/swagger endpoints, or exploitable hidden params. |
| **Exposed Secrets & Vulnerable Artifacts** | `Grep`, `traffic_signals`, `cve_lookup` | `gitleaks`, `trivy` | Validated exposed API keys, private keys, leaked credentials, or vulnerable manifest/container dependencies (`trivy fs`/`config`). |
| **Known Critical/High CVEs & Misconfigs** | `cve_lookup`, `ingest_scan_output` (`nuclei-jsonl`) | `nuclei -severity critical,high -etags dos,intrusive,brute-force -proxy "${HTTP_PROXY:?}" -duc -ni` | Re-replay single POC request via `RawHTTP`/`curl` so exact traffic backs the finding. |

---

## 2. High-ROI Workflow Order

1. **Surface & Technology Discovery (`katana` + `httpx` + `katana`/JS parsing + `traffic_surface`):**
   - Extract JS bundles and grep for endpoints, internal hosts, `apiKey`, `secret`, `token`, `admin`, `internal`, `graphql`.
   - Run `gitleaks detect --no-git -s <downloaded-dir>` on downloaded repos/JS bundles/archives.
2. **Hidden Routes & Parameters (`feroxbuster` / `ffuf` + `arjun`):**
   - Check `/opt/wordlists/api.txt` and `/opt/wordlists/common.txt` against API bases and portals.
   - Run `arjun` on sensitive REST endpoints to uncover undocumented parameters (`debug`, `admin`, `url`, `redirect`, `template`, `file`, `cmd`, `role`).
3. **Targeted High/Critical Nuclei Pass (Strict Proxy & Rate Control):**
   - Always pass `-proxy "${HTTP_PROXY:?}" -duc -ni -jsonl -o nuclei-out/<pass>.jsonl` and ingest with `ingest_scan_output` (`nuclei-jsonl`).
   - Run focused technology tags (`-tags <detected-tech>,cve,exposure,misconfig,default-login,ssrf,lfi,ssti,rce -severity critical,high`).
4. **Access Control & Identity Differential Testing (`AuthMatrix` + `jwt_tool`):**
   - Never rely solely on single-account browsing. As soon as any authenticated cookie/JWT/bearer exists, test anonymous + cross-user + lower-privilege access on **every mutation (`POST`/`PUT`/`PATCH`/`DELETE`) and object-read (`GET /.../id`) endpoint** via `AuthMatrix`.
5. **Injection & SSRF Verification (`verify_sqli`, `verify_timing`, `oob_probe`, `sqlmap`, `dalfox`):**
   - Avoid blind curl loops; use `batch_probe` / `verify_sqli` / `verify_timing` / `oob_probe` first, then escalate confirmed SQLi leads to `sqlmap --batch --proxy="${HTTP_PROXY}"` (respecting program rules and non-destructive flags).
6. **Concurrency & State Abuse (`RaceHTTP`):**
   - Run `RaceHTTP` against invite, coupon, OTP verification, balance/transfer, vote, and quota-enforcing endpoints.

---

## 3. False-Positive & Safety Gates

- Never inflate severity without demonstrated impact (e.g., missing security header is `info`/`low`, never `high`).
- Every reported High/Critical vulnerability MUST cite exact captured HTTP `exchange_id`s (`bind_finding_traffic`) or command/file artifacts (`record_fact`).
- Respect rate limits (`-rl`), avoid `dos`/`destructive` templates without explicit operator authorization, and never exfiltrate real customer data beyond the minimum proof required.
