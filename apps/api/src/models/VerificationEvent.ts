import{Schema,model,models,type Model}from"mongoose";
const schema=new Schema({
 organizationId:{type:Schema.Types.ObjectId,ref:"Organization",required:true,index:true},
 credentialId:{type:Schema.Types.ObjectId,ref:"Credential",required:true},
 outcome:{type:String,enum:["valid","expired","revoked"],required:true,index:true},
 checkedAt:{type:Date,required:true,default:Date.now,index:true}
},{versionKey:false});
schema.index({organizationId:1,checkedAt:-1});
schema.index({organizationId:1,outcome:1,checkedAt:-1});
export const VerificationEvent=((models.VerificationEvent as unknown as Model<any>|undefined)??model<any>("VerificationEvent",schema)) as unknown as Model<any>;
