import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  MessageCircleQuestion,
  Search,
} from "lucide-react";
import { PRODUCT_OPTIONS, type ProductOption } from "./productOptions";
import type { ProductInterestContext } from "@/types/product";

interface FlatProductOption {
  name: string;
  type: ProductOption["type"];
  path: string;
  depth: number;
}

function flatten(
  options: ProductOption[],
  path: string[] = [],
  depth = 0,
): FlatProductOption[] {
  return options.flatMap((option) => {
    const nextPath = [...path, option.name];
    const current = {
      name: option.name,
      type: option.type,
      path: nextPath.join(" › "),
      depth,
    };
    return [current, ...flatten(option.children ?? [], nextPath, depth + 1)];
  });
}

async function getSubmissionError(
  response: Response,
  fallback: string,
): Promise<string> {
  const payload = await response.json().catch(() => null);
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
    if (payload.message === "Validation failed")
      return "Please check the highlighted enquiry details and try again.";
    if (payload.message === "Submission rejected")
      return "Please try submitting again.";
    return payload.message;
  }
  if (response.status === 409)
    return "This identical enquiry was already submitted recently.";
  if (response.status === 413) return "The submitted data is too large.";
  if (response.status === 429)
    return "Too many requests. Please wait a moment and try again.";
  if (response.status >= 500) return "Server error. Please try again later.";
  return fallback;
}

interface QuoteRequestFormProps {
  productInterest?: ProductInterestContext;
}

export default function QuoteRequestForm({
  productInterest,
}: QuoteRequestFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    requirement: "",
  });
  const preselectedProductPath = [
    productInterest?.category,
    productInterest?.subcategory,
    productInterest?.brand,
    productInterest?.product,
  ]
    .filter((level): level is string => Boolean(level?.trim()))
    .join(" > ");
  const [selectedProducts, setSelectedProducts] = useState<string[]>(() =>
    preselectedProductPath ? [preselectedProductPath] : [],
  );
  const [productSearch, setProductSearch] = useState("");
  const [showProductOptions, setShowProductOptions] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [mandatoryConsent, setMandatoryConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    setSelectedProducts(preselectedProductPath ? [preselectedProductPath] : []);
  }, [preselectedProductPath]);

  const allOptions = useMemo(() => flatten(PRODUCT_OPTIONS), []);
  const filteredProducts = allOptions.filter((product) =>
    `${product.name} ${product.path}`
      .toLowerCase()
      .includes(productSearch.trim().toLowerCase()),
  );

  const getDescendants = (path: string) =>
    allOptions
      .filter((option) => option.path.startsWith(`${path} › `))
      .map((option) => option.path);
  const getAncestors = (path: string) =>
    allOptions
      .filter((option) => path.startsWith(`${option.path} › `))
      .map((option) => option.path);

  const toggleProduct = (product: FlatProductOption) => {
    const descendants = getDescendants(product.path);
    const ancestors = getAncestors(product.path);
    const selected =
      selectedProducts.includes(product.path) ||
      (descendants.length > 0 &&
        descendants.every((path) => selectedProducts.includes(path)));
    const updated = selected
      ? selectedProducts.filter(
          (path) =>
            ![product.path, ...descendants, ...ancestors].includes(path),
        )
      : Array.from(
          new Set([
            ...selectedProducts.filter((path) => !ancestors.includes(path)),
            product.path,
            ...descendants,
          ]),
        );
    setSelectedProducts(updated);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    if (!mandatoryConsent) {
      setError("Please give your consent before submitting this enquiry.");
      return;
    }
    submittingRef.current = true;
    setError("");
    setSubmitting(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/enquiries`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": crypto.randomUUID(),
          },
          signal: controller.signal,
          body: JSON.stringify({
            fullName: formData.name,
            company: formData.company,
            email: formData.email,
            phone: formData.phone,
            selectedProducts,
            requirement: formData.requirement,
            honeypot,
            mandatoryConsent: true,
            marketingConsent,
          }),
        },
      );
      if (!response.ok) {
        throw new Error(
          await getSubmissionError(
            response,
            "Failed to submit enquiry. Please try again.",
          ),
        );
      }
      setSubmitted(true);
      setFormData({
        name: "",
        company: "",
        email: "",
        phone: "",
        requirement: "",
      });
      setSelectedProducts([]);
      setHoneypot("");
      setMandatoryConsent(false);
      setMarketingConsent(false);
    } catch (submitError) {
      if (
        submitError instanceof DOMException &&
        submitError.name === "AbortError"
      ) {
        setError("The submission timed out. Please try again.");
      } else if (submitError instanceof TypeError) {
        setError("Network error. Please check your connection and try again.");
      } else {
        setError(
          submitError instanceof Error
            ? submitError.message
            : "Unable to submit your enquiry.",
        );
      }
    } finally {
      window.clearTimeout(timeout);
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-20 border border-border px-5 rounded-3xl bg-white">
        <CheckCircle2 className="w-14 h-14 text-primary mx-auto mb-5" />
        <h3 className="font-heading text-2xl text-charcoal mb-2">
          Enquiry Received
        </h3>
        <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
          Thank you. Our team will review your requirements and respond within
          48 business hours.
        </p>
        <button
          onClick={() => {
            setSubmitted(false);
            setMandatoryConsent(false);
            setMarketingConsent(false);
          }}
          className="cta-link inline-flex"
        >
          Submit another enquiry <ArrowRight className="w-4 h-4" />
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
          <MessageCircleQuestion className="w-5 h-5 text-primary" />
        </div>
        <div className="min-w-0">
          <h2 className="font-heading text-xl text-charcoal">
            Enquiry Details
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Share your contact information, select the product you're interested
            in, and describe your requirements.
          </p>
        </div>
      </div>
      <input
        id="quote-honeypot"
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
              htmlFor={`quote-${key}`}
              className="block text-xs font-semibold text-charcoal mb-1.5 uppercase tracking-wider"
            >
              {label} *
            </label>
            <input
              id={`quote-${key}`}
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
              className="w-full min-w-0 border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary rounded-xl"
              placeholder={placeholder}
            />
          </div>
        ))}
      </div>
      <div>
        <label
          htmlFor="quote-product-interest"
          className="block text-xs font-semibold text-charcoal mb-1.5 uppercase tracking-wider"
        >
          Product / Brand of Interest
        </label>
        <div className="relative">
          <div className="relative flex items-center">
            <Search className="absolute left-3 w-4 h-4 text-primary pointer-events-none" />
            <input
              id="quote-product-interest"
              name="productInterest"
              type="text"
              value={
                showProductOptions
                  ? productSearch
                  : selectedProducts
                      .map((path) => {
                        if (path === preselectedProductPath) return path;
                        return (
                          allOptions.find((option) => option.path === path)
                            ?.name ?? path
                        );
                      })
                      .join(", ")
              }
              onFocus={() => {
                setProductSearch("");
                setShowProductOptions(true);
              }}
              onChange={(event) => {
                setProductSearch(event.target.value);
                setShowProductOptions(true);
              }}
              onBlur={() => setTimeout(() => setShowProductOptions(false), 150)}
              placeholder="Search products, brands or categories..."
              className="w-full min-w-0 border border-border bg-background text-primary pl-10 pr-11 py-2.5 text-sm outline-none focus:border-primary transition-colors rounded-xl"
            />
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (!showProductOptions) setProductSearch("");
                setShowProductOptions((current) => !current);
              }}
              className="absolute right-3 flex items-center justify-center text-primary hover:text-primary-dark transition-colors"
              aria-label="Toggle product options"
              aria-expanded={showProductOptions}
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${showProductOptions ? "rotate-180" : ""}`}
              />
            </button>
          </div>
          {showProductOptions && (
            <div className="absolute z-30 mt-1 w-full max-h-80 overflow-y-auto border border-border bg-background rounded-xl shadow-lg">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => {
                  const descendants = getDescendants(product.path);
                  const selected =
                    selectedProducts.includes(product.path) ||
                    (descendants.length > 0 &&
                      descendants.every((path) =>
                        selectedProducts.includes(path),
                      ));
                  const partial =
                    !selected &&
                    descendants.some((path) => selectedProducts.includes(path));
                  return (
                    <button
                      key={product.path}
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => toggleProduct(product)}
                      className={`w-full flex items-start gap-3 text-left pr-3 py-2.5 text-sm transition-colors border-b border-border last:border-b-0 ${selected ? "bg-primary/10 text-primary" : "text-primary-light hover:bg-primary/5 hover:text-primary"}`}
                      style={{ paddingLeft: 12 + product.depth * 17 }}
                    >
                      <span
                        className={`w-4 h-4 shrink-0 mt-0.5 border rounded-xl flex items-center justify-center transition-colors ${selected ? "bg-primary border-primary" : partial ? "bg-primary/20 border-primary" : "border-border"}`}
                      >
                        {selected && <Check className="w-3 h-3 text-white" />}
                        {partial && (
                          <span className="text-primary text-xs font-bold leading-none">
                            -
                          </span>
                        )}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-medium whitespace-normal break-words">
                          {product.name}
                        </span>
                        {product.depth > 0 && (
                          <span className="block text-[10px] text-charcoal mt-0.5 whitespace-normal break-words">
                            {product.path.split(" › ").slice(0, -1).join(" › ")}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 text-[9px] tracking-wider text-muted-foreground border border-border rounded-xl px-1.5 py-0.5">
                        {product.type}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="px-3 py-4 text-center">
                  <Search className="w-5 h-5 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground mb-2">
                    No products found matching "{productSearch}".
                  </p>
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setProductSearch("")}
                    className="text-xs font-semibold text-primary hover:text-primary-dark hover:underline transition-colors"
                  >
                    Clear search and view all products
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        {selectedProducts.length > 0 && (
          <div className="mt-2 flex gap-2">
            <p className="min-w-0 flex-1 text-xs text-muted-foreground">
              {selectedProducts.length} items selected
              {selectedProducts.includes(preselectedProductPath) && (
                <span className="mt-1 block break-words text-charcoal">
                  {preselectedProductPath}
                </span>
              )}
            </p>
            <button
              type="button"
              onClick={() => setSelectedProducts([])}
              className="text-xs text-primary hover:underline"
            >
              Clear all
            </button>
          </div>
        )}
      </div>
      <div>
        <label
          htmlFor="quote-requirement"
          className="block text-xs font-semibold text-charcoal mb-1.5 uppercase tracking-wider"
        >
          Your Requirement *
        </label>
        <textarea
          id="quote-requirement"
          name="requirement"
          required
          rows={5}
          value={formData.requirement}
          onChange={(event) =>
            setFormData((current) => ({
              ...current,
              requirement: event.target.value,
            }))
          }
          className="w-full min-w-0 border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary transition-colors resize-none rounded-xl"
          placeholder="Please describe your requirement: material grade, dimensions (diameter, length, thickness), quantity, delivery location, and any specific standards or certifications required..."
        />
      </div>
      <div className="flex flex-col gap-4 pt-2">
        <div className="flex items-start gap-3">
          <input
            id="quote-mandatory-consent"
            type="checkbox"
            name="mandatoryConsent"
            checked={mandatoryConsent}
            onChange={(event) => setMandatoryConsent(event.target.checked)}
            required
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-primary accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          />
          <div className="min-w-0 text-xs leading-5 text-muted-foreground">
            <label htmlFor="quote-mandatory-consent" className="cursor-pointer">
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
            <label htmlFor="quote-mandatory-consent" className="cursor-pointer">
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
            <label htmlFor="quote-mandatory-consent" className="cursor-pointer">
              . I understand that Khanna Polyrib will use the information I provide
              to process and respond to my request. I confirm that I am 18 years
              or older, where applicable.
            </label>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <input
            id="quote-marketing-consent"
            type="checkbox"
            name="marketingConsent"
            checked={marketingConsent}
            onChange={(event) => setMarketingConsent(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-primary accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          />
          <label
            htmlFor="quote-marketing-consent"
            className="cursor-pointer text-xs leading-5 text-muted-foreground"
          >
            I would also like to receive product updates, company news, offers
            and promotional communications from Khanna Polyrib.
          </label>
        </div>
        <button
          type="submit"
          disabled={submitting || !mandatoryConsent}
          className="w-full sm:w-auto shrink-0 justify-center px-7 py-3 bg-primary text-primary-foreground text-sm font-bold hover:bg-primary-dark disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-primary disabled:hover:translate-y-0 transition-colors duration-200 inline-flex items-center gap-2 rounded-xl"
        >
          {submitting ? "Submitting..." : "Submit Enquiry"}
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </form>
  );
}
