// Core feature: Netlify AI Gateway. The OpenAI SDK is instantiated with NO
// arguments — Netlify injects OPENAI_API_KEY + OPENAI_BASE_URL at runtime,
// so there is no provider account and no key to manage.
import OpenAI from "openai";

export const config = { path: "/api/generate" };
const json = (obj, status=200) => new Response(JSON.stringify(obj), {status, headers:{"content-type":"application/json","cache-control":"no-store"}});

function fallback(b){
  const wins=(b.wins||"").split("\n").filter(Boolean), lessons=(b.lessons||"").split("\n").filter(Boolean);
  return {archetype:"The Quiet Builder", headline:"A year of showing up",
    story:`${b.name||"You"} spent 2026 ${b.role?("as "+b.role+" "):""}collecting ${wins.length} win(s) worth itemising and ${lessons.length} lesson(s) worth keeping. The receipt does not lie: effort was spent, growth was earned.`,
    lineItems:[...wins.map(w=>({label:w,value:"priceless"})),...lessons.map(l=>({label:"Lesson: "+l,value:"paid in full"}))].slice(0,8),
    verdict:"Balance due: none. You already paid with the hard days.", source:"local"};
}

export default async (req) => {
  if (req.method !== "POST") return json({error:"POST only"},405);
  let body; try{ body = await req.json(); }catch{ return json({error:"bad json"},400); }
  if (!String(body.wins||"").trim()) return json({error:"add at least one win"},400);
  try{
    const client = new OpenAI(); // AI Gateway injects credentials
    const completion = await client.chat.completions.create({
      model:"gpt-4o-mini", temperature:0.8, max_tokens:1000,
      response_format:{type:"json_object"},
      messages:[
        {role:"system",content:"You write a witty, warm year-in-review as an itemised receipt. Reply ONLY with JSON: {archetype:string (e.g. 'The Relentless Shipper'), headline:string (max 8 words), story:string (3-4 sentences, second person, specific to their inputs, no cliches), lineItems:[{label:string,value:string}] (5-8 items mixing wins, lessons and stats, values playful like 'priceless','paid in full','+40 XP'), verdict:string (one closing line in receipt language)}. Invent no facts beyond inputs."},
        {role:"user",content:JSON.stringify(body).slice(0,5000)}
      ]});
    const parsed = JSON.parse(completion.choices[0].message.content);
    if(!Array.isArray(parsed.lineItems)) parsed.lineItems=[];
    return json({...parsed, source:"ai"});
  }catch(e){ return json(fallback(body)); }
};
