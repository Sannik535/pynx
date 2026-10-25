import { NextResponse } from "next/server";
import { apiBaseUrl, clearCustomerCookie, customerToken } from "@/lib/customer-session";
export async function PUT(request: Request) {
 const token=await customerToken(); if(!token)return NextResponse.json({error:"Please sign in."},{status:401});
 let body:unknown; try{body=await request.json();}catch{return NextResponse.json({error:"Invalid request."},{status:400});}
 try{const upstream=await fetch(apiBaseUrl+"/api/auth/customer/profile",{method:"PUT",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store"});const data=await upstream.json().catch(()=>({}));const response=NextResponse.json(data,{status:upstream.status});if(upstream.status===401)clearCustomerCookie(response);return response;}catch{return NextResponse.json({error:"Unable to connect to the PYNX API."},{status:503});}
}
