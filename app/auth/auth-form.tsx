"use client";

import Link from "next/link";
import { useState } from "react";

type AuthFormProps = {
  mode: "login" | "register";
};

type SubmitState = "idle" | "submitting" | "failed";

export function AuthForm({ mode }: AuthFormProps) {
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function submitAuth() {
    setSubmitState("submitting");
    setErrorMessage("");

    const response = await fetch(isRegister ? "/api/auth/register" : "/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    if (response.ok) {
      window.location.href = "/";
      return;
    }

    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setErrorMessage(data?.error ?? "Authentication failed.");
    setSubmitState("failed");
  }

  return (
    <section className="mx-auto w-full max-w-[460px] rounded-xl border border-[#e6e7e3] bg-white shadow-[0_18px_45px_rgba(17,24,39,0.07)]">
      <div className="border-b border-[#eeeeea] px-6 py-5">
        <h1 className="text-[28px] font-bold leading-none text-black">
          {isRegister ? "Create your account" : "Log in"}
        </h1>
        <p className="mt-3 text-[14px] leading-6 text-[#727780]">
          {isRegister
            ? "Set up your invoice workspace and business profile."
            : "Access your invoice workspace."}
        </p>
      </div>

      <div className="grid gap-4 px-6 py-6">
        {isRegister ? (
          <Field label="Name" value={name} onChange={setName} />
        ) : null}
        <Field label="Email" type="email" value={email} onChange={setEmail} />
        <Field label="Password" type="password" value={password} onChange={setPassword} />
      </div>

      <div className="border-t border-[#eeeeea] bg-[#fbfbfa] px-6 py-5">
        {submitState === "failed" ? (
          <p className="mb-4 text-[13px] font-medium text-rose-700">{errorMessage}</p>
        ) : null}
        <button
          type="button"
          onClick={submitAuth}
          className="inline-flex h-10 w-full items-center justify-center rounded-md bg-[#111827] px-5 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1f2937]"
        >
          {submitState === "submitting" ? "Please wait..." : isRegister ? "Create Account" : "Log In"}
        </button>
        <p className="mt-4 text-center text-[13px] text-[#727780]">
          {isRegister ? "Already have an account?" : "Need an account?"}{" "}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="font-semibold text-[#111827] hover:text-black"
          >
            {isRegister ? "Log in" : "Register"}
          </Link>
        </p>
      </div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-[13px] font-semibold text-[#454a53]">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-md border border-[#dddeda] bg-white px-3 text-[14px] text-[#22252b] outline-none transition focus:border-[#111827] focus:ring-4 focus:ring-[#111827]/5"
      />
    </label>
  );
}
