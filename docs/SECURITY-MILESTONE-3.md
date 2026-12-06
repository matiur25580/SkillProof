# Security baseline — Milestone 3 credential lifecycle

- Credential reads/writes are scoped to the active organization membership resolved server-side by the authentication middleware.
- Issuance and revocation are limited to owner/admin/issuer/registrar; viewer is read-only.
- Serial numbers are unique per organization. Queries include organization scope; public token lookup uses a 256-bit random bearer token and stores only its SHA-256 hash.
- Public verification responses exclude learner references and identity fields. The raw verification token is returned only once at issuance.
- Revocation is a one-way status transition from issued to revoked and records actor, time, reason and an organization-scoped audit event.
- Use opaque non-identifying learner references only. Do not store learner names, email, birth dates, government IDs, identity documents or private qualification evidence in this milestone.

Limitations: the public token is a bearer disclosure link, not a cryptographic signature. Verification depends on the SkillProof database and does not independently establish issuer accreditation, learner identity or award correctness. No learner consent/sharing workflow, selective disclosure, cryptographic signing, key management, external registry, rate limiting or immutable audit ledger is included. Audit events are append-oriented by application convention, not tamper-proof. Use synthetic data only.
