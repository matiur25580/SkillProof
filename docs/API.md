# API reference — SkillProof Milestone 4

All endpoints are prefixed with `/api/v1`. Requests and responses use JSON unless noted. Errors use `{ error: { code, message } }`; validation errors may include an `issues` array. Protected endpoints require `Authorization: Bearer <access-token>`. Refresh credentials are sent in an HttpOnly, SameSite=Strict cookie scoped to `/api/v1/auth`.

## Authentication and sessions

| Method | Path | Access | Contract |
|---|---|---|---|
| POST | `/auth/register` | Public | Body: `name,email,password,organizationName,organizationSlug,organizationType?`; creates user, organization and owner membership; returns user, organization and access token |
| POST | `/auth/login` | Public | Body: `email,password`; returns user, accessible organizations and access token |
| POST | `/auth/refresh` | Refresh cookie | Atomically rotates refresh session; returns a new 15-minute access token |
| POST | `/auth/logout` | Public/idempotent | Revokes presented refresh session when present and clears cookie; returns 204 |
| GET | `/auth/me` | Authenticated | Returns current user and active organization memberships |

Passwords must be 12–128 characters at registration. Email is normalized to lowercase. Access tokens are short-lived bearer credentials; refresh tokens are opaque and stored as hashes.

## Organizations, membership and audit

| Method | Path | Access | Contract |
|---|---|---|---|
| GET | `/organizations` | Authenticated | Lists the current user's active organizations |
| GET | `/organizations/:organizationId/members` | Active member | Lists active organization members |
| POST | `/organizations/:organizationId/members` | Owner/admin | Body: `email,role`; roles: admin, issuer, registrar, viewer; target account must exist |
| PATCH | `/organizations/:organizationId/members/:membershipId` | Owner/admin | Partial body: `role,status`; status: active/suspended; owner and caller membership cannot be changed here |
| GET | `/organizations/:organizationId/audit-events` | Owner/admin | Returns up to 100 latest organization-scoped audit events |

The organization ID is a selector, not authority. Every tenant route resolves an active membership server-side for the authenticated user and verifies that the organization is active. Client-supplied role or organization headers never grant access.

## Credential registry and lifecycle

| Method | Path | Access | Contract |
|---|---|---|---|
| GET | `/organizations/:organizationId/credentials?page=1&limit=25&status=&q=&learnerReference=` | Active member | Paginated tenant-scoped registry; page capped at 10,000 and limit at 100; status supports issued/revoked |
| POST | `/organizations/:organizationId/credentials` | Owner/admin/issuer/registrar | Issues a credential; required: `serialNumber,learnerReference,credentialTitle,credentialType`; optional: `description,skills,criteria,issuedAt,expiresAt` |
| GET | `/organizations/:organizationId/credentials/:credentialId` | Active member | Returns one credential within the selected organization |
| POST | `/organizations/:organizationId/credentials/:credentialId/revoke` | Owner/admin/issuer/registrar | Body: `reason` (5–500 chars); one-way revocation |
| GET | `/credentials/verify/:token` | Public | Verifies a one-time opaque token and returns minimal credential metadata and valid/expired/revoked status |

Credential types: certificate, diploma, degree, micro_credential, badge. Serial numbers are unique within an organization. Credential creation and revocation are committed together with their audit events in MongoDB transactions, requiring a replica set or sharded cluster. Expiry, when supplied, must be later than issue date. Verification tokens are random bearer secrets returned once; only SHA-256 token hashes are stored. Public verification omits learner reference and identity. Unknown or malformed tokens return the same not-found contract.

## Verification analytics

| Method | Path | Access | Contract |
|---|---|---|---|
| GET | `/organizations/:organizationId/verification-events?page=1&limit=25&outcome=&from=&to=` | Active member | Paginated event history, outcome summary and effective reporting window |

The default window is the previous 30 days; explicit windows must be valid, increasing and no longer than 90 days. Outcome filter accepts valid, expired or revoked. Each recorded event contains organization, credential reference, outcome and timestamp only. Unknown token attempts are not retained.

## Platform and health

- `GET /health/live` — process liveness; no database dependency.
- `GET /health/ready` — MongoDB readiness; returns 503 while disconnected.
- `GET /api/v1/platform` — API version and implemented capability metadata.

## Operational and product boundaries

The API currently implements identity/tenant access, credential issuance and status verification, revocation, audit events and verification analytics. It does not implement cryptographic credential signatures/proofs, learner consent or share links, issuer accreditation, external issuer registry, evidence uploads, SSO/MFA, password recovery, invitation delivery, rate limiting or tamper-proof audit storage. Analytics count recorded checks, not unique people, and do not establish qualification correctness. Use synthetic data until privacy and security controls are independently reviewed.
