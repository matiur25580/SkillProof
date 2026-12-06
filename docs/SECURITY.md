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

## Milestone 3 credential controls
- Credential list/detail/issue/revoke operations are scoped to the authenticated user's active organization membership; the client organization ID is only a selector.
- Read access is available to owner/admin/issuer/registrar/viewer; issue and revoke are restricted to owner/admin/issuer/registrar.
- Credential serial numbers are unique per tenant. Credential records store opaque learner references rather than requiring names or email addresses.
- Verification uses 256-bit random URL-safe tokens. Only SHA-256 token hashes are stored; public lookup discloses no learner reference, identity or contact details.
- Revocation is a guarded issued-to-revoked transition with actor, timestamp and reason; issue/revoke actions emit organization-scoped audit events.
- The public token is a bearer secret. This workflow is not cryptographic signing, accreditation validation, learner-consent management or legal proof of qualification. Audit events are not tamper-proof. Use synthetic data only.
