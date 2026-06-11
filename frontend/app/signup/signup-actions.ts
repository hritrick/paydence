"use server";

import { redirect } from "next/navigation";

export async function signup(formData: FormData) {
    redirect("/dashboard");
}
