import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Mail, Phone, UserRound } from "lucide-react";
import "./brochure-phone.css";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { Controller } from "react-hook-form";
import { requestOtp } from "@/lib/brochureApi";

import {
  brochureFormSchema,
  type BrochureFormValues,
  type BrochureSubmissionPayload,
  type BrochureProductContext,
} from "./types";

interface BrochureFormProps {
  productContext: BrochureProductContext;
  initialError?: string | null;
  onOtpRequested: (details: {
    payload: BrochureSubmissionPayload;
    expiresAt?: string;
    message?: string;
    otpSessionId?: string;
  }) => void;
}

const fieldClassName =
  "h-10 w-full border border-[#C7D9E6] bg-white/85 px-3 text-sm text-[#0F2A3D] shadow-sm outline-none transition-all placeholder:text-[#8CA4B8] focus:border-[#279ECE] focus:bg-white focus:ring-2 focus:ring-[#279ECE]/20 rounded-3xl";

const labelClassName = "text-sm font-semibold text-[#0F2A3D]";
const errorClassName = "mt-1.5 text-xs font-medium text-red-600";

export default function BrochureForm({
  productContext,
  initialError,
  onOtpRequested,
}: BrochureFormProps) {
  const [mandatoryConsent, setMandatoryConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
    setError,
  } = useForm<BrochureFormValues>({
    resolver: zodResolver(brochureFormSchema),
    mode: "onBlur",
    defaultValues: {
      firstName: "",
      lastName: "",
      companyName: "",
      email: "",
      mobileNumber: "",
    },
  });

  useEffect(() => {
    if (!initialError) {
      return;
    }

    setError("root", {
      type: "manual",
      message: initialError,
    });
  }, [initialError, setError]);

  const onSubmit = async (values: BrochureFormValues) => {
    if (!mandatoryConsent) {
      setError("root", {
        type: "manual",
        message: "Please give your consent before requesting the brochure.",
      });
      return;
    }
    const sourceType = productContext.sourceType || "product";
    const productSlug = productContext.productSlug?.trim();
    const brochureSlug = productContext.brochureSlug?.trim();

    if (sourceType === "product" && !productSlug) {
      setError("root", {
        type: "manual",
        message: "Brochure download is not available for this product.",
      });
      return;
    }
    if (sourceType === "resources" && !brochureSlug) {
      setError("root", {
        type: "manual",
        message: "Brochure download is not available.",
      });
      return;
    }

    const payload: BrochureSubmissionPayload = {
      ...values,
      companyName: values.companyName?.trim() || undefined,
      product: {
        id: productContext.productId,
        slug: productContext.productSlug,
        name: productContext.productName,
      },
      currentRoute: productContext.currentRoute,
      submittedAt: new Date().toISOString(),
      sourceType,
      sourcePage:
        sourceType === "resources" ? "/resources" : productContext.currentRoute,
      brochure:
        sourceType === "resources"
          ? {
              id: productContext.brochureId,
              slug: brochureSlug,
              name: productContext.brochureName,
            }
          : undefined,
    };

    try {
      const otpPayload = {
        firstName: values.firstName,
        lastName: values.lastName,
        companyName: payload.companyName,
        email: values.email,
        mobileNumber: values.mobileNumber,
        productId: productContext.productId,
        productSlug,
        productName: productContext.productName,
        currentRoute: payload.currentRoute,
        sourceType,
        sourcePage: payload.sourcePage,
        brochureId:
          sourceType === "resources" ? productContext.brochureId : undefined,
        brochureSlug: sourceType === "resources" ? brochureSlug : undefined,
        brochureName:
          sourceType === "resources" ? productContext.brochureName : undefined,
        mandatoryConsent: true,
        marketingConsent,
      };
      const response = await requestOtp(otpPayload);

      if (!response.success) {
        throw new Error(response.message || "Unable to send OTP.");
      }

      onOtpRequested({
        payload,
        expiresAt: response.expiresAt,
        message: response.message,
        otpSessionId: response.otpSessionId,
      });
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Network error. Please try again.";

      setError("root", {
        type: "manual",
        message,
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      autoComplete="on"
      className="mt-3 space-y-5"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="brochure-first-name" className={labelClassName}>
            First Name
          </label>
          <div className="relative mt-2">
            <UserRound
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8CA4B8]"
              aria-hidden="true"
            />
            <input
              id="brochure-first-name"
              name="firstName"
              type="text"
              autoComplete="given-name"
              autoCapitalize="words"
              spellCheck={false}
              aria-invalid={Boolean(errors.firstName)}
              aria-describedby={
                errors.firstName ? "brochure-first-name-error" : undefined
              }
              className={`${fieldClassName} pl-10`}
              placeholder="John"
              {...register("firstName")}
            />
          </div>
          {errors.firstName && (
            <p id="brochure-first-name-error" className={errorClassName}>
              {errors.firstName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="brochure-last-name" className={labelClassName}>
            Last Name
          </label>
          <div className="relative mt-2">
            <UserRound
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8CA4B8]"
              aria-hidden="true"
            />
            <input
              id="brochure-last-name"
              name="lastName"
              type="text"
              autoComplete="family-name"
              autoCapitalize="words"
              spellCheck={false}
              aria-invalid={Boolean(errors.lastName)}
              aria-describedby={
                errors.lastName ? "brochure-last-name-error" : undefined
              }
              className={`${fieldClassName} pl-10`}
              placeholder="Doe"
              {...register("lastName")}
            />
          </div>
          {errors.lastName && (
            <p id="brochure-last-name-error" className={errorClassName}>
              {errors.lastName.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="brochure-company-name" className={labelClassName}>
          Company Name{" "}
        </label>
        <input
          id="brochure-company-name"
          name="organization"
          type="text"
          autoComplete="organization"
          autoCapitalize="words"
          spellCheck={false}
          aria-invalid={Boolean(errors.companyName)}
          aria-describedby={
            errors.companyName ? "brochure-company-name-error" : undefined
          }
          className={`${fieldClassName} mt-2`}
          placeholder="Acme Inc."
          {...register("companyName")}
        />
        {errors.companyName && (
          <p id="brochure-company-name-error" className={errorClassName}>
            {errors.companyName.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="brochure-email" className={labelClassName}>
          Email
        </label>
        <div className="relative mt-2">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8CA4B8]"
            aria-hidden="true"
          />
          <input
            id="brochure-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "brochure-email-error" : undefined}
            className={`${fieldClassName} pl-10`}
            placeholder="john.doe@acme.com"
            {...register("email")}
          />
        </div>
        {errors.email && (
          <p id="brochure-email-error" className={errorClassName}>
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="brochure-mobile-number" className={labelClassName}>
          Mobile Number
        </label>

        <div className="mt-2">
          <Controller
            control={control}
            name="mobileNumber"
            render={({ field }) => (
              <PhoneInput
                country="in"
                enableSearch
                value={field.value}
                onChange={field.onChange}
                inputProps={{
                  id: "brochure-mobile-number",
                  name: field.name,
                  type: "tel",
                  autoComplete: "tel",
                  inputMode: "tel",
                  autoCapitalize: "none",
                  autoCorrect: "off",
                  spellCheck: false,
                  "aria-invalid": Boolean(errors.mobileNumber),
                  "aria-describedby": errors.mobileNumber
                    ? "brochure-mobile-number-error"
                    : undefined,
                }}
                containerClass="brochure-phone-container"
                inputClass="brochure-phone-input"
                buttonClass="brochure-phone-button"
                dropdownClass="brochure-phone-dropdown"
                searchClass="brochure-phone-search"
              />
            )}
          />
        </div>

        {errors.mobileNumber && (
          <p id="brochure-mobile-number-error" className={errorClassName}>
            {errors.mobileNumber.message}
          </p>
        )}
      </div>

      <div className="flex items-start gap-3">
        <input
          id="brochure-mandatory-consent"
          type="checkbox"
          name="mandatoryConsent"
          checked={mandatoryConsent}
          onChange={(event) => setMandatoryConsent(event.target.checked)}
          required
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C7D9E6] text-[#279ECE] accent-[#279ECE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#279ECE] focus-visible:ring-offset-2"
        />
        <div className="min-w-0 text-xs leading-5 text-[#5C7696]">
          <label
            htmlFor="brochure-mandatory-consent"
            className="cursor-pointer"
          >
            I have read and agree to the
          </label>{" "}
          <Link
            to="/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#279ECE] hover:text-[#1F7FA8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#279ECE] focus-visible:ring-offset-2"
          >
            Privacy Policy
          </Link>{" "}
          <label
            htmlFor="brochure-mandatory-consent"
            className="cursor-pointer"
          >
            and
          </label>{" "}
          <Link
            to="/terms-and-conditions"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#279ECE] hover:text-[#1F7FA8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#279ECE] focus-visible:ring-offset-2"
          >
            Terms &amp; Conditions
          </Link>
          <label
            htmlFor="brochure-mandatory-consent"
            className="cursor-pointer"
          >
            . I understand that Khanna Polyrib will use the information I provide
            to process and respond to my request. I confirm that I am 18 years
            or older, where applicable.
          </label>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <input
          id="brochure-marketing-consent"
          type="checkbox"
          name="marketingConsent"
          checked={marketingConsent}
          onChange={(event) => setMarketingConsent(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C7D9E6] text-[#279ECE] accent-[#279ECE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#279ECE] focus-visible:ring-offset-2"
        />
        <label
          htmlFor="brochure-marketing-consent"
          className="cursor-pointer text-xs leading-5 text-[#5C7696]"
        >
          I would also like to receive product updates, company news, offers
          and promotional communications from Khanna Polyrib.
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !isValid || !mandatoryConsent}
        className="inline-flex h-12 w-full items-center justify-center gap-2 border border-[#279ECE] bg-[#279ECE] px-5 text-sm font-semibold text-white shadow-lg shadow-[#279ECE]/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1F7FA8] focus:outline-none focus:ring-2 focus:ring-[#279ECE] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:bg-[#279ECE] rounded-3xl"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Get{" "}
        {productContext.sourceType === "resources"
          ? `${productContext.brochureName || "Brochure"}`
          : productContext.productName
            ? `${productContext.productName} Brochure`
            : "Product Brochure"}
      </button>

      {errors.root?.message && (
        <p className={errorClassName} role="alert">
          {errors.root.message}
        </p>
      )}
    </form>
  );
}
