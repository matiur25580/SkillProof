import{describe,expect,it}from"vitest";import request from"supertest";import{app}from"../src/app.js";
describe("credential lifecycle access boundaries",()=>{
 it("requires authentication before listing tenant credentials",async()=>{const r=await request(app).get("/api/v1/organizations/507f1f77bcf86cd799439011/credentials");expect(r.status).toBe(401);});
 it("requires authentication before issuing a credential",async()=>{const r=await request(app).post("/api/v1/organizations/507f1f77bcf86cd799439011/credentials").send({serialNumber:"SP-2026-1",learnerReference:"learner-ref-123",credentialTitle:"Data Analytics",credentialType:"certificate"});expect(r.status).toBe(401);});
 it("requires authentication before revocation",async()=>{const r=await request(app).post("/api/v1/organizations/507f1f77bcf86cd799439011/credentials/507f1f77bcf86cd799439012/revoke").send({reason:"Award issued in error"});expect(r.status).toBe(401);});
 it("does not reveal whether malformed public verification tokens exist",async()=>{const r=await request(app).get("/api/v1/credentials/verify/invalid");expect(r.status).toBe(404);expect(r.body.error.code).toBe("CREDENTIAL_NOT_FOUND");});
});
