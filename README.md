# SkillProof

Digital credential and competency verification platform for institutions, learners and employers.

## Milestone 1 — Enterprise foundation
React 19 + TypeScript + Vite, Express 5 + TypeScript, MongoDB/Mongoose, validated configuration, structured redacted logging, baseline security middleware, health/readiness endpoints, tests, Docker and CI.

## Milestone 2 — Identity, issuer organizations and tenant access
- Organization registration with an initial owner membership; issuer, institution and employer organization types.
- Email/password authentication using Node.js scrypt password hashing.
- 15-minute HMAC-SHA256 access tokens and opaque refresh tokens stored only as hashes; refresh rotation is atomic.
- Refresh token delivered in an HttpOnly, SameSite=Strict cookie; access token held in frontend memory.
- Organization membership is looked up server-side for every tenant-scoped operation. A client-supplied organization selector never grants access.
- Roles: owner, admin, issuer, registrar and viewer; owner/admin member administration with protected owner membership.
- Organization-scoped append-oriented audit events for organization and membership changes.
- Session logout/revocation and active-session checks.


## Milestone 3 — Credential issuance and verification
- Tenant-scoped credential registry with pagination, search and status filters.
- Organization-unique serial numbers and opaque learner references; no learner name/email is required in the registry.
- Issuance and revocation restricted to owner/admin/issuer/registrar roles; viewers can read.
- 256-bit one-time verification tokens; only SHA-256 token hashes are stored.
- Public verification returns credential metadata and valid/revoked/expired status without disclosing learner reference or identity.
- Issuance and revocation append organization-scoped audit events.
- Responsive credential desk with role-aware actions and one-time verification URL copy.

## Local development
Copy `.env.example` to `.env`, replace `AUTH_TOKEN_SECRET` with a unique random value of at least 32 characters, start MongoDB, run `npm install`, then `npm run dev` and `npm run dev:web`. API: http://localhost:4000; web: http://localhost:5173.

## Security and scope boundaries
This milestone does not implement credential issuance, credential signing or cryptographic proof verification, learner consent/sharing, issuer accreditation, SSO/MFA, password recovery, invitation email delivery, rate limiting, key rotation, account lockout, independent security testing or a tamper-proof audit store. Organization creation uses compensating cleanup rather than a MongoDB transaction. Audit events are append-oriented by application convention, not tamper-proof. Use synthetic data only; do not submit real learner records or private qualification evidence.

## Milestone 3 — Credential issuance & verification
- Tenant-scoped credential registry with unique per-organization serial numbers, opaque learner references, credential type, award criteria, skills and optional expiry.
- Issuance and one-way revocation are restricted to owner/admin/issuer/registrar roles and generate organization-scoped audit events.
- Public verification uses a 256-bit random bearer token; only its SHA-256 hash is stored. The token is returned once at issuance.
- Public verification discloses credential and issuer details only; it never exposes the learner reference or learner identity.
- Issuer workspace includes credential issuance, search, status filtering, and revocation controls.
- Use opaque non-identifying learner references and synthetic data only. This is database-backed status verification, not cryptographic proof or independent issuer accreditation.


## Milestone 4 — Verification analytics & credential governance
- Public verification checks for known credentials are recorded as privacy-minimal events: organization, credential reference, outcome and timestamp only.
- Tenant-scoped verification history with pagination and outcome filtering for all active organization roles.
- Reporting summaries for valid, expired and revoked checks over a bounded 30-day default window (maximum 90 days).
- Unknown tokens are not retained; raw verification tokens, token hashes, learner references, IP addresses and user-agent values are not included in event records.
- Verification activity workspace for issuer teams.
- Metrics count recorded checks, not unique people, and do not establish independent proof of qualification.
