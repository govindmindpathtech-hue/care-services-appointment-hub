import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";
import { enquiryServices } from "./center-data";

const appointmentSchema = z.object({
  patientName: z.string().trim().min(2).max(100),
  mobileNumber: z.string().trim().regex(/^\+?[0-9\s().-]{8,20}$/),
  emailAddress: z.string().trim().max(254).email().or(z.literal("")),
  requestedService: z.enum(enquiryServices),
  preferredDate: z.string().regex(/^$|^\d{4}-\d{2}-\d{2}$/),
  message: z.string().trim().max(500),
  website: z.string().max(200),
});

export const submitAppointmentRequest = createServerFn({ method: "POST" })
  .inputValidator((input) => appointmentSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.website.trim()) return { ok: true as const, ignored: true as const };

    if (data.preferredDate && data.preferredDate < new Date().toISOString().slice(0, 10)) {
      return { ok: false as const, message: "Please choose today or a future date." };
    }

    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) {
      console.error("Appointment request storage is not configured.");
      return { ok: false as const, message: "We couldn't send your request. Please try again later." };
    }

    const supabase = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(
            typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
          );
          if (init?.headers) new Headers(init.headers).forEach((value, name) => headers.set(name, value));
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
            headers.delete("Authorization");
          }
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });

    const requestId = crypto.randomUUID();
    const { error } = await supabase.from("appointment_requests").insert({
      id: requestId,
      patient_name: data.patientName,
      mobile_number: data.mobileNumber,
      email_address: data.emailAddress || null,
      requested_service: data.requestedService,
      preferred_date: data.preferredDate || null,
      message: data.message || null,
    });

    if (error) {
      console.error("Appointment request could not be saved.", error.code);
      return { ok: false as const, message: "We couldn't send your request. Please try again later." };
    }

    const { notifyOwner } = await import("@lovable.dev/email-js");
    const apiKey = process.env["LOVABLE_API_KEY"];
    await notifyOwner(
      {
        subject: "New Varad Diagnostic Center appointment enquiry",
        text: [
          `Name: ${data.patientName}`,
          `Mobile: ${data.mobileNumber}`,
          data.emailAddress ? `Email: ${data.emailAddress}` : "",
          `Service: ${data.requestedService}`,
          data.preferredDate ? `Preferred date: ${data.preferredDate}` : "No date selected",
          data.message ? `Note: ${data.message}` : "",
          "",
          "This is an enquiry only. Please confirm availability with the patient.",
        ].filter(Boolean).join("\n"),
        ...(data.emailAddress ? { replyTo: data.emailAddress } : {}),
      },
      { idempotencyKey: `appointment-${requestId}`, ...(apiKey ? { apiKey } : {}) },
    );

    return { ok: true as const, ignored: false as const };
  });