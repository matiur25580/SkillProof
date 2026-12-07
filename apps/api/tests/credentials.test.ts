import{describe,expect,it}from"vitest";import request from"supertest";import{app}from"../src/app.js";import{credentialVerificationOutcome}from"../src/routes/credentials.js";
describe("credential lifecycle access boundaries",()=>{
 it("requires authentication before listing tenant credentials",async()=>{const r=await request(app).get("/api/v1/organizations/507f1f77bcf86cd799439011/credentials");expect(r.status).toBe(401);});
 it("requires authentication before issuing a credential",async()=>{const r=await request(app).post("/api/v1/organizations/507f1f77bcf86cd799439011/credentials").send({serialNumber:"SP-2026-1",learnerReference:"learner-ref-123",credentialTitle:"Data Analytics",credentialType:"certificate"});expect(r.status).toBe(401);});
 it("requires authentication before revocation",async()=>{const r=await request(app).post("/api/v1/organizations/507f1f77bcf86cd799439011/credentials/507f1f77bcf86cd799439012/revoke").send({reason:"Award issued in error"});expect(r.status).toBe(401);});
 it("does not reveal whether malformed public verification tokens exist",async()=>{const r=await request(app).get("/api/v1/credentials/verify/invalid");expect(r.status).toBe(404);expect(r.body.error.code).toBe("CREDENTIAL_NOT_FOUND");});
});

describe("credential verification time consistency",()=>{
 const expiresAt=new Date("2026-12-07T12:00:00.000Z");
 it("treats a credential as expired at the exact expiry instant",()=>{
  expect(credentialVerificationOutcome("issued",expiresAt,new Date("2026-12-07T12:00:00.000Z"))).toBe("expired");
 });
 it("treats a credential as valid immediately before expiry",()=>{
  expect(credentialVerificationOutcome("issued",expiresAt,new Date("2026-12-07T11:59:59.999Z"))).toBe("valid");
 });
 it("gives revocation precedence over expiry",()=>{
  expect(credentialVerificationOutcome("revoked",expiresAt,new Date("2026-12-08T00:00:00.000Z"))).toBe("revoked");
 });
 it("keeps credentials without an expiry valid until revoked",()=>{
  expect(credentialVerificationOutcome("issued",null,new Date("2026-12-08T00:00:00.000Z"))).toBe("valid");
 });
});
