import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, X, LogIn } from "lucide-react";

import BrochureForm from "./BrochureForm";
import BrochureOtp from "./BrochureOtp";
import {
  getBrochureSession,
  getBrochureErrorMessage,
  isBrochureAuthError,
} from "@/lib/brochureApi";
import type {
  BrochureProductContext,
  BrochureSubmissionPayload,
} from "./types";
import useOverlayLifecycle from "@/hooks/useOverlayLifecycle";

interface BrochureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productContext: BrochureProductContext;
}

interface BrochureOtpRequest {
  payload: BrochureSubmissionPayload;
  expiresAt?: string;
  message?: string;
  otpSessionId?: string;
}

type BrochureStep = "checking" | "form" | "otp";

export default function BrochureModal({
  open,
  onOpenChange,
  productContext,
}: BrochureModalProps) {
  const dialogContentRef = useRef<HTMLDivElement>(null);
  const [submittedPayload, setSubmittedPayload] =
    useState<BrochureSubmissionPayload | null>(null);

  const [otpRequest, setOtpRequest] = useState<BrochureOtpRequest | null>(null);

  const [step, setStep] = useState<BrochureStep>("form");

  const [sessionError, setSessionError] = useState<string | null>(null);

  useOverlayLifecycle(open);

  useEffect(() => {
    let isCurrent = true;

    const resetBrochureState = () => {
      setSubmittedPayload(null);
      setOtpRequest(null);
      setSessionError(null);
    };

    const returnToForm = (message?: string) => {
      resetBrochureState();
      setSessionError(message || null);
      setStep("form");
    };

    const authorizeExistingSession = async () => {
      const sourceType = productContext.sourceType || "product";
      const productSlug = productContext.productSlug?.trim();
      const brochureSlug = productContext.brochureSlug?.trim();

      if (sourceType === "resources" ? !brochureSlug : !productSlug) {
        returnToForm("Brochure access is not available.");
        return;
      }

      setStep("checking");

      try {
        const session = await getBrochureSession();

        if (!isCurrent) return;

        if (!session) {
          returnToForm();
          return;
        }

        /*
         * IMPORTANT:
         *
         * Authentication belongs to the verified lead submission,
         * not to an individual product.
         *
         * A valid session must authorize every brochure until its
         * expiration, regardless of the productSlug stored on the
         * original lead.
         *
         * Do not compare session.productSlug with the requested
         * productSlug here.
         */

        setSubmittedPayload(null);
        setOtpRequest(null);
        setSessionError(null);

        const viewerUrl =
          sourceType === "resources"
            ? `${window.location.origin}/brochure/view-resource/${encodeURIComponent(brochureSlug || "")}`
            : `${window.location.origin}/brochure/view/${encodeURIComponent(productSlug || "")}`;

        window.open(viewerUrl, "_blank", "noopener,noreferrer");

        onOpenChange(false);
      } catch (error) {
        if (!isCurrent) return;

        if (isBrochureAuthError(error)) {
          returnToForm();
          return;
        }

        returnToForm(
          getBrochureErrorMessage(error, "Network error. Please try again."),
        );
      }
    };

    if (open) {
      resetBrochureState();

      document.body.setAttribute("data-brochure-modal-open", "true");

      void authorizeExistingSession();
    } else {
      setStep("form");
      resetBrochureState();

      document.body.removeAttribute("data-brochure-modal-open");
    }

    return () => {
      isCurrent = false;

      document.body.removeAttribute("data-brochure-modal-open");
    };
  }, [
    open,
    productContext.productSlug,
    productContext.brochureSlug,
    productContext.sourceType,
    onOpenChange,
  ]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[var(--overlay-z-index)] bg-[#06131D]/55 backdrop-blur-md"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.22,
                  ease: "easeOut",
                }}
              />
            </Dialog.Overlay>

            <Dialog.Content asChild forceMount>
              <motion.div
                ref={dialogContentRef}
                tabIndex={-1}
                onOpenAutoFocus={(event) => {
                  event.preventDefault();
                  dialogContentRef.current?.focus({ preventScroll: true });
                }}
                className="
                  fixed inset-0 z-[var(--overlay-content-z-index)]
                  flex items-center justify-center
                  px-5 py-4 sm:px-6 md:p-8
                "
                initial={{
                  opacity: 0,
                  y: 32,
                  scale: 0.96,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  y: 24,
                  scale: 0.97,
                }}
                transition={{
                  duration: 0.26,
                  ease: [0.16, 1, 0.3, 1],
                }}
                aria-labelledby="brochure-modal-title"
                aria-describedby="brochure-modal-description"
              >
                <div
                  className="
                    relative flex w-full
                    max-w-[320px] sm:max-w-md
                    md:max-w-xl lg:max-w-2xl
                    max-h-[92dvh]
                    flex-col overflow-hidden
                    rounded-3xl border border-white/45
                    bg-white/80
                    shadow-[0_32px_90px_rgba(6,19,29,0.35)]
                    backdrop-blur-2xl
                  "
                >
                  <Dialog.Close
                    aria-label="Close brochure request modal"
                    className="
                      absolute right-4 top-4 z-10
                      inline-flex h-9 w-9
                      items-center justify-center
                      border border-[#C7D9E6]/80
                      bg-white/75 text-[#5C7696]
                      shadow-sm backdrop-blur
                      transition-all duration-200
                      hover:border-[#279ECE]
                      hover:text-[#279ECE]
                      focus:outline-none
                      focus:ring-2 focus:ring-[#279ECE]
                      focus:ring-offset-2
                      rounded-full
                    "
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </Dialog.Close>

                  <div
                    className="
                      overflow-y-auto
                      bg-gradient-to-br
                      from-white/95
                      via-[#F5FBFE]/90
                      to-[#EAF7FC]/80
                      px-5 py-5 sm:px-8 sm:py-8
                    "
                  >
                    <div className="flex items-start gap-3 pr-10">
                      <div
                        className="
                          hidden h-12 w-12 shrink-0
                          items-center justify-center
                          border border-[#279ECE]/25
                          bg-white/75 text-[#279ECE]
                          shadow-lg shadow-[#279ECE]/10
                          rounded-full
                          sm:flex
                        "
                      >
                        <LogIn className="h-5 w-5" aria-hidden="true" />
                      </div>

                      <div>
                        <div
                          className="
                            mb-3 inline-flex items-center gap-2
                            border border-[#279ECE]/20
                            bg-white/70 px-3 py-1.5
                            text-[10px] font-bold
                            uppercase tracking-widest
                            text-[#276A96]
                            rounded-3xl
                          "
                        >
                          <ShieldCheck
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Verified Access
                        </div>

                        <Dialog.Title
                          id="brochure-modal-title"
                          className="
                            text-xl font-bold tracking-tight
                            text-[#0F2A3D]
                            sm:text-2xl lg:text-3xl
                          "
                        >
                          Get{" "}
                          <span className="text-[#279ECE]">
                            {productContext.sourceType === "resources"
                              ? productContext.brochureName
                              : productContext.productName}
                          </span>{" "}
                          Brochure
                        </Dialog.Title>

                        <Dialog.Description
                          id="brochure-modal-description"
                          className="
                            mt-2 text-sm leading-6
                            text-[#5C7696] sm:text-base
                          "
                        >
                          Verify your details to access the complete technical
                          brochure.
                        </Dialog.Description>
                      </div>
                    </div>

                    {step === "checking" ? (
                      <div
                        className="
                          mt-3 py-8 text-sm font-medium
                          text-[#5C7696]
                        "
                        role="status"
                        aria-live="polite"
                      >
                        Checking brochure access...
                      </div>
                    ) : step === "otp" && otpRequest ? (
                      <BrochureOtp
                        key={`brochure-otp-${otpRequest.otpSessionId || otpRequest.payload.mobileNumber}`}
                        mobileNumber={otpRequest.payload.mobileNumber}
                        otpSessionId={otpRequest.otpSessionId}
                        productSlug={
                          otpRequest.payload.sourceType === "resources"
                            ? otpRequest.payload.brochure?.slug ||
                              productContext.brochureSlug ||
                              ""
                            : otpRequest.payload.product.slug ||
                              productContext.productSlug ||
                              ""
                        }
                        expiresAt={otpRequest.expiresAt}
                        message={otpRequest.message}
                        onAuthorized={(viewerWindow) => {
                          const sourceType =
                            otpRequest.payload.sourceType || "product";
                          const slug =
                            sourceType === "resources"
                              ? otpRequest.payload.brochure?.slug ||
                                productContext.brochureSlug ||
                                ""
                              : otpRequest.payload.product.slug ||
                                productContext.productSlug ||
                                "";

                          if (!slug) {
                            setSessionError(
                              "Brochure access is not available.",
                            );
                            setStep("form");
                            return;
                          }

                          const viewerUrl =
                            sourceType === "resources"
                              ? `${window.location.origin}/brochure/view-resource/${encodeURIComponent(slug)}`
                              : `${window.location.origin}/brochure/view/${encodeURIComponent(slug)}`;

                          if (viewerWindow) {
                            viewerWindow.location.href = viewerUrl;
                          } else {
                            window.open(
                              viewerUrl,
                              "_blank",
                              "noopener,noreferrer",
                            );
                          }

                          onOpenChange(false);
                        }}
                        onUnauthorized={() => {
                          setSubmittedPayload(null);
                          setOtpRequest(null);
                          setSessionError(null);
                          setStep("form");
                        }}
                      />
                    ) : (
                      <BrochureForm
                        key={`brochure-form-${productContext.sourceType || "product"}-${productContext.productSlug || productContext.brochureSlug || "none"}`}
                        productContext={productContext}
                        initialError={sessionError}
                        onOtpRequested={(details) => {
                          setSessionError(null);
                          setOtpRequest(details);
                          setSubmittedPayload(null);
                          setStep("otp");
                        }}
                      />
                    )}
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
