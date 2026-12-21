"use client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Camera } from "lucide-react";
import { api, errMsg } from "@/lib/api";
import type { AuthUser } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Card, Skeleton } from "@/components/ui/misc";
import { initials } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  phone: z.string().trim().max(30).optional(),
  bio: z.string().trim().max(1000).optional(),
  bloodGroup: z.string().max(10).optional(),
  allergies: z.string().max(500).optional(),
  chronicConditions: z.string().max(500).optional(),
});
type Form = z.infer<typeof schema>;

export default function Profile() {
  const { user, loading, setUser } = useAuth();
  const [image, setImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isDirty } } = useForm<Form>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (!user) return;
    setImage(user.image);
    reset({ name: user.name, phone: user.phone, bio: user.bio, bloodGroup: user.medicalInfo?.bloodGroup, allergies: user.medicalInfo?.allergies, chronicConditions: user.medicalInfo?.chronicConditions });
  }, [user, reset]);

  async function upload(f: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", f);
      const r = await api<{ url: string }>("/users/upload-image", { body: fd });
      setImage(r.url);
      toast.success("Image uploaded. Save changes to apply it.");
    } catch (e) { toast.error(errMsg(e)); }
    finally { setUploading(false); }
  }

  const onSubmit = handleSubmit(async (d) => {
    try {
      const body = { name: d.name, phone: d.phone ?? "", bio: d.bio ?? "", image, ...(user?.role === "user" ? { medicalInfo: { bloodGroup: d.bloodGroup ?? "", allergies: d.allergies ?? "", chronicConditions: d.chronicConditions ?? "" } } : {}) };
      const r = await api<{ user: Partial<AuthUser> }>("/users/me", { method: "PATCH", body });
      if (user) setUser({ ...user, ...r.user } as AuthUser);
      toast.success("Profile updated");
    } catch (e) { toast.error(errMsg(e)); }
  });

  if (loading || !user) return <div className="mx-auto max-w-2xl px-4 py-12"><Skeleton className="h-96" /></div>;
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold">Profile settings</h1>
      <Card className="mt-6 p-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            {image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={image} alt="Your profile" className="h-20 w-20 rounded-full object-cover" /> : <span className="grid h-20 w-20 place-items-center rounded-full bg-primary text-xl font-bold text-primary-foreground">{initials(user.name)}</span>}
            <button type="button" onClick={() => file.current?.click()} aria-label="Change profile photo" className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full border border-border bg-card shadow"><Camera className="h-4 w-4" /></button>
            <input ref={file} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ""; }} />
          </div>
          <div><p className="font-bold">{user.name}</p><p className="text-sm text-muted-foreground">{user.email}</p>{uploading && <p className="text-xs text-primary">Uploading...</p>}</div>
        </div>
        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          <Field label="Full name" error={errors.name?.message}><Input {...register("name")} /></Field>
          <Field label="Email" hint="Email changes need verification and are not available yet."><Input value={user.email} readOnly disabled /></Field>
          <Field label="Phone number" error={errors.phone?.message}><Input type="tel" {...register("phone")} /></Field>
          <Field label="Bio" error={errors.bio?.message}><Textarea {...register("bio")} /></Field>
          {user.role === "user" && (
            <fieldset className="space-y-4 rounded-xl border border-border p-4">
              <legend className="px-1 text-sm font-semibold">Medical information</legend>
              <p className="text-xs text-muted-foreground">Shared only with doctors you book. Never visible to administrators.</p>
              <Field label="Blood group"><Input placeholder="e.g. O+" {...register("bloodGroup")} /></Field>
              <Field label="Allergies"><Textarea {...register("allergies")} /></Field>
              <Field label="Chronic conditions"><Textarea {...register("chronicConditions")} /></Field>
            </fieldset>
          )}
          <Button type="submit" loading={isSubmitting} disabled={!isDirty && image === user.image}>Save changes</Button>
        </form>
      </Card>
    </div>
  );
}
