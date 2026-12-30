import { NextResponse } from "next/server";
import { CONTACT_EMAIL, contactMailto, storeContact, validateContact } from "@/lib/contact";

export async function POST(req:Request) {
  let body:unknown;
  try { body=await req.json(); } catch {
    return NextResponse.json({ok:false,error:"Send the form as JSON."},{status:400});
  }
  const {value,errors}=validateContact((body??{}) as Record<string,unknown>);
  if(!value) return NextResponse.json({ok:false,errors},{status:422});
  const record=storeContact(value);
  return NextResponse.json({
    ok:true,
    id:record.id,
    receivedAt:record.receivedAt,
    stored:"server-instance",
    note:`Stored by the app (${record.id}). For durable delivery to ${CONTACT_EMAIL}, open the pre-filled email draft and press send.`,
    mailto:contactMailto(value),
  },{status:201});
}
