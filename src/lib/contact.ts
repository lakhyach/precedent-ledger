export const CONTACT_EMAIL = "lakhya.support@gmail.com";
export const CONTACT_KINDS = ["CA firm","Freelancer / studio","Finance team","ContextCon judge","Other"] as const;
export const CONTACT_TIERS = ["Pilot — one workspace","Studio — monthly","Firm — custom","Just exploring"] as const;

export interface ContactInput { name:string; email:string; kind:string; tier:string; fact:string; website?:string }
export interface ContactRecord extends ContactInput { id:string; receivedAt:string }

export function validateContact(input:Partial<ContactInput>):{value?:ContactInput;errors:Record<string,string>} {
  const value:ContactInput={
    name:String(input.name??"").trim(),
    email:String(input.email??"").trim().toLowerCase(),
    kind:String(input.kind??"").trim(),
    tier:String(input.tier??"").trim(),
    fact:String(input.fact??"").trim(),
    website:String(input.website??"").trim(),
  };
  const errors:Record<string,string>={};
  if(value.name.length<2||value.name.length>100) errors.name="Enter your name (2–100 characters).";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.email)||value.email.length>200) errors.email="Enter a valid work email.";
  if(!(CONTACT_KINDS as readonly string[]).includes(value.kind)) errors.kind="Choose who you are.";
  if(!(CONTACT_TIERS as readonly string[]).includes(value.tier)) errors.tier="Choose what you are interested in.";
  if(value.fact.length<20||value.fact.length>2000) errors.fact="Describe the fact in 20–2,000 characters.";
  if(value.website) errors.website="Spam check failed.";
  return Object.keys(errors).length?{errors}:{value,errors};
}

export function contactMailto(v:ContactInput):string {
  const subject=`Precedent Ledger enquiry — ${v.tier}`;
  const body=[`Name: ${v.name}`,`Email: ${v.email}`,`I am a: ${v.kind}`,`Interested in: ${v.tier}`,"","The fact my agents keep getting wrong:",v.fact].join("\n");
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Process-local store. Honest scope: survives while the server instance
 *  lives; the mailto draft is the durable delivery path to the inbox. */
const g=globalThis as typeof globalThis & {__plContacts?:ContactRecord[]};
export function storeContact(v:ContactInput):ContactRecord {
  g.__plContacts??=[];
  const record:ContactRecord={...v,id:`MSG-${Date.now().toString(36).toUpperCase()}`,receivedAt:new Date().toISOString()};
  g.__plContacts.push(record);
  if(g.__plContacts.length>500) g.__plContacts.splice(0,g.__plContacts.length-500);
  return record;
}
export function storedContactCount():number { return g.__plContacts?.length??0; }
