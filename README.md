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

## Local development
Copy `.env.example` to `.env`, replace `AUTH_TOKEN_SECRET` with a unique random value of at least 32 characters, start MongoDB, run `npm install`, then `npm run dev` and `npm run dev:web`. API: http://localhost:4000; web: http://localhost:5173.

## Security and scope boundaries
This milestone does not implement credential issuance, credential signing or cryptographic proof verification, learner consent/sharing, issuer accreditation, SSO/MFA, password recovery, invitation email delivery, rate limiting, key rotation, account lockout, independent security testing or a tamper-proof audit store. Organization creation uses compensating cleanup rather than a MongoDB transaction. Audit events are append-oriented by application convention, not tamper-proof. Use synthetic data only; do not submit real learner records or private qualification evidence.
