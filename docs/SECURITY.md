# Security baseline — Milestones 1 and 2

Implemented: Helmet, explicit CORS origin, 32 KB JSON body limit, disabled Express fingerprint, Zod environment validation, Pino redaction, scrypt password hashing with random salts, HMAC-SHA256 short-lived access tokens, random opaque refresh tokens persisted as HMAC hashes, atomic refresh rotation, HttpOnly SameSite=Strict refresh cookie, session revocation, active user/session checks, server-side tenant membership checks, role authorization, unique membership index and organization-scoped audit events.

Important boundaries: access tokens are bearer credentials; use TLS. Configure a unique high-entropy AUTH_TOKEN_SECRET in every environment and plan key rotation. The current refresh cookie uses SameSite=Strict and the API is designed for a same-site deployment; a cross-site deployment requires an explicit CSRF strategy and cookie review. There is no rate limiting, MFA/SSO, password reset, invitation delivery, account lockout, independent security assessment, credential signing or cryptographic verification. Refresh token replay is rejected after rotation, but family-wide replay detection is not implemented. Organization creation cleanup is compensating logic, not transactional. Audit records are append-oriented, not tamper-proof.

Use synthetic data only. Do not submit real identity documents, government identifiers, learner records or private qualification evidence until the necessary privacy, retention and security controls are reviewed.

## Milestone 3 credential controls
- Tenant credential APIs require active organization membership; issuer/admin roles can issue and revoke while viewer is read-only.
- Per-organization serial uniqueness and tenant-scoped filters constrain credential records.
- Verification tokens are random bearer secrets returned once; only SHA-256 hashes are stored. Public responses omit learner reference and identity data.
- Use only opaque, non-identifying learner references. Do not store learner names, contact details, government IDs or evidence documents.
- Public verification is a database status lookup, not cryptographic signature verification or proof of identity/accreditation. Audit events remain append-oriented, not tamper-proof.
