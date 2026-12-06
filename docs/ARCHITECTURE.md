# SkillProof architecture

## Runtime
- React 19, TypeScript and Vite web client.
- Node.js 22, Express 5 and TypeScript API.
- MongoDB/Mongoose persistence.
- Zod environment and request validation; Pino structured logging with identity/credential redaction.

## Milestone 2 domain boundaries
- User: normalized unique email, display name, scrypt password hash and account status.
- Organization: issuer/institution/employer tenant, unique slug and lifecycle status.
- Membership: organization-user relationship, role and active/suspended state; unique compound index.
- RefreshSession: hashed opaque refresh token, expiry, revocation and rotation counter.
- AuditEvent: organization-scoped actor/action/target metadata, append-oriented in application code.

## Authentication lifecycle
Registration provisions user, organization and owner membership with compensating cleanup if a later write fails. Passwords use scrypt with per-password random salt. Access tokens are short-lived HMAC-SHA256 signed tokens. Refresh secrets are random opaque values; only HMAC hashes are persisted. Refresh rotation atomically matches the prior token hash and replaces it. The refresh secret is an HttpOnly SameSite=Strict cookie; the browser keeps access tokens in memory and refreshes after reload.

## Tenant authorization
Authenticated identity comes from the verified access token and active server-side session. Tenant selection comes from a route parameter or X-Organization-Id selector, but authorization is established only by a fresh active membership lookup and active organization check. The selected role is checked by route middleware. Never accept a user ID, role or tenant ID in a request body as proof of authority.

## Planned later boundaries
Credential definitions/issuance, subject consent, verifiable presentation, evidence references, expiry/revocation, cryptographic signing/key management and external issuer trust registries are not implemented here. A stored claim is not, by itself, proof of a real-world qualification.

## Credential issuance and verification — Milestone 3
- Credential records are organization-scoped and carry a per-organization unique serial number, opaque learner reference, award metadata, issue/expiry dates, status and issuer attribution.
- Authenticated tenant APIs use the existing requireAuth + requireOrganization + role middleware; organization IDs are selectors and never authority.
- Public verification resolves a random 256-bit token by SHA-256 hash and returns issuer/award metadata without learner identifiers.
- Revocation is a one-way issued-to-revoked transition and records an organization-scoped audit event.


## Verification analytics and governance — Milestone 4
- A successful public token match creates a `VerificationEvent` containing only organizationId, credentialId, outcome and checkedAt.
- Unknown tokens are not logged because they cannot be safely attributed to an organization. No raw token, token hash, learner reference, IP address or user-agent is persisted in analytics.
- Organization verification history is protected by authenticated membership and role middleware, bounded to a 90-day query window, paginated and grouped by valid/expired/revoked outcome.
- Analytics represent recorded checks, not unique verifiers or real-world award authenticity.
