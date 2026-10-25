import PasswordResetForm from "@/components/account/PasswordResetForm";
export default async function ResetPasswordPage({searchParams}:{searchParams:Promise<{token?:string}>}){const{token=""}=await searchParams;return <PasswordResetForm token={token}/>;}
