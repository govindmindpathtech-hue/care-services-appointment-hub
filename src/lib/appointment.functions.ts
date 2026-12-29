import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";
import { enquiryServices } from "./center-data";
import { getTodayIST } from "./date-utils";

const appointmentSchema = z.object({
  patientName: z.string().trim().min(2, "Please enter your full name.").max(100),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s().-]{8,20}$/, "Please enter a valid mobile number.")
    .refine(
      (value) => value.replace(/\D/g, "").length >= 8,
      "Please enter a valid mobile number with at least 8 digits.",
    ),
  emailAddress: z
    .string()
    .trim()
    .max(254)
    .refine(
      (value) => value === "" || z.string().email().safeParse(value).success,
      "Please enter a valid email address.",
    ),
  requestedService: z.enum(enquiryServices),
  preferredDate: z
    .string()
    .trim()
    .regex(/^$|^\d{4}-\d{2}-\d{2}$/, "Please select a valid date."),
  message: z.string().trim().max(500),
  website: z.string().max(200),
});

function resolveSupabaseConfig(): { url: string; key: string } | null {
  const url = (
    process.env["SUPABASE_URL"] ||
    process.env["VITE_SUPABASE_URL"] ||
    import.meta.env["VITE_SUPABASE_URL"] ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");

  const key = (
    process.env["SUPABASE_PUBLISHABLE_KEY"] ||
    process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
    import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
    ""
  ).trim();

  if (!url || !key) return null;
  return { url, key };
}

function createServerAnonClient(url: string, key: string) {
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers) {
          new Headers(init.headers).forEach((value, name) => headers.set(name, value));
        }
        // New opaque Supabase API keys (sb_publishable_*, sb_secret_*) are not bearer JWTs.
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const submitAppointmentRequest = createServerFn({ method: "POST" })
  .inputValidator((input) => {
    const parsed = appointmentSchema.safeParse(input);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new Error(firstIssue?.message ?? "Please check your details and try again.");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    // Honeypot triggered: pretend success to avoid signaling spam bots.
    if (data.website.trim()) return { ok: true as const, ignored: true as const };

    if (data.preferredDate && data.preferredDate < getTodayIST()) {
      return { ok: false as const, message: "Please choose today or a future date." };
    }

    const config = resolveSupabaseConfig();
    if (!config) {
      console.error(
        "Appointment request storage is not configured: missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY (or VITE_ equivalents).",
      );
      return {
        ok: false as const,
        message: "The booking database is not configured yet. Please contact the center directly.",
      };
    }

    const supabase = createServerAnonClient(config.url, config.key);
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
      console.error("Appointment request could not be saved.", {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      return {
        ok: false as const,
        message:
          error.code === "42501"
            ? "Unable to save right now due to database permissions. Please contact the center."
            : "We couldn't send your request. Please check your details and try again later.",
      };
    }

    // Optional owner notification via Lovable email-js. Never block or fail a saved enquiry.
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (apiKey) {
      try {
        const { notifyOwner } = await import("@lovable.dev/email-js");
        const notifyResult = await notifyOwner(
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
            ]
              .filter(Boolean)
              .join("\n"),
            ...(data.emailAddress ? { replyTo: data.emailAddress } : {}),
          },
          { idempotencyKey: `appointment-${requestId}`, apiKey },
        );

        if (!notifyResult.sent) {
          console.warn("Owner email notification was not sent.", {
            reason: notifyResult.reason,
            message: notifyResult.message,
          });
        }
      } catch (notifyError) {
        console.warn("Owner email notification threw unexpectedly.", notifyError);
      }
    }

    return { ok: true as const, ignored: false as const, requestId };
  });
