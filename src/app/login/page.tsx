"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { api, errMsg } from "@/lib/api";
import type { AuthUser } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Card } from "@/components/ui/misc";
import { GoogleButton } from "@/components/auth/google-button";

const schema = z.object({ email: z.string().email("Enter a valid email"), password: z.string().min(1, "Password is required") });
type Form = z.infer<typeof schema>;

export function landingFor(role: AuthUser["role"]) {
  return `/dashboard/${role === "user" ? "patient" : role}`;
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema) });

  const done = (u: AuthUser) => {
    setUser(u);
    toast.success(`Welcome back, ${u.name.split(" ")[0]}`);
    const next = params.get("next");
    router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : landingFor(u.role));
    router.refresh();
  };

  const onSubmit = handleSubmit(async (data) => {
    setBusy(true);
    try { done((await api<{ user: AuthUser }>("/auth/login", { body: data })).user); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  });

  return (
    <div className="mx-auto grid min-h-[70vh] max-w-md place-items-center px-4 py-12">
      <Card className="w-full p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold">Welcome back</h1>
        <p className="mt-1 text-sm text-muted-foreground">Log in to manage your appointments.</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" {...register("email")} /></Field>
          <Field label="Password" error={errors.password?.message}><Input type="password" autoComplete="current-password" {...register("password")} /></Field>
          <Button type="submit" className="w-full" loading={busy}>Log in</Button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
        <GoogleButton onToken={async (idToken) => {
          try { done((await api<{ user: AuthUser }>("/auth/google", { body: { idToken } })).user); } catch (e) { toast.error(errMsg(e)); }
        }} />
        <p className="mt-6 text-center text-sm text-muted-foreground">New to CareSync? <Link href="/register" className="font-semibold text-primary">Create an account</Link></p>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
