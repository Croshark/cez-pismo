import { createClient } from "npm:@supabase/supabase-js@2.49.4";
const app="https://croshark.github.io/cez-pismo/";
const origin=new URL(app).origin;
const cors={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const reply=(status:number,body:object)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
Deno.serve(async (req)=>{
 if(req.headers.get("Origin")!==origin)return reply(403,{error:"Neplatný pôvod požiadavky."});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method!=="POST")return reply(405,{error:"Nepodporovaná metóda."});
 try{
  const token=req.headers.get("Authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if(!token)return reply(401,{error:"Prihlásenie je povinné."});
  const admin=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:{user},error:authError}=await admin.auth.getUser(token);
  if(authError||!user)return reply(401,{error:"Neplatná relácia."});
  const {data:member,error:roleError}=await admin.from("cp_members").select("role").eq("user_id",user.id).maybeSingle();
  if(roleError||member?.role!=="admin")return reply(403,{error:"Pozvánky môže posielať iba správca."});
  const body=await req.json(); const email=String(body.email??"").trim().toLowerCase();
  if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return reply(400,{error:"Zadaj platný e-mail."});
  const {data:exists,error:lookupError}=await admin.from("cp_members").select("user_id").eq("email",email).limit(1);
  if(lookupError)return reply(503,{error:"Databáza členov nie je dostupná."});
  if(exists?.length)return reply(409,{error:"Tento e-mail už má účet alebo pozvánku."});
  const {data,error}=await admin.auth.admin.inviteUserByEmail(email,{redirectTo:app});
  if(error||!data.user){console.error("Invite failed",error?.code);return reply(400,{error:"Pozvánku sa nepodarilo odoslať. Over SMTP, limit e-mailov alebo existujúci účet."});}
  const {error:insertError}=await admin.from("cp_members").insert({user_id:data.user.id,email,role:"member"});
  if(insertError){console.error("Membership creation failed",insertError.code);return reply(500,{error:"Pozvánka bola vytvorená, ale členstvo sa nepodarilo uložiť. Správca databázy musí účet priradiť."});}
  return reply(200,{ok:true});
 }catch(e){console.error("Unexpected invite error");return reply(500,{error:"Pozvánku sa nepodarilo spracovať."});}
});
