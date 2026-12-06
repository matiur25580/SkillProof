# API reference — Milestone 2

All routes are prefixed with `/api/v1`. JSON errors use `{ error: { code, message } }`. Protected routes require `Authorization: Bearer <access-token>`. Refresh credentials are carried in an HttpOnly SameSite=Strict cookie scoped to `/api/v1/auth`.

## Authentication
- `POST /auth/register` — body: `name,email,password,organizationName,organizationSlug,organizationType?`; creates an account, organization and owner membership.
- `POST /auth/login` — body: `email,password`; returns access token and accessible organizations.
- `POST /auth/refresh` — atomically rotates the refresh cookie and returns a new 15-minute access token.
- `POST /auth/logout` — revokes the current refresh session and clears its cookie.
- `GET /auth/me` — current account and active organization memberships.

## Organization and membership
- `GET /organizations` — current user's active organizations.
- `GET /organizations/:organizationId/members` — requires active membership; returns active team members.
- `POST /organizations/:organizationId/members` — owner/admin only; body: `email,role`; user must already have an account. Roles: admin, issuer, registrar, viewer.
- `PATCH /organizations/:organizationId/members/:membershipId` — owner/admin only; updates role and/or active/suspended status. Owner and own membership are protected.
- `GET /organizations/:organizationId/audit-events` — owner/admin only; latest 100 organization-scoped events.

The organization ID in a route or `X-Organization-Id` header is only a selector. The API verifies an active membership for the authenticated user on every tenant-scoped request. No client-supplied role is trusted.


## Credential lifecycle — Milestone 3
- `GET /organizations/:organizationId/credentials?page=&limit=&status=&q=&learnerReference=` — tenant-scoped, paginated registry; all active organization roles can read.
- `POST /organizations/:organizationId/credentials` — owner/admin/issuer/registrar; body: `serialNumber,learnerReference,credentialTitle,credentialType`, optional `description,skills,criteria,issuedAt,expiresAt`. Returns a one-time verification token.
- `GET /organizations/:organizationId/credentials/:credentialId` — tenant-scoped credential detail.
- `POST /organizations/:organizationId/credentials/:credentialId/revoke` — owner/admin/issuer/registrar; body: `reason`.
- `GET /credentials/verify/:token` — public lookup; returns minimal credential metadata and valid/revoked/expired status without learner identity or reference.

Credential serial numbers are unique within an organization. The raw verification token is returned once and is not stored. Public verification tokens are bearer secrets and should be distributed only through intended channels.

## Health
- `GET /health/live`
- `GET /health/ready`
- `GET /api/v1/platform`

## Not yet available
Credential issuance, credential verification, credential revocation, learner consent/share, external issuer registry, cryptographic signing and evidence upload are not implemented in Milestone 2.


## Verification analytics — Milestone 4
- `GET /organizations/:organizationId/verification-events?page=1&limit=25&outcome=valid&from=&to=` — authenticated active organization members; paginated event history and outcome counts. Defaults to the previous 30 days and rejects ranges longer than 90 days.
- A public `GET /credentials/verify/:token` request that matches an existing credential records a minimal event with outcome `valid`, `expired` or `revoked`. Unknown token attempts are not retained.
