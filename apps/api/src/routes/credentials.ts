import mongoose from"mongoose";import{Router}from"express";import{createHash,randomBytes}from"node:crypto";import{z}from"zod";import{Credential}from"../models/Credential.js";import{Organization}from"../models/Organization.js";import{AuditEvent}from"../models/AuditEvent.js";import{requireAuth,requireOrganization,allowRoles}from"../middleware/auth.js";import{VerificationEvent}from"../models/VerificationEvent.js";
const router=Router();
const issueSchema=z.object({serialNumber:z.string().trim().min(3).max(64).regex(/^[A-Za-z0-9][A-Za-z0-9._/-]*$/),learnerReference:z.string().trim().min(3).max(120).regex(/^[A-Za-z0-9._:-]+$/),credentialTitle:z.string().trim().min(3).max(180),credentialType:z.enum(["certificate","diploma","degree","micro_credential","badge"]),description:z.string().trim().max(1000).default(""),skills:z.array(z.string().trim().min(1).max(80)).max(20).default([]),criteria:z.string().trim().max(2000).default(""),issuedAt:z.coerce.date().optional(),expiresAt:z.coerce.date().nullable().optional()}).strict();
const scope=(req:any)=>({organizationId:req.membership!.organizationId});
const tokenHash=(token:string)=>createHash("sha256").update(token).digest("hex");
export function credentialVerificationOutcome(status:string,expiresAt:Date|null|undefined,checkedAt:Date){const expired=Boolean(expiresAt&&expiresAt<=checkedAt);return status==="revoked"?"revoked":expired?"expired":"valid";}
async function audit(session:mongoose.ClientSession,req:any,action:string,id:string,metadata:Record<string,unknown>={}){await AuditEvent.create([{organizationId:req.membership!.organizationId,actorUserId:req.auth!.userId,action,targetType:"credential",targetId:id,metadata}],{session});}
router.get("/organizations/:organizationId/credentials",requireAuth,requireOrganization,allowRoles("owner","admin","issuer","registrar","viewer"),async(req,res,next)=>{try{
 const page=Math.max(1,Math.min(10000,Number(req.query.page)||1)),limit=Math.max(1,Math.min(100,Number(req.query.limit)||25));
 const filter:any={...scope(req)};if(req.query.status==="issued"||req.query.status==="revoked")filter.status=String(req.query.status);
 if(req.query.learnerReference)filter.learnerReference=String(req.query.learnerReference).slice(0,120);
 if(req.query.q){const q=String(req.query.q).slice(0,100).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");filter.$or=[{credentialTitle:{$regex:q,$options:"i"}},{serialNumber:{$regex:q,$options:"i"}},{learnerReference:{$regex:q,$options:"i"}}];}
 const [items,total]=await Promise.all([Credential.find(filter).sort({issuedAt:-1,_id:-1}).skip((page-1)*limit).limit(limit).select("-verificationTokenHash").lean(),Credential.countDocuments(filter)]);
 res.json({items,total,page,limit,pages:Math.ceil(total/limit)});
 }catch(e){next(e);}});
router.post("/organizations/:organizationId/credentials",requireAuth,requireOrganization,allowRoles("owner","admin","issuer","registrar"),async(req,res,next)=>{let session:mongoose.ClientSession|undefined;try{
 const input=issueSchema.parse(req.body),issuedAt=input.issuedAt??new Date();
 if(input.expiresAt&&input.expiresAt<=issuedAt){res.status(422).json({error:{code:"INVALID_EXPIRY",message:"Expiry must be later than the issue date"}});return;}
 const verificationToken=randomBytes(32).toString("base64url");
 let credential:any;
 session=await mongoose.startSession();
 await session.withTransaction(async()=>{
  [credential]=await Credential.create([{...input,organizationId:req.membership!.organizationId,issuedAt,verificationTokenHash:tokenHash(verificationToken),issuedBy:req.auth!.userId}],{session:session!});
  await audit(session!,req,"credential.issued",String(credential._id),{serialNumber:credential.serialNumber,credentialType:credential.credentialType});
 });
 const organization:any=await Organization.findById(req.membership!.organizationId).select("name").lean();
 res.status(201).json({credential:{id:String(credential._id),serialNumber:credential.serialNumber,learnerReference:credential.learnerReference,credentialTitle:credential.credentialTitle,credentialType:credential.credentialType,description:credential.description,skills:credential.skills,criteria:credential.criteria,issuedAt:credential.issuedAt,expiresAt:credential.expiresAt,status:credential.status},verification:{token:verificationToken,path:"/api/v1/credentials/verify/:token",issuer:organization?.name}});
 }catch(error:any){if(error?.code===11000){res.status(409).json({error:{code:"CREDENTIAL_SERIAL_EXISTS",message:"That serial number is already used in this organization"}});return;}next(error);}finally{await session?.endSession();}});
router.get("/organizations/:organizationId/credentials/:credentialId",requireAuth,requireOrganization,allowRoles("owner","admin","issuer","registrar","viewer"),async(req,res,next)=>{try{
 const credential=await Credential.findOne({_id:req.params.credentialId,...scope(req)}).select("-verificationTokenHash").lean();
 if(!credential){res.status(404).json({error:{code:"CREDENTIAL_NOT_FOUND",message:"Credential not found"}});return;}res.json({credential});
 }catch(e){next(e);}});
router.post("/organizations/:organizationId/credentials/:credentialId/revoke",requireAuth,requireOrganization,allowRoles("owner","admin","issuer","registrar"),async(req,res,next)=>{let session:mongoose.ClientSession|undefined;try{
 const input=z.object({reason:z.string().trim().min(5).max(500)}).strict().parse(req.body);
 let credential:any=null;
 session=await mongoose.startSession();
 await session.withTransaction(async()=>{
  credential=await Credential.findOneAndUpdate({_id:req.params.credentialId,...scope(req),status:"issued"},{$set:{status:"revoked",revokedAt:new Date(),revokedBy:req.auth!.userId,revocationReason:input.reason}},{new:true,runValidators:true,session:session!}).select("-verificationTokenHash");
  if(credential)await audit(session!,req,"credential.revoked",String(credential._id),{serialNumber:credential.serialNumber,reason:input.reason});
 });
 if(!credential){res.status(409).json({error:{code:"CREDENTIAL_NOT_REVOCABLE",message:"Credential is missing, outside this organization, or already revoked"}});return;}
 res.json({credential});
 }catch(e){next(e);}finally{await session?.endSession();}});
router.get("/credentials/verify/:token",async(req,res,next)=>{try{
 const token=String(req.params.token??"");if(!/^[A-Za-z0-9_-]{40,60}$/.test(token)){res.status(404).json({error:{code:"CREDENTIAL_NOT_FOUND",message:"No matching credential was found"}});return;}
 const credential:any=await Credential.findOne({verificationTokenHash:tokenHash(token)}).select("organizationId serialNumber credentialTitle credentialType description skills criteria issuedAt expiresAt status revokedAt").lean();
 if(!credential){res.status(404).json({error:{code:"CREDENTIAL_NOT_FOUND",message:"No matching credential was found"}});return;}
 const organization:any=await Organization.findOne({_id:credential.organizationId,status:"active"}).select("name").lean();
 if(!organization){res.status(404).json({error:{code:"CREDENTIAL_NOT_FOUND",message:"No matching credential was found"}});return;}
 const checkedAt=new Date();
 const outcome=credentialVerificationOutcome(credential.status,credential.expiresAt,checkedAt);
 await VerificationEvent.create({organizationId:credential.organizationId,credentialId:credential._id,outcome,checkedAt});
 res.json({verified:outcome==="valid",status:outcome,credential:{serialNumber:credential.serialNumber,title:credential.credentialTitle,type:credential.credentialType,description:credential.description,skills:credential.skills,criteria:credential.criteria,issuedAt:credential.issuedAt,expiresAt:credential.expiresAt},issuer:organization.name,checkedAt:checkedAt.toISOString(),privacy:"This public response does not disclose the learner reference or learner identity."});
 }catch(e){next(e);}});
export default router;
