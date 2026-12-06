# API reference — Milestone 3 credentials

All routes are prefixed with `/api/v1`. Tenant routes require a bearer access token and an active membership in the organization named in the route. The organization identifier is a selector only.

## Credential registry
- `GET /organizations/:organizationId/credentials?page=1&limit=25&status=issued&q=` — owner/admin/issuer/registrar/viewer; tenant-scoped, paginated search by serial, title or opaque learner reference.
- `POST /organizations/:organizationId/credentials` — owner/admin/issuer/registrar; issue a credential. Body: `serialNumber, learnerReference, credentialTitle, credentialType, description?, skills?, criteria?, issuedAt?, expiresAt?`. Serial numbers are unique within an organization. Learner references must be opaque, non-identifying values; do not submit names, email addresses, government identifiers or student numbers.
- `GET /organizations/:organizationId/credentials/:credentialId` — active tenant members; returns a single organization-scoped credential.
- `POST /organizations/:organizationId/credentials/:credentialId/revoke` — owner/admin/issuer/registrar; body: `reason`; issued credentials can be revoked once, with actor/time/reason captured and an audit event emitted.

## Public verification
- `GET /credentials/verify/:token` — no login required. The random token is returned once at issuance and only its SHA-256 hash is stored. Response shows issuer, credential title/type, serial number, award details, dates and valid/expired/revoked status. It never returns the learner reference or learner identity. Treat the token as a bearer disclosure link; distribute only with appropriate authorization.

Public verification proves only that a matching record exists in this SkillProof database and is currently marked issued/not expired. It is not a cryptographic signature, independent issuer accreditation, proof of learner identity, or guarantee that the underlying award decision was correct.
