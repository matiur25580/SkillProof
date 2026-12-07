# Security test matrix — SkillProof

This matrix records automated regression coverage and assurance gaps. A passing test suite is not a penetration test or independent security certification.

| Priority | Control / threat | Current automated coverage | Remaining assurance |
|---|---|---|---|
| P0 | Protected routes reject requests without credentials | HTTP tests cover profile, organization, membership, audit, credential registry/detail/issue/revoke and analytics endpoints | Add authenticated cross-tenant fixtures to prove no data leakage under database-backed integration tests |
| P0 | Invalid bearer credentials are rejected | Malformed bearer token receives 401 | Add expired, revoked-session and inactive-user integration cases |
| P0 | Tenant authority is server-derived | Middleware looks up active membership and organization; route selector/header alone is not authority | Add two-tenant integration tests for read/write isolation and forged organization header |
| P0 | Role authorization | Role middleware protects issuer/admin operations | Add positive/negative role matrix using persisted memberships |
| P1 | Refresh session lifecycle | Unit tests cover token integrity/expiry; route contract documents rotation and revocation | Add database-backed rotation race, replay and logout tests |
| P1 | Credential secrecy | Tests cover malformed public token not-found behavior; implementation stores token hash and excludes learner reference from public response | Add issuance-to-verification integration test and response schema assertions |
| P1 | Input and resource bounds | Zod schemas, 32 KB JSON limit, bounded pagination and 90-day analytics range | Add systematic boundary/fuzz tests and rate limiting |
| P1 | Audit and analytics privacy | Event schema/queries are tenant-scoped and minimal | Add schema-level assertions and retention/deletion policy review |
| P2 | Browser/session hardening | Helmet, explicit CORS and HttpOnly SameSite=Strict cookie | Review CSP, CSRF requirements, cookie settings and deployment topology |
| P2 | Operational resilience | Liveness/readiness endpoints and CI build/test gates | Add dependency outage, backup/restore, alerting and recovery exercises |

## Test commands

- `npm run typecheck`
- `npm test`
- `npm run build`

Database-dependent authorization and tenant-isolation checks must run against an isolated test database; do not substitute mocks for production authorization guarantees.


## Verification timestamp consistency

Public credential verification captures one check timestamp and uses it for expiry evaluation, the persisted verification event and the response. Boundary tests cover exact expiry, immediately-before-expiry, revoked precedence and credentials without expiry. This is a point-in-time status check; it does not provide a distributed transaction spanning a concurrent revocation and the HTTP response.
