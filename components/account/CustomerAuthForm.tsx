"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type AuthMode = "login" | "register";
type AuthStep = "details" | "code";

export default function CustomerAuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [step, setStep] = useState<AuthStep>("details");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    const values = new FormData(event.currentTarget);
    const nextEmail = String(values.get("email") ?? "").trim().toLowerCase();
    const nextName = String(values.get("name") ?? "").trim();
    try {
      const response = await fetch(`/api/customer-auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: nextEmail, ...(mode === "register" ? { name: nextName } : {}) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to send a code. Please try again.");
      setEmail(nextEmail);
      if (mode === "register") setName(nextName);
      setStep("code");
      setNotice(result.message ?? `If this email can ${mode === "register" ? "register" : "sign in"}, a code is on its way.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const token = String(new FormData(event.currentTarget).get("token") ?? "").replace(/\s/g, "");
    try {
      const response = await fetch("/api/customer-auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, mode, name }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "That code could not be verified.");
      router.push("/account");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setStep("details");
    setError("");
    setNotice("");
  }

  return (
    <main className="mx-auto min-h-[70vh] max-w-md px-4 py-10 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold">{step === "code" ? "Check your email" : mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="mt-2 text-gray-600">
        {step === "code" ? `Enter the 6-digit code sent to ${email}.` : "Sign in to view your PYNX orders and checkout history."}
      </p>
      {step === "details" ? (
        <>
          <div className="mt-6 grid grid-cols-2 rounded-lg bg-gray-100 p-1 text-sm">
            <button type="button" onClick={() => changeMode("login")} aria-pressed={mode === "login"} className={`rounded-md py-2 ${mode === "login" ? "bg-white font-semibold shadow-sm" : "text-gray-600"}`}>Sign in</button>
            <button type="button" onClick={() => changeMode("register")} aria-pressed={mode === "register"} className={`rounded-md py-2 ${mode === "register" ? "bg-white font-semibold shadow-sm" : "text-gray-600"}`}>Create account</button>
          </div>
          <form onSubmit={requestCode} className="mt-6 space-y-4">
            {mode === "register" && <label className="block text-sm font-medium">Full name<input required minLength={2} maxLength={100} name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal" /></label>}
            <label className="block text-sm font-medium">Email<input required type="email" name="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal" /></label>
            {notice && <p role="status" className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{notice}</p>}
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button disabled={busy} className="w-full rounded-lg bg-black px-5 py-3 font-semibold text-white hover:bg-gray-800 disabled:opacity-60">{busy ? "Sending code…" : mode === "login" ? "Email me a sign-in code" : "Email me a sign-up code"}</button>
          </form>
        </>
      ) : (
        <form onSubmit={verifyCode} className="mt-6 space-y-4">
          {notice && <p role="status" className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{notice}</p>}
          <label className="block text-sm font-medium">6-digit email code<input required name="token" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} autoFocus className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-3 text-center text-xl tracking-[0.45em]" /></label>
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="w-full rounded-lg bg-black px-5 py-3 font-semibold text-white hover:bg-gray-800 disabled:opacity-60">{busy ? "Verifying…" : "Verify and continue"}</button>
          <button type="button" disabled={busy} onClick={() => { setStep("details"); setError(""); setNotice(""); }} className="w-full rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60">Use a different email</button>
          <button type="button" disabled={busy} onClick={() => setStep("details")} className="w-full text-sm font-medium text-blue-700 hover:underline disabled:opacity-60">Change email or request another code</button>
        </form>
      )}
    </main>
  );
}
