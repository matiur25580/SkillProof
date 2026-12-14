# Security baseline — current implementation

## Implemented controls

- Helmet security headers, explicit CORS origin, 32 KB strict JSON body limit and disabled Express fingerprint.
- Zod environment and request validation; structured logging with sensitive-field redaction.
- Scrypt password hashing with per-password salts.
- HMAC-SHA256 short-lived access tokens; active user and refresh-session checks on authenticated requests.
- Opaque refresh tokens stored as hashes, atomic rotation and logout revocation; HttpOnly SameSite=Strict cookie.
- Server-side active membership and organization status checks for tenant access; role-based authorization.
- Tenant-scoped credential queries, organization-unique serials, opaque verification bearer tokens stored only as SHA-256 hashes.
- Public verification response excludes learner reference and identity; analytics events are privacy-minimal.
- Organization-scoped application audit events for supported credential and membership actions.
- Credential issuance and revocation update their credential state and append the corresponding audit event in one MongoDB transaction; concurrent revocation attempts have a single winner.

## Important limitations and deployment requirements

Access tokens are bearer credentials; use TLS. Configure a unique high-entropy `AUTH_TOKEN_SECRET` for every environment and plan key rotation. The refresh cookie is SameSite=Strict and designed for same-site deployment; cross-site use requires explicit CSRF design and cookie review.

Not implemented: rate limiting, MFA/SSO, password reset, invitation delivery, account lockout, refresh-token family replay detection, issuer accreditation, cryptographic credential signing/proof verification, learner consent/share, evidence upload, independently immutable audit storage or independent security assessment. Organization creation uses compensating cleanup rather than a database transaction. Audit records are append-oriented by application convention, not tamper-proof.

Use synthetic data only. Do not submit real learner records, identity documents or private qualification evidence before privacy, retention and security controls are reviewed.

## Milestone 4 analytics boundaries

- Analytics require authenticated active organization membership and are filtered by server-resolved tenant ID.
- Event documents contain organization ID, credential ID, outcome and timestamp; no token, token hash, learner reference, IP address or user-agent is included.
- Unknown verification attempts are not retained.
- Reporting is paginated and bounded to a maximum 90-day window.
- Counts represent recorded verification checks, not unique people or proof of credential validity beyond the application's current status model.


## Transaction requirements for credential lifecycle
Credential issuance and revocation require MongoDB replica-set or sharded-cluster transaction support. Docker Compose and CI initialize a single-node replica set for local development and integration tests. A standalone MongoDB server is not sufficient for these transactional operations. The audit collection remains application-level append-oriented and is not tamper-proof.
