# Security baseline — Milestones 1 and 2

Implemented: Helmet, explicit CORS origin, 32 KB JSON body limit, disabled Express fingerprint, Zod environment validation, Pino redaction, scrypt password hashing with random salts, HMAC-SHA256 short-lived access tokens, random opaque refresh tokens persisted as HMAC hashes, atomic refresh rotation, HttpOnly SameSite=Strict refresh cookie, session revocation, active user/session checks, server-side tenant membership checks, role authorization, unique membership index and organization-scoped audit events.

Important boundaries: access tokens are bearer credentials; use TLS. Configure a unique high-entropy AUTH_TOKEN_SECRET in every environment and plan key rotation. The current refresh cookie uses SameSite=Strict and the API is designed for a same-site deployment; a cross-site deployment requires an explicit CSRF strategy and cookie review. There is no rate limiting, MFA/SSO, password reset, invitation delivery, account lockout, independent security assessment, credential signing or cryptographic verification. Refresh token replay is rejected after rotation, but family-wide replay detection is not implemented. Organization creation cleanup is compensating logic, not transactional. Audit records are append-oriented, not tamper-proof.

Use synthetic data only. Do not submit real identity documents, government identifiers, learner records or private qualification evidence until the necessary privacy, retention and security controls are reviewed.


## Milestone 4 verification analytics controls
- Verification analytics are tenant-scoped and require a current authenticated organization membership; organization IDs are selectors, not authority.
- Events store only organization ID, credential ID, outcome and timestamp. No verification token, token hash, learner reference, IP address or user-agent is stored in the analytics record.
- Unknown token attempts are not logged. Reporting is paginated and date-bounded to 90 days.
- Counts represent recorded verification checks, not unique people, and do not prove issuer accreditation, learner identity or award correctness.
