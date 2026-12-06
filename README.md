# SkillProof

Digital credential and competency verification platform for institutions, learners and employers.

## Milestone 1 — Enterprise foundation
- React 19 + TypeScript + Vite workspace shell.
- Express 5 + TypeScript API and MongoDB/Mongoose connection bootstrap.
- Zod environment validation and Pino structured logging with credential/identity-field redaction.
- Helmet, explicit CORS, bounded JSON parsing and stable API errors.
- Liveness, database readiness and platform metadata endpoints.
- Vitest/Supertest foundation tests, Docker/Compose and GitHub Actions CI.
- Architecture and security boundary documentation.

## Local development
Copy `.env.example` to `.env`, start MongoDB, run `npm install`, then `npm run dev` and `npm run dev:web`. API: http://localhost:4000; web: http://localhost:5173.

## Explicit scope limits
This milestone does not implement authentication, multi-tenancy, issuer onboarding, credential issuance, learner consent, credential verification, revocation, cryptographic signatures, external institution integrations or audit workflows. The interface is a foundation preview, not a functioning credential registry. Use synthetic data only.
