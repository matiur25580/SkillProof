import{Router}from"express";import{z}from"zod";import{VerificationEvent}from"../models/VerificationEvent.js";import{requireAuth,requireOrganization,allowRoles}from"../middleware/auth.js";
const router=Router();
router.get("/organizations/:organizationId/verification-events",requireAuth,requireOrganization,allowRoles("owner","admin","issuer","registrar","viewer"),async(req,res,next)=>{try{
 const page=Math.max(1,Math.min(10000,Number(req.query.page)||1)),limit=Math.max(1,Math.min(100,Number(req.query.limit)||25));
 const from=req.query.from?new Date(String(req.query.from)):new Date(Date.now()-30*86400000),to=req.query.to?new Date(String(req.query.to)):new Date();
 if(!Number.isFinite(from.getTime())||!Number.isFinite(to.getTime())||from>=to||to.getTime()-from.getTime()>90*86400000){res.status(422).json({error:{code:"INVALID_DATE_RANGE",message:"Choose a valid reporting window no longer than 90 days"});return;}
 const filter:any={organizationId:req.membership!.organizationId,checkedAt:{$gte:from,$lt:to}};
 if(["valid","expired","revoked"].includes(String(req.query.outcome)))filter.outcome=String(req.query.outcome);
 const [items,total,summary]=await Promise.all([
  VerificationEvent.find(filter).sort({checkedAt:-1,_id:-1}).skip((page-1)*limit).limit(limit).select("credentialId outcome checkedAt").lean(),
  VerificationEvent.countDocuments(filter),
  VerificationEvent.aggregate([{$match:filter},{$group:{_id:"$outcome",count:{$sum:1}}}])
 ]);
 res.json({items,total,page,limit,pages:Math.ceil(total/limit),window:{from:from.toISOString(),to:to.toISOString()},summary:Object.fromEntries(["valid","expired","revoked"].map(k=>[k,summary.find((x:any)=>x._id===k)?.count??0]))});
 }catch(e){next(e);}});
export default router;
