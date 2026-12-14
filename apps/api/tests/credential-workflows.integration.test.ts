import{afterAll,beforeAll,beforeEach,describe,expect,it}from"vitest";
import mongoose from"mongoose";
import request from"supertest";
import{app}from"../src/app.js";
import{createAccessToken,createRefreshToken,hashRefreshToken}from"../src/security/credentials.js";
import{AuditEvent}from"../src/models/AuditEvent.js";import{Credential}from"../src/models/Credential.js";import{Membership}from"../src/models/Membership.js";import{Organization}from"../src/models/Organization.js";import{RefreshSession}from"../src/models/RefreshSession.js";import{User}from"../src/models/User.js";

const configuredUri=process.env.MONGODB_URI;
const mongoUri=configuredUri?.replace(/\/[^/?]+(?=\?|$)/,"/skillproof_credential_workflow_test");
const integration=mongoUri?describe:describe.skip;

integration("transactional credential and audit lifecycle",()=>{
 let organizationId:string,otherOrganizationId:string,userId:string,token:string;
 const headers=()=>({Authorization:"Bearer "+token});
 beforeAll(async()=>{await mongoose.connect(mongoUri!);});
 beforeEach(async()=>{
  await mongoose.connection.dropDatabase();
  await Promise.all(mongoose.modelNames().map(name=>mongoose.model(name).createIndexes()));
  const suffix=`${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const user=await User.create({name:"Credential Operator",email:`operator-${suffix}@example.test`,passwordHash:"synthetic"});
  const org=await Organization.create({name:"Issuer One",slug:`issuer-one-${suffix}`,createdBy:user._id});
  const other=await Organization.create({name:"Issuer Two",slug:`issuer-two-${suffix}`,createdBy:user._id});
  organizationId=String(org._id);otherOrganizationId=String(other._id);userId=String(user._id);
  await Membership.create({organizationId:org._id,userId:user._id,role:"owner",addedBy:user._id});
  const refresh=createRefreshToken();
  const session=await RefreshSession.create({userId:user._id,tokenHash:hashRefreshToken(refresh),expiresAt:new Date(Date.now()+60*60_000)});
  token=createAccessToken(userId,String(session._id));
 });
 afterAll(async()=>{await mongoose.disconnect();});

 const issueBody=(serialNumber="SP-TEST-001")=>({serialNumber,learnerReference:"learner-ref-001",credentialTitle:"Secure Systems",credentialType:"certificate",description:"Synthetic integration fixture"});
 async function issueCredential(serial="SP-TEST-001"){
  const response=await request(app).post(`/api/v1/organizations/${organizationId}/credentials`).set(headers()).send(issueBody(serial));
  expect(response.status).toBe(201);
  return response.body.credential.id as string;
 }

 it("commits credential issuance and its audit event together",async()=>{
  const response=await request(app).post(`/api/v1/organizations/${organizationId}/credentials`).set(headers()).send(issueBody());
  expect(response.status).toBe(201);
  const credentialId=response.body.credential.id;
  expect(response.body.verification.token).toMatch(/^[A-Za-z0-9_-]{40,60}$/);
  const stored=await Credential.findById(credentialId).select("+verificationTokenHash");
  expect(stored?.verificationTokenHash).toHaveLength(64);
  expect(stored?.verificationTokenHash).not.toBe(response.body.verification.token);
  expect(await AuditEvent.countDocuments({organizationId,targetType:"credential",targetId:credentialId,action:"credential.issued"})).toBe(1);
 });

 it("does not permit a credential write through a forged organization selector",async()=>{
  const response=await request(app).post(`/api/v1/organizations/${otherOrganizationId}/credentials`).set(headers()).send(issueBody("SP-OTHER-001"));
  expect(response.status).toBe(403);
  expect(await Credential.countDocuments({organizationId:otherOrganizationId})).toBe(0);
  expect(await AuditEvent.countDocuments({organizationId:otherOrganizationId})).toBe(0);
 });

 it("allows only one competing revocation and records one matching audit event",async()=>{
  const credentialId=await issueCredential();
  const revoke=()=>request(app).post(`/api/v1/organizations/${organizationId}/credentials/${credentialId}/revoke`).set(headers()).send({reason:"Credential awarded in error"});
  const responses=await Promise.all([revoke(),revoke()]);
  expect(responses.map(r=>r.status).sort()).toEqual([200,409]);
  const stored=await Credential.findById(credentialId);
  expect(stored?.status).toBe("revoked");
  expect(stored?.revocationReason).toBe("Credential awarded in error");
  expect(await AuditEvent.countDocuments({organizationId,targetType:"credential",targetId:credentialId,action:"credential.revoked"})).toBe(1);
 });

 it("does not create an audit event when a credential is not revocable",async()=>{
  const response=await request(app).post(`/api/v1/organizations/${organizationId}/credentials/507f1f77bcf86cd799439099/revoke`).set(headers()).send({reason:"Credential awarded in error"});
  expect(response.status).toBe(409);
  expect(await AuditEvent.countDocuments({organizationId,action:"credential.revoked"})).toBe(0);
 });
});
