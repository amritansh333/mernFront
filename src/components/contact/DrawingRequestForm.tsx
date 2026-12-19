import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Send,
  FileUp,
  Upload,
  X,
} from "lucide-react";

const MAX_FILES = 5;
const MAX_FILE_SIZE = 50 * 1024 * 1024;
const MAX_TOTAL_SIZE = 250 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(["pdf", "png", "jpg", "jpeg", "docx"]);

async function getSubmissionError(
  response: Response,
  fallback: string,
): Promise<string> {
  const payload = await response.json().catch(() => null);
  if (response.status === 409)
    return "This drawing submission was already received. Please do not submit it again.";
  if (response.status === 413)
    return "The file-size limit was exceeded. Each file must be 50 MB or smaller.";
  if (
    response.status === 415 &&
    typeof payload?.message === "string" &&
    payload.message
  )
    return payload.message;
  if (response.status === 429)
    return "Too many requests. Please wait a moment and try again.";
  if (response.status >= 500)
    return "We could not complete the upload. Please try again later.";
  if (
    response.status === 400 &&
    typeof payload?.message === "string" &&
    payload.message
  ) {
    return payload.message === "Submission rejected"
      ? "Please try submitting again."
      : payload.message;
  }
  if (
    response.status === 422 &&
    typeof payload?.message === "string" &&
    payload.message
  ) {
    if (Array.isArray(payload.errors) && payload.errors.length === 0)
      return payload.message;
  }
  if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
    const messages = payload.errors
      .map((item: unknown) =>
        typeof item === "object" && item && "message" in item
          ? String((item as { message?: unknown }).message || "")
          : "",
      )
      .filter(Boolean);
    if (messages.length > 0) return messages.join(". ");
  }
  if (typeof payload?.message === "string" && payload.message) {
    if (payload.message === "Submission rejected")
      return "Please try submitting again.";
    if (payload.message === "Validation failed")
      return "Please verify the uploaded PDF and drawing details.";
    return payload.message;
  }
  return fallback;
}

export default function DrawingRequestForm() {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [honeypot, setHoneypot] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [mandatoryConsent, setMandatoryConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadingRef = useRef(false);
  const idempotencyKeyRef = useRef("");

  const validateFiles = (incoming: File[]) => {
    const errors: string[] = [];
    if (incoming.length > MAX_FILES)
      errors.push("You can upload up to 5 files.");
    if (incoming.reduce((total, file) => total + file.size, 0) > MAX_TOTAL_SIZE)
      errors.push("The combined upload size must not exceed 250 MB.");
    const seen = new Set<string>();
    incoming.forEach((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (
        file.name.length > 255 ||
        file.name.includes("../") ||
        file.name.includes("..\\") ||
        file.name.includes("\0")
      )
        errors.push(`File ${file.name} has an invalid file name.`);
      if (file.size === 0) errors.push(`File ${file.name} is empty.`);
      if (file.size > MAX_FILE_SIZE)
        errors.push(`File ${file.name} is larger than 50 MB.`);
      if (!ALLOWED_EXTENSIONS.has(extension))
        errors.push(`File ${file.name} has an unsupported extension.`);
      const key = `${file.name}|${file.size}|${file.lastModified}`;
      if (seen.has(key)) errors.push(`"${file.name}" appears more than once.`);
      seen.add(key);
    });
    return Array.from(new Set(errors));
  };

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const combined = [...files, ...Array.from(incoming)];
    const unique = combined.filter(
      (file, index, all) =>
        all.findIndex(
          (candidate) =>
            candidate.name === file.name &&
            candidate.size === file.size &&
            candidate.lastModified === file.lastModified,
        ) === index,
    );
    const errors = validateFiles(unique);
    setValidationErrors(errors);
    if (errors.length === 0) setFiles(unique.slice(0, MAX_FILES));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (uploadingRef.current) return;
    if (!mandatoryConsent) {
      setError("Please give your consent before sending this drawing.");
      return;
    }
    if (files.length === 0) {
      setValidationErrors(["Please upload at least one drawing file."]);
      return;
    }
    const errors = validateFiles(files);
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    setError("");
    setValidationErrors([]);
    uploadingRef.current = true;
    setUploading(true);
    const form = new FormData();
    form.append("fullName", formData.name.trim());
    form.append("company", formData.company.trim());
    form.append("email", formData.email.trim());
    form.append("phone", formData.phone.trim());
    form.append("notes", formData.notes.trim());
    form.append("honeypot", honeypot);
    form.append("mandatoryConsent", "true");
    form.append("marketingConsent", marketingConsent ? "true" : "false");
    files.forEach((file) => form.append("drawings", file));
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 60000);
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = crypto.randomUUID();
    }
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/drawing-requests`,
        {
          method: "POST",
          body: form,
          signal: controller.signal,
          headers: { "Idempotency-Key": idempotencyKeyRef.current },
        },
      );
      if (!response.ok) {
        throw new Error(
          await getSubmissionError(
            response,
            "Failed to submit drawing request.",
          ),
        );
      }
      setSubmitted(true);
      setFiles([]);
      setHoneypot("");
      setMandatoryConsent(false);
      setMarketingConsent(false);
      idempotencyKeyRef.current = "";
    } catch (submitError) {
      if (
        submitError instanceof DOMException &&
        submitError.name === "AbortError"
      ) {
        setError(
          "The upload took too long. Verify whether the submission was received before retrying.",
        );
      } else if (submitError instanceof TypeError) {
        setError(
          "Network error while sending your drawing. Please check your connection and try again.",
        );
      } else {
        setError(
          submitError instanceof Error
            ? submitError.message
            : "Unable to submit drawing request.",
        );
      }
    } finally {
      window.clearTimeout(timeout);
      uploadingRef.current = false;
      setUploading(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-20 border border-border px-5">
        <CheckCircle2 className="w-14 h-14 text-primary mx-auto mb-5" />
        <h3 className="font-heading text-2xl text-charcoal mb-2">
          Drawing Received
        </h3>
        <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
          Thank you. Our engineering team will review your drawing and respond
          with a quotation within 48 business hours.
        </p>
        <button
          onClick={() => {
            setSubmitted(false);
            setFiles([]);
            setFormData({
              name: "",
              company: "",
              email: "",
              phone: "",
              notes: "",
            });
            setError("");
            setValidationErrors([]);
            setMandatoryConsent(false);
            setMarketingConsent(false);
          }}
          className="cta-link inline-flex"
        >
          Submit another drawing <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      autoComplete="on"
      className="border border-primary/40 p-5 sm:p-8 space-y-6 rounded-3xl bg-white"
    >
      <div className="flex items-start gap-3 mb-2">
        <div className="w-10 h-10 bg-primary/10 flex items-center justify-center shrink-0 rounded-full">
          <FileUp className="w-5 h-5 text-primary" />
        </div>
        <div className="min-w-0">
          <h2 className="font-heading text-xl text-charcoal">
            Send Your Engineering Drawing
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Upload your drawing, sample sketch, or technical specification for a
            custom-machined component quote.
          </p>
        </div>
      </div>
      <input
        id="drawing-honeypot"
        type="text"
        name="faxNumber"
        value={honeypot}
        onChange={(event) => setHoneypot(event.target.value)}
        tabIndex={-1}
        autoComplete="new-password"
        aria-hidden="true"
        className="absolute h-px w-px opacity-0 pointer-events-none"
      />
      {error && (
        <div className="rounded-sm border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {validationErrors.length > 0 && (
        <div className="rounded-sm border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <ul className="list-disc pl-5">
            {validationErrors.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {(
          [
            ["name", "Full Name", "text", "name", "Full name"],
            ["company", "Company", "text", "organization", "Company name"],
            ["email", "Email", "email", "email", "Email address"],
            ["phone", "Phone", "tel", "tel", "Mobile / Landline"],
          ] as const
        ).map(([key, label, type, autoComplete, placeholder]) => (
          <div key={key}>
            <label
              htmlFor={`drawing-${key}`}
              className="block text-xs font-semibold text-charcoal mb-1.5 uppercase tracking-wider"
            >
              {label} *
            </label>
            <input
              id={`drawing-${key}`}
              name={autoComplete}
              type={type}
              autoComplete={autoComplete}
              inputMode={type === "tel" ? "tel" : undefined}
              autoCapitalize={
                type === "email"
                  ? "none"
                  : type === "text"
                    ? "words"
                    : undefined
              }
              autoCorrect={type === "email" ? "off" : undefined}
              spellCheck={type !== "email"}
              required
              value={formData[key]}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  [key]: event.target.value,
                }))
              }
              className="w-full border border-border bg-background px-3 py-2.5 text-sm text-charcoal outline-none focus:border-primary rounded-xl"
              placeholder={placeholder}
            />
          </div>
        ))}
      </div>
      <div>
        <label
          htmlFor="drawing-file"
          className="block text-xs font-semibold text-charcoal mb-1.5 uppercase tracking-wider"
        >
          Upload Drawing / File *{" "}
          <span className="font-normal normal-case text-muted-foreground">
            (PDF, DOCX, PNG, JPG, JPEG — max 10 MB each, up to 5 files)
          </span>
        </label>
        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            addFiles(event.dataTransfer.files);
          }}
          className="border-2 border-dashed border-border hover:border-primary rounded-xl cursor-pointer p-6 sm:p-8 text-center"
        >
          <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium text-charcoal">
            Drop files here or click to browse
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Only PDF, DOCX, PNG, JPG, JPEG are accepted
          </p>
          <input
            ref={fileRef}
            id="drawing-file"
            name="drawings"
            type="file"
            multiple
            accept=".pdf,.docx,.png,.jpg,.jpeg"
            className="hidden"
            onChange={(event) => {
              addFiles(event.target.files);
              event.currentTarget.value = "";
            }}
          />
        </div>
        {files.length > 0 && (
          <ul className="mt-3 space-y-2">
            {files.map((file) => (
              <li
                key={`${file.name}-${file.size}-${file.lastModified}`}
                className="flex items-center gap-3 p-3 bg-surface-subtle border border-divider min-w-0"
              >
                <FileText className="w-4 h-4 text-primary shrink-0" />
                <span className="text-sm text-charcoal flex-1 min-w-0 truncate">
                  {file.name}
                </span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {(file.size / 1024 / 1024).toFixed(1)} MB
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFiles((current) =>
                      current.filter((candidate) => candidate !== file),
                    )
                  }
                  aria-label={`Remove ${file.name}`}
                  className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {uploading && (
        <div className="rounded-sm border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary">
          Uploading your drawing...
        </div>
      )}
      <div>
        <label
          htmlFor="drawing-notes"
          className="block text-xs font-semibold text-charcoal mb-1.5 uppercase tracking-wider"
        >
          Additional Notes
        </label>
        <textarea
          id="drawing-notes"
          name="notes"
          rows={4}
          value={formData.notes}
          onChange={(event) =>
            setFormData((current) => ({
              ...current,
              notes: event.target.value,
            }))
          }
          className="w-full min-w-0 border border-border bg-background px-3 py-2.5 text-sm text-charcoal outline-none focus:border-primary transition-colors resize-none rounded-xl"
          placeholder="Describe the material, quantity, tolerance requirements, surface finish, or any other details that would help us quote accurately..."
        />
      </div>
      <div className="flex flex-col gap-4 pt-2">
        <div className="flex items-start gap-3">
          <input
            id="drawing-mandatory-consent"
            type="checkbox"
            name="mandatoryConsent"
            checked={mandatoryConsent}
            onChange={(event) => setMandatoryConsent(event.target.checked)}
            required
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-primary accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          />
          <div className="min-w-0 text-xs leading-5 text-muted-foreground">
            <label
              htmlFor="drawing-mandatory-consent"
              className="cursor-pointer"
            >
              I have read and agree to the
            </label>{" "}
            <Link
              to="/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:text-primary-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Privacy Policy
            </Link>{" "}
            <label
              htmlFor="drawing-mandatory-consent"
              className="cursor-pointer"
            >
              and
            </label>{" "}
            <Link
              to="/terms-and-conditions"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:text-primary-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Terms &amp; Conditions
            </Link>
            <label
              htmlFor="drawing-mandatory-consent"
              className="cursor-pointer"
            >
              . I understand that Khanna Polyrib will use the information I
              provide to process and respond to my request. I confirm that I am
              18 years or older, where applicable.
            </label>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <input
            id="drawing-marketing-consent"
            type="checkbox"
            name="marketingConsent"
            checked={marketingConsent}
            onChange={(event) => setMarketingConsent(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-primary accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          />
          <label
            htmlFor="drawing-marketing-consent"
            className="cursor-pointer text-xs leading-5 text-muted-foreground"
          >
            I would also like to receive product updates, company news, offers
            and promotional communications from Khanna Polyrib.
          </label>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <button
            type="submit"
            disabled={uploading || files.length === 0 || !mandatoryConsent}
            className="w-full sm:w-auto justify-center px-7 py-3 bg-primary text-primary-foreground text-sm font-bold hover:bg-primary-dark disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-primary disabled:hover:translate-y-0 transition-colors duration-200 inline-flex items-center gap-2 rounded-xl"
          >
            {uploading ? "Uploading..." : "Send Drawing"}
            <Send className="w-4 h-4" />
          </button>
          <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
            Please attach at least one file. Our team will respond with a
            detailed quote within 48 hours.
          </p>
        </div>
      </div>
    </form>
  );
}
