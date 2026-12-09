import{Schema,model,models,type Model}from"mongoose";
const schema=new Schema({
 organizationId:{type:Schema.Types.ObjectId,ref:"Organization",required:true,index:true},
 serialNumber:{type:String,required:true,trim:true,uppercase:true,maxlength:64},
 learnerReference:{type:String,required:true,trim:true,maxlength:120},
 credentialTitle:{type:String,required:true,trim:true,maxlength:180},
 credentialType:{type:String,enum:["certificate","diploma","degree","micro_credential","badge"],required:true},
 description:{type:String,trim:true,default:"",maxlength:1000},
 skills:{type:[{type:String,trim:true,maxlength:80}],default:[],validate:{validator:(v:string[])=>v.length<=20,message:"At most 20 skills are allowed"}},
 criteria:{type:String,trim:true,default:"",maxlength:2000},
 issuedAt:{type:Date,required:true},
 expiresAt:{type:Date,default:null},
 status:{type:String,enum:["issued","revoked"],default:"issued",index:true},
 verificationTokenHash:{type:String,required:true,select:false,unique:true},
 issuedBy:{type:Schema.Types.ObjectId,ref:"User",required:true},
 revokedAt:{type:Date,default:null},
 revokedBy:{type:Schema.Types.ObjectId,ref:"User",default:null},
 revocationReason:{type:String,default:"",maxlength:500}
},{timestamps:true,versionKey:false});
schema.index({organizationId:1,serialNumber:1},{unique:true});
schema.index({organizationId:1,learnerReference:1,issuedAt:-1});
schema.index({organizationId:1,status:1,issuedAt:-1});
export const Credential=((models.Credential as unknown as Model<any>|undefined)??model<any>("Credential",schema)) as unknown as Model<any>;
