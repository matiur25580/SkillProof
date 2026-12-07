# SkillProof

Digital credential and competency verification platform for institutions, learners and employers.

## Implemented milestones

- **Milestone 1 — Enterprise foundation:** React 19 + TypeScript + Vite, Express 5 + TypeScript, MongoDB/Mongoose, validated configuration, structured redacted logging, baseline security middleware, health/readiness endpoints, tests, Docker and CI.
- **Milestone 2 — Identity, issuer organizations and tenant access:** organization registration, owner membership, scrypt password hashing, short-lived HMAC access tokens, hashed opaque refresh tokens with rotation/revocation, server-side tenant membership and role authorization.
- **Milestone 3 — Credential issuance and verification:** tenant-scoped credential registry, organization-unique serials, opaque learner references, role-restricted issuance/revocation and one-time public verification tokens. Public responses omit learner identity and reference.
- **Milestone 4 — Verification analytics and governance:** privacy-minimal verification event history, tenant-scoped pagination and outcome summaries over bounded reporting windows.

## Documentation

- [API reference](docs/API.md)
- [Security baseline and limitations](docs/SECURITY.md)
- [Security test matrix and assurance gaps](docs/security-test-matrix.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Credential lifecycle](docs/CREDENTIAL-LIFECYCLE.md)

## Local development

Copy `.env.example` to `.env`, replace `AUTH_TOKEN_SECRET` with a unique random value of at least 32 characters, start MongoDB, run `npm install`, then `npm run dev` and `npm run dev:web`. API: http://localhost:4000; web: http://localhost:5173.

## Security and scope boundaries

This is not cryptographic proof verification or independent issuer accreditation. SSO/MFA, password recovery, rate limiting, learner consent/share, evidence upload, tamper-proof audit storage and independent security assessment are not implemented. Organization creation uses compensating cleanup rather than a MongoDB transaction. Use synthetic data only until privacy, retention and security controls are reviewed.

## Illustrative dashboard gallery

The 12 dashboard concepts below are fictional sample-data mockups, not captured product screenshots, live metrics or proof that every pictured workflow is implemented.

![SkillProof — 12 illustrative dashboard concepts](docs/assets/dashboard-gallery.svg)

1. **Skills intelligence command center** — workflow context and operational priorities.
2. **Role and competency framework** — competency taxonomy and role mapping concept.
3. **Employee skills profiles** — skills profile and evidence overview concept.
4. **Evidence and credential register** — credential records and evidence references concept.
5. **Assessment campaign planner** — assessment scheduling concept.
6. **Reviewer evaluation workspace** — structured review concept.
7. **Skills gap analysis** — capability gap concept.
8. **Learning pathway recommendations** — development pathway concept.
9. **Certification expiry tracker** — credential expiry concept.
10. **Talent mobility opportunities** — internal mobility concept.
11. **Workforce capability analytics** — aggregate workforce insight concept.
12. **Assessment audit history** — auditable decision history concept.
