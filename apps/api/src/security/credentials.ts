import{createHmac,randomBytes,scrypt as scryptCallback,timingSafeEqual}from"node:crypto";import{promisify}from"node:util";import{env}from"../config/env.js";const scrypt=promisify(scryptCallback);const secret=env.AUTH_TOKEN_SECRET;export async function hashPassword(password:string){const salt=randomBytes(16).toString("hex");const derived=await scrypt(password,salt,64)as Buffer;return "scrypt$"+salt+"$"+derived.toString("hex");}export async function verifyPassword(password:string,stored:string){const parts=stored.split("$");if(parts.length!==3||parts[0]!=="scrypt")return false;const expected=Buffer.from(parts[2] as string,"hex");const actual=await scrypt(password,parts[1] as string,64)as Buffer;return expected.length===actual.length&&timingSafeEqual(expected,actual);}export type AccessClaims={sub:string;sid:string;iat:number;exp:number};function signature(value:string){return createHmac("sha256",secret).update(value).digest("base64url");}export function createAccessToken(userId:string,sessionId:string,now=Date.now()){const iat=Math.floor(now/1000);const payload=Buffer.from(JSON.stringify({sub:userId,sid:sessionId,iat,exp:iat+900})).toString("base64url");const input="v1."+payload;return input+"."+signature(input);}export function verifyAccessToken(token:string,now=Date.now()):AccessClaims|null{
 try{
  const parts=token.split(".");
  if(parts.length!==3||parts[0]!=="v1")return null;
  const payload=parts[1] as string,suppliedText=parts[2] as string;
  if(!payload||!suppliedText||!/^[A-Za-z0-9_-]+$/.test(payload)||!/^[A-Za-z0-9_-]+$/.test(suppliedText))return null;
  const payloadBytes=Buffer.from(payload,"base64url"),supplied=Buffer.from(suppliedText,"base64url");
  if(payloadBytes.toString("base64url")!==payload||supplied.toString("base64url")!==suppliedText)return null;
  const input=parts[0]+"."+payload;
  const expected=Buffer.from(signature(input),"base64url");
  if(expected.length!==supplied.length||!timingSafeEqual(expected,supplied))return null;
  const claims=JSON.parse(payloadBytes.toString()) as Partial<AccessClaims>;
  const nowSeconds=Math.floor(now/1000);
  if(typeof claims.sub!=="string"||!claims.sub||typeof claims.sid!=="string"||!claims.sid)return null;
  if(typeof claims.iat!=="number"||!Number.isFinite(claims.iat)||claims.iat>nowSeconds)return null;
  if(typeof claims.exp!=="number"||!Number.isFinite(claims.exp)||claims.exp<=nowSeconds||claims.exp<=claims.iat)return null;
  return claims as AccessClaims;
 }catch{return null;}
}export function createRefreshToken(){return randomBytes(48).toString("base64url");}export function hashRefreshToken(token:string){return createHmac("sha256",secret).update(token).digest("hex");}