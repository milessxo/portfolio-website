"use client";

import { FormEvent, useEffect, useState } from "react";
import { profile } from "@/content/profile";

type FormState = "idle" | "sending" | "success" | "error";
type FieldName = "name" | "email" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;
type DeliveryMode = "checking" | "provider" | "email";

export function ContactForm() {
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>("checking");

  useEffect(() => {
    let active = true;

    fetch("/api/contact", { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as { configured?: boolean };
        if (active) setDeliveryMode(result.configured ? "provider" : "email");
      })
      .catch(() => {
        if (active) setDeliveryMode("email");
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const values = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      message: String(formData.get("message") ?? "").trim(),
    };
    const nextErrors: FieldErrors = {};

    if (values.name.length < 2) nextErrors.name = "Please enter at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (values.message.length < 10) nextErrors.message = "Please enter at least 10 characters.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setState("error");
      setMessage("Please check the highlighted fields.");
      const firstInvalid = (Object.keys(nextErrors) as FieldName[])[0];
      window.requestAnimationFrame(() => {
        const element = form.elements.namedItem(firstInvalid);
        if (element instanceof HTMLElement) element.focus();
      });
      return;
    }

    if (deliveryMode === "email") {
      const subject = `Portfolio enquiry from ${values.name}`;
      const body = [
        `Name: ${values.name}`,
        `Email: ${values.email}`,
        "",
        values.message,
      ].join("\n");
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setState("success");
      setMessage("Your email app is opening with your message ready to send.");
      return;
    }

    if (deliveryMode === "checking") {
      setState("error");
      setMessage("The contact method is still loading. Please try again in a moment.");
      return;
    }

    setState("sending");
    setMessage("");

    const payload = {
      name: values.name,
      email: values.email,
      message: values.message,
      honeypot: formData.get("website"),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !result.ok) {
        setState("error");
        setMessage(result.message ?? "The message could not be sent. Please use the email link instead.");
        return;
      }

      form.reset();
      setErrors({});
      setState("success");
      setMessage("Thanks — your message has been sent.");
    } catch {
      setState("error");
      setMessage("The message could not be sent. Please use the email link instead.");
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      {deliveryMode === "email" ? (
        <p className="contact-form__delivery-note" role="status">
          This form opens a pre-filled email draft because direct form delivery is not configured yet.
        </p>
      ) : null}
      <div className="contact-form__grid">
        <div className="contact-form__field">
          <label htmlFor="contact-name">Name</label>
          <input id="contact-name" name="name" type="text" minLength={2} maxLength={80} required aria-invalid={Boolean(errors.name)} aria-describedby="contact-name-error contact-form-status" />
          <p id="contact-name-error" className="contact-form__error">{errors.name}</p>
        </div>
        <div className="contact-form__field">
          <label htmlFor="contact-email">Email</label>
          <input id="contact-email" name="email" type="email" maxLength={160} required aria-invalid={Boolean(errors.email)} aria-describedby="contact-email-error contact-form-status" />
          <p id="contact-email-error" className="contact-form__error">{errors.email}</p>
        </div>
      </div>
      <div className="contact-form__field">
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" rows={3} minLength={10} maxLength={4000} required aria-invalid={Boolean(errors.message)} aria-describedby="contact-message-error contact-form-status" />
        <p id="contact-message-error" className="contact-form__error">{errors.message}</p>
      </div>
      <div className="contact-form__honeypot" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="contact-form__footer">
        <button className="button button--solid" type="submit" disabled={state === "sending"}>
          {state === "sending"
            ? "Sending…"
            : deliveryMode === "email"
              ? "Open email draft"
              : "Send message"}
        </button>
        <p id="contact-form-status" className={`contact-form__status contact-form__status--${state}`} aria-live="polite" role={state === "error" ? "alert" : undefined}>
          {message}
        </p>
      </div>
    </form>
  );
}
