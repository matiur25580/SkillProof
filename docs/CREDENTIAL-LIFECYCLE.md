# Credential issuance and verification — Milestone 3

## Organization-scoped registry
All registry endpoints require a valid bearer access token and an active membership in the organization named in the route. The organization identifier is a selector only; role and tenant authority are resolved server-side. Credential reads are available to owner, admin, issuer, registrar and viewer roles. Issue and revoke actions are limited to owner, admin, issuer and registrar.

## API
- GET /api/v1/organizations/:organizationId/credentials — paginated tenant-scoped list; supports page, limit, status, learnerReference and q filters.
- POST /api/v1/organizations/:organizationId/credentials — issue a credential. Required fields: serialNumber, learnerReference, credentialTitle and credentialType. Optional: description, skills, criteria, issuedAt and expiresAt. Serial numbers are unique within an organization.
- GET /api/v1/organizations/:organizationId/credentials/:credentialId — tenant-scoped record detail.
- POST /api/v1/organizations/:organizationId/credentials/:credentialId/revoke — revoke an issued credential with a reason.
- GET /api/v1/credentials/verify/:token — public verification by a high-entropy one-time token.

## Verification privacy
A cryptographically random 256-bit URL-safe token is generated at issuance. Only its SHA-256 hash is stored; the raw token is returned once to the authorized issuer. Public verification returns serial, title, type, issuer, issue/expiry dates and a valid/revoked/expired result. It does not return learnerReference, learner identity, email or other personal data. The token is a bearer secret: anyone who possesses it can view the public credential summary.

## Revocation and audit
Revocation is a guarded state transition from issued to revoked. The record stores revocation time, actor and reason. Issuance and revocation update credential state and append organization-scoped AuditEvent records inside the same MongoDB transaction. Concurrent revocations are guarded by the issued-state filter; only the winning transition creates an audit event. Audit storage remains application-level append-oriented and is not tamper-proof. These operations require MongoDB replica-set or sharded-cluster transaction support.

## Limitations
This milestone is a credential registry and lookup workflow, not a cryptographic credential signing or verifiable-credential proof system. It does not validate issuer accreditation, learner consent, achievement evidence, identity, or legal recognition. There is no external registry federation, learner wallet, selective disclosure, QR generation, email delivery or independent security assessment. Use synthetic learner references and credential data only.
