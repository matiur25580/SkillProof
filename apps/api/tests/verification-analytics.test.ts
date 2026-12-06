import{describe,expect,it}from"vitest";import request from"supertest";import{app}from"../src/app.js";
describe("verification analytics access boundaries",()=>{
 it("requires authentication for organization verification history",async()=>{const r=await request(app).get("/api/v1/organizations/507f1f77bcf86cd799439011/verification-events");expect(r.status).toBe(401);});
 it("requires authentication before applying reporting filters",async()=>{const r=await request(app).get("/api/v1/organizations/507f1f77bcf86cd799439011/verification-events?outcome=valid");expect(r.status).toBe(401);});
 it("does not expose verification history through an unknown organization selector",async()=>{const r=await request(app).get("/api/v1/organizations/507f1f77bcf86cd799439011/verification-events").set("Authorization","Bearer invalid");expect(r.status).toBe(401);});
});
