# SkillProof architecture — Milestone 1

## Product boundary
SkillProof is designed to support digital credential records and competency verification between credential issuers, learners and relying parties such as employers. The initial milestone establishes the application platform only; it does not yet create credentials or verify qualifications.

## Runtime
- React 19, TypeScript and Vite provide the web application shell.
- Node.js 22, Express 5 and TypeScript provide the API boundary.
- MongoDB and Mongoose are the persistence foundation.
- Zod validates environment configuration and future request boundaries.
- Pino provides structured logs with credential/identity-related redaction paths.

## Planned domain boundaries
Issuer organizations and authorized issuer users; credential definitions and issued credential records; learner-controlled sharing/consent; verification requests and outcomes; evidence references; expiry/revocation status; audit events. These are design boundaries, not implemented capabilities in this milestone.

## Trust and provenance principles
Future verification must distinguish issuer provenance, subject consent, record integrity, expiry and revocation. A database record alone is not proof of a real-world qualification. No blockchain, external institution registry, cryptographic signature infrastructure or identity provider is integrated by this foundation.
