import { NextResponse } from "next/server";
import { apiBaseUrl } from "@/lib/customer-session";
export async function POST(request: Request) {
 let body:unknown; try{body=await request.json();}catch{return NextResponse.json({error:"Invalid request."},{status:400});}
 try{const upstream=await fetch(apiBaseUrl+"/api/auth/customer/forgot-password",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store"});const data=await upstream.json().catch(()=>({}));return NextResponse.json(data,{status:upstream.status});}
 catch{return NextResponse.json({error:"Unable to connect to the PYNX API."},{status:503});}
}
