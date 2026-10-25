import { cookies } from "next/headers";
import CustomerAuthForm from "@/components/account/CustomerAuthForm";
import CustomerDashboard from "@/components/account/CustomerDashboard";

const apiBaseUrl=(process.env.PYNX_API_URL??"http://localhost:8080").replace(/\/$/,"");
export default async function AccountPage(){
 const token=(await cookies()).get("pynx_customer_session")?.value;
 if(!token)return <CustomerAuthForm/>;
 let accountData: Parameters<typeof CustomerDashboard>[0] | null = null;
 let unavailable = false;
 try{
  const headers={Authorization:`Bearer ${token}`};
  const [profileResponse,ordersResponse]=await Promise.all([
   fetch(apiBaseUrl+"/api/auth/customer/me",{headers,cache:"no-store"}),
   fetch(apiBaseUrl+"/api/auth/customer/orders",{headers,cache:"no-store"}),
  ]);
  if(profileResponse.ok&&ordersResponse.ok){
   const [customer,orders]=await Promise.all([profileResponse.json(),ordersResponse.json()]);
   accountData={customer,orders};
  }
 }catch{unavailable=true;}
 if(unavailable)return <main className="mx-auto min-h-[60vh] max-w-xl px-6 py-16"><h1 className="text-2xl font-bold">Account temporarily unavailable</h1><p className="mt-2 text-gray-600">We couldn’t reach the account service. Please try again in a moment.</p></main>;
 if(!accountData)return <CustomerAuthForm/>;
 return <CustomerDashboard {...accountData}/>;
}
