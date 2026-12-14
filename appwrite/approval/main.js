module.exports = async ({req,res,error})=>{
 const endpoint="https://fra.cloud.appwrite.io/v1",project="6b1fe6e6001f2168cd4c",team="cp-members";
 const key=req.headers["x-appwrite-key"],jwt=req.headers["x-appwrite-user-jwt"];
 const call=async(path,method="GET",body=null,asUser=false)=>{
  const headers={"X-Appwrite-Project":project,"Content-Type":"application/json"};
  if(asUser)headers["X-Appwrite-JWT"]=jwt;else headers["X-Appwrite-Key"]=key;
  const r=await fetch(endpoint+path,{method,headers,...(body===null?{}:{body:JSON.stringify(body)})});
  if(!r.ok){const e=new Error("Appwrite API "+r.status);e.status=r.status;throw e}
  if(r.status===204)return null;return r.json();
 };
 const query=(attribute,value)=>JSON.stringify({method:"equal",attribute,values:[value]});
 const limit=JSON.stringify({method:"limit",values:[100]});
 const path=(base,queries)=>base+"?"+new URLSearchParams(queries.map(q=>["queries[]",q])).toString();
 try{
  if(req.method!=="POST"||!jwt||!key)return res.json({ok:false,error:"Neautorizované."},403);
  const me=await call("/account","GET",null,true);
  const base="/teams/"+team+"/memberships";
  const mine=await call(path(base,[query("userId",me.$id)]));
  if(!mine.memberships.some(m=>m.confirm&&m.roles.includes("owner")))return res.json({ok:false,error:"Prístup má len správca."},403);
  const b=req.bodyJson||{};
  if(b.action==="list"){
   const users=await call(path("/users",[limit]));
   const members=await call(path(base,[limit]));
   const known=new Map(members.memberships.map(m=>[m.userId,m]));
   return res.json({ok:true,truncated:users.total>users.users.length||members.total>members.memberships.length,users:users.users.filter(u=>u.status&&u.email&&!known.get(u.$id)?.confirm).map(u=>({id:u.$id,name:u.name,email:u.email,pending:!!known.get(u.$id)}))});
  }
  if(b.action==="approve"&&typeof b.userId==="string"&&/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/.test(b.userId)){
   const u=await call("/users/"+encodeURIComponent(b.userId));
   if(!u.status||!u.email)return res.json({ok:false,error:"Účet nie je aktívny."},400);
   const ms=await call(path(base,[query("userId",u.$id)]));
   const confirmed=ms.memberships.find(m=>m.confirm);
   if(confirmed)return res.json({ok:true,already:true});
   for(const m of ms.memberships)await call(base+"/"+encodeURIComponent(m.$id),"DELETE");
   await call(base,"POST",{userId:u.$id,roles:["member"]});
   return res.json({ok:true});
  }
  return res.json({ok:false,error:"Neplatná požiadavka."},400);
 }catch(e){error("Approval request failed: "+(e.status||"internal"));return res.json({ok:false,error:"Operáciu sa nepodarilo dokončiť."},500)}
};
