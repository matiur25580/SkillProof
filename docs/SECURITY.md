# Security baseline — Milestone 1

Implemented baseline: Helmet security headers, explicit CORS origin, 32 KB JSON body limit, disabled Express fingerprint header, Zod environment validation, structured Pino logging and redaction for authorization/cookies/passwords/tokens/secrets/email/credential identifiers/date-of-birth fields. MongoDB connection is established before the API listens; readiness reflects connection state.

Not implemented: authentication, tenant isolation, issuer authorization, learner consent, credential signing, cryptographic verification, encryption/key management, rate limiting, audit trail, retention workflows, MFA/SSO, external issuer integrations or independent security assessment.

Use synthetic data only. Do not submit real identity documents, government identifiers, learner records or private qualification evidence until the appropriate security and privacy controls exist.
