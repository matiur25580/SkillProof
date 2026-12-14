# Security test matrix — SkillProof

This matrix records automated regression coverage and assurance gaps. A passing test suite is not a penetration test or independent security certification.

| Priority | Control / threat | Current automated coverage | Remaining assurance |
|---|---|---|---|
| P0 | Protected routes reject requests without credentials | HTTP tests cover profile, organization, membership, audit, credential registry/detail/issue/revoke and analytics endpoints | Add authenticated cross-tenant fixtures to prove no data leakage under database-backed integration tests |
| P0 | Invalid bearer credentials are rejected | Malformed bearer token receives 401 | Add expired, revoked-session and inactive-user integration cases |
| P0 | Tenant authority is server-derived | Replica-set integration test verifies a forged organization selector cannot issue a credential or create an audit record | Expand two-tenant coverage to every resource and role |
| P0 | Role authorization | Role middleware protects issuer/admin operations | Add positive/negative role matrix using persisted memberships |
| P1 | Refresh session lifecycle | Unit tests cover token integrity/expiry; route contract documents rotation and revocation | Add database-backed rotation race, replay and logout tests |
| P1 | Credential secrecy | Replica-set integration test verifies raw verification token is returned once while only its SHA-256 hash is stored | Add full public verification response schema assertions |
| P1 | Input and resource bounds | Zod schemas, 32 KB JSON limit, bounded pagination and 90-day analytics range | Add systematic boundary/fuzz tests and rate limiting |
| P1 | Audit and analytics privacy | Replica-set tests verify credential issuance/revocation and matching audit events commit consistently, including competing revocation requests | Add broader audit tamper-resistance and retention review |
| P2 | Browser/session hardening | Helmet, explicit CORS and HttpOnly SameSite=Strict cookie | Review CSP, CSRF requirements, cookie settings and deployment topology |
| P2 | Operational resilience | Liveness/readiness endpoints and CI build/test gates | Add dependency outage, backup/restore, alerting and recovery exercises |

## Test commands

- `npm run typecheck`
- `npm test`
- `npm run build`

Database-dependent authorization and tenant-isolation checks must run against an isolated test database; do not substitute mocks for production authorization guarantees.


## Verification timestamp consistency

Public credential verification captures one check timestamp and uses it for expiry evaluation, the persisted verification event and the response. Boundary tests cover exact expiry, immediately-before-expiry, revoked precedence and credentials without expiry. This is a point-in-time status check; it does not provide a distributed transaction spanning a concurrent revocation and the HTTP response.

## Transactional credential lifecycle
- Issuance persists the credential and `credential.issued` audit event in one MongoDB transaction.
- Revocation persists the guarded `issued → revoked` transition and `credential.revoked` audit event in one MongoDB transaction.
- Concurrent revocation integration coverage expects one successful transition and one conflict, with exactly one revocation audit event.
- CI runs the integration suite against an isolated database on a single-node MongoDB replica set.
