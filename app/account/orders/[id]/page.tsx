import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import CustomerOrderDetails from "@/components/account/CustomerOrderDetails";

const apiBaseUrl=(process.env.PYNX_API_URL??"http://localhost:8080").replace(/\/$/,"");
export default async function CustomerOrderPage({params}:{params:Promise<{id:string}>}){
 const token=(await cookies()).get("pynx_customer_session")?.value;
 if(!token)redirect("/account");
 const {id}=await params;
 let response:Response;
 try{response=await fetch(apiBaseUrl+"/api/auth/customer/orders/"+encodeURIComponent(id),{headers:{Authorization:`Bearer ${token}`},cache:"no-store"});}
 catch{return <main className="mx-auto max-w-3xl px-6 py-16"><h1 className="text-2xl font-bold">Order details unavailable</h1><p className="mt-2 text-gray-600">We couldn’t reach the account service. Please try again in a moment.</p></main>;}
 if(response.status===404)notFound();
 if(response.status===401)redirect("/account");
 if(!response.ok)return <main className="mx-auto max-w-3xl px-6 py-16"><h1 className="text-2xl font-bold">Order details unavailable</h1><p className="mt-2 text-gray-600">Please refresh the page or try again later.</p></main>;
 const order=await response.json();
 return <CustomerOrderDetails order={order}/>;
}
