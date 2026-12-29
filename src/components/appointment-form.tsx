import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { enquiryServices } from "@/lib/center-data";
import { submitAppointmentRequest } from "@/lib/appointment.functions";
import { getTodayIST } from "@/lib/date-utils";

type FormFields = {
  patientName: string;
  mobileNumber: string;
  emailAddress: string;
  requestedService: string;
  preferredDate: string;
  message: string;
  website: string;
};

const initialFields = (service: string): FormFields => ({
  patientName: "",
  mobileNumber: "",
  emailAddress: "",
  requestedService: service,
  preferredDate: "",
  message: "",
  website: "",
});

export function AppointmentForm({
  initialService = "General enquiry",
}: {
  initialService?: string;
}) {
  const [fields, setFields] = useState<FormFields>(() => initialFields(initialService));
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [minDate, setMinDate] = useState<string | undefined>(undefined);
  const sendRequest = useServerFn(submitAppointmentRequest);
  const mutation = useMutation({ mutationFn: sendRequest });

  // Compute IST min date on the client only so SSR/hydration stays consistent.
  useEffect(() => {
    setMinDate(getTodayIST());
  }, []);

  // Keep selected service in sync when a visitor clicks "Enquire" on a service/package card.
  useEffect(() => {
    setFields((current) =>
      current.requestedService === initialService
        ? current
        : { ...current, requestedService: initialService },
    );
  }, [initialService]);

  const update =
    (field: keyof FormFields) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setStatus("idle");
      setErrorMessage("");
      setFields((current) => ({ ...current, [field]: event.currentTarget.value }));
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("idle");
    setErrorMessage("");

    try {
      const result = await mutation.mutateAsync({ data: fields });
      if (!result.ok) {
        setStatus("error");
        setErrorMessage(result.message);
        return;
      }
      setStatus("success");
      setFields(initialFields(fields.requestedService));
    } catch (error) {
      setStatus("error");
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't send your request. Please check the details and try again.";
      setErrorMessage(message);
    }
  };

  return (
    <form className="appointment-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="patient-name">Your name</label>
          <input
            id="patient-name"
            autoComplete="name"
            maxLength={100}
            minLength={2}
            onChange={update("patientName")}
            placeholder="Full name"
            required
            value={fields.patientName}
          />
        </div>
        <div className="field">
          <label htmlFor="patient-mobile">Mobile number</label>
          <input
            id="patient-mobile"
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
            onChange={update("mobileNumber")}
            pattern="\+?[0-9\s().-]{8,20}"
            placeholder="+91 98765 43210"
            required
            value={fields.mobileNumber}
          />
        </div>
        <div className="field">
          <label htmlFor="patient-email">
            Email <span>(optional)</span>
          </label>
          <input
            id="patient-email"
            autoComplete="email"
            maxLength={254}
            onChange={update("emailAddress")}
            placeholder="name@example.com"
            type="email"
            value={fields.emailAddress}
          />
        </div>
        <div className="field">
          <label htmlFor="requested-service">Service</label>
          <Select
            value={fields.requestedService}
            onValueChange={(value) => {
              setStatus("idle");
              setErrorMessage("");
              setFields((current) => ({ ...current, requestedService: value }));
            }}
          >
            <SelectTrigger id="requested-service" aria-label="Service">
              <SelectValue placeholder="Choose a service" />
            </SelectTrigger>
            <SelectContent>
              {enquiryServices.map((service) => (
                <SelectItem key={service} value={service}>
                  {service}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="field form-grid-wide">
          <label htmlFor="preferred-date">
            Preferred date <span>(optional)</span>
          </label>
          <input
            id="preferred-date"
            min={minDate}
            onChange={update("preferredDate")}
            type="date"
            value={fields.preferredDate}
          />
        </div>
        <div className="field form-grid-wide">
          <label htmlFor="patient-note">
            Note for the center <span>(optional)</span>
          </label>
          <textarea
            id="patient-note"
            maxLength={500}
            onChange={update("message")}
            placeholder="Preferred time slot or brief enquiry note"
            rows={3}
            value={fields.message}
          />
          <p className="field-hint">
            Please avoid sharing medical history or other sensitive details here.
          </p>
        </div>
      </div>

      <div className="form-honeypot" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input
          autoComplete="off"
          id="website"
          onChange={update("website")}
          tabIndex={-1}
          value={fields.website}
        />
      </div>

      {status === "success" && (
        <div className="form-message form-message-success" role="status">
          <CheckCircle2 aria-hidden="true" className="mt-0.5 shrink-0" size={19} />
          <span>
            Your request was received. The center will confirm availability before an appointment is
            set.
          </span>
        </div>
      )}
      {status === "error" && (
        <div className="form-message form-message-error" role="alert">
          <AlertCircle aria-hidden="true" className="mt-0.5 shrink-0" size={19} />
          <span>
            {errorMessage ||
              "We couldn't send your request. Please check the details and try again."}
          </span>
        </div>
      )}

      <div className="form-submit-row">
        <Button
          className="button button-primary"
          disabled={mutation.isPending}
          size="lg"
          type="submit"
        >
          {mutation.isPending ? "Sending request…" : "Send appointment enquiry"}
          {!mutation.isPending && <ArrowRight aria-hidden="true" size={17} />}
        </Button>
        <span className="form-privacy">
          Enquiry only · No appointment is confirmed until the center replies.
        </span>
      </div>
    </form>
  );
}
