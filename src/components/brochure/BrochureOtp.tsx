import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, ShieldCheck } from "lucide-react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import {
  getBrochureErrorMessage,
  resendOtp,
  verifyOtp,
} from "@/lib/brochureApi";

interface BrochureOtpProps {
  mobileNumber: string;
  productSlug: string;
  otpSessionId?: string;
  expiresAt?: string;
  message?: string;
  onAuthorized: (viewerWindow?: Window | null) => void;
  onUnauthorized: () => void;
}

const labelClassName = "text-sm font-semibold text-[#0F2A3D]";
const errorClassName = "mt-1.5 text-xs font-medium text-red-600";
const buttonClassName =
  "inline-flex h-12 w-full items-center justify-center gap-2 border border-[#279ECE] bg-[#279ECE] px-5 text-sm font-semibold text-white shadow-lg shadow-[#279ECE]/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1F7FA8] focus:outline-none focus:ring-2 focus:ring-[#279ECE] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:bg-[#279ECE] rounded-3xl";
const secondaryButtonClassName =
  "inline-flex h-11 w-full items-center justify-center gap-2 border border-[#279ECE] bg-white/75 px-5 text-sm font-semibold text-[#279ECE] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#279ECE] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:bg-white/75 rounded-3xl";

function getInitialCountdown(expiresAt?: string) {
  if (!expiresAt) {
    return 60;
  }

  const secondsUntilExpiry = Math.ceil(
    (new Date(expiresAt).getTime() - Date.now()) / 1000,
  );

  if (!Number.isFinite(secondsUntilExpiry) || secondsUntilExpiry <= 0) {
    return 60;
  }

  return Math.min(secondsUntilExpiry, 60);
}

export default function BrochureOtp({
  mobileNumber,
  productSlug,
  otpSessionId,
  expiresAt,
  message,
  onAuthorized,
  onUnauthorized,
}: BrochureOtpProps) {
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(() =>
    getInitialCountdown(expiresAt),
  );
  const [statusMessage, setStatusMessage] = useState(message);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [mandatoryConsent, setMandatoryConsent] = useState(false);
  const verificationInProgressRef = useRef(false);
  const maskedMobileNumber = `+${mobileNumber.slice(0, 2)} ${mobileNumber.slice(2, 5)}***${mobileNumber.slice(-4)}`;

  useEffect(() => {
    setCountdown(getInitialCountdown(expiresAt));
    setStatusMessage(message);
    setErrorMessage(null);
    setOtp("");
    setMandatoryConsent(false);
  }, [expiresAt, message, otpSessionId, mobileNumber]);

  useEffect(() => {
    if (countdown <= 0) {
      return;
    }

    const timerId = window.setInterval(() => {
      setCountdown((currentCountdown) => Math.max(currentCountdown - 1, 0));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [countdown]);

  const formattedCountdown = useMemo(() => {
    const minutes = Math.floor(countdown / 60)
      .toString()
      .padStart(2, "0");
    const seconds = (countdown % 60).toString().padStart(2, "0");

    return `${minutes}:${seconds}`;
  }, [countdown]);

  const handleVerify = async () => {
    if (verificationInProgressRef.current) {
      return;
    }

    if (!mandatoryConsent) {
      setErrorMessage("Please give your consent before verifying the OTP.");
      return;
    }

    if (otp.length !== 6) {
      setErrorMessage("Enter the 6-digit OTP.");
      return;
    }

    verificationInProgressRef.current = true;
    setIsVerifying(true);
    setErrorMessage(null);
    const viewerWindow = window.open("about:blank", "_blank");
    if (viewerWindow) {
      viewerWindow.opener = null;
    }

    try {
      const verifyResponse = await verifyOtp({
        mobileNumber,
        otp,
        otpSessionId,
      });

      if (verifyResponse.success === false) {
        throw new Error(verifyResponse.message || "Unable to verify OTP.");
      }
    } catch (error) {
      if (viewerWindow && !viewerWindow.closed) {
        viewerWindow.close();
      }
      setErrorMessage(
        getBrochureErrorMessage(error, "Network error. Please try again."),
      );
      setIsVerifying(false);
      verificationInProgressRef.current = false;
      return;
    }

    onAuthorized(viewerWindow);
    setIsVerifying(false);
    verificationInProgressRef.current = false;
  };

  const handleResend = async () => {
    if (!mandatoryConsent) {
      setErrorMessage("Please give your consent before resending the OTP.");
      return;
    }

    if (countdown > 0) {
      return;
    }

    setIsResending(true);
    setErrorMessage(null);

    try {
      const resendResponse = await resendOtp({
        mobileNumber,
        otpSessionId,
      });

      if (resendResponse.success === false) {
        throw new Error(resendResponse.message || "Unable to resend OTP.");
      }

      setOtp("");
      setStatusMessage(resendResponse.message || "OTP sent successfully.");
      setCountdown(getInitialCountdown(resendResponse.expiresAt));
    } catch (error) {
      setErrorMessage(
        getBrochureErrorMessage(error, "Network error. Please try again."),
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <form
      className="mt-3 space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void handleVerify();
      }}
    >
      <div>
        <h3 className="text-lg font-semibold text-[#0F2A3D]">
          Enter verification code
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#5C7696]">
          We've sent a 6-digit OTP to{" "}
          <span className="font-semibold text-[#279ECE]">
            {maskedMobileNumber}
          </span>
          .
        </p>
      </div>

      <div>
        <label htmlFor="brochure-otp" className={labelClassName}>
          OTP
        </label>
        <div className="mt-2">
          <InputOTP
            id="brochure-otp"
            name="otp"
            maxLength={6}
            value={otp}
            onChange={(value) => {
              setOtp(value.replace(/\D/g, ""));
              setErrorMessage(null);
            }}
            disabled={isVerifying || isResending}
            autoComplete="one-time-code"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={Boolean(errorMessage)}
            aria-describedby={
              errorMessage ? "brochure-otp-error" : "brochure-otp-help"
            }
            inputMode="numeric"
            pattern={REGEXP_ONLY_DIGITS}
          >
            <InputOTPGroup className="w-full justify-between gap-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className="h-10 w-10 border border-[#C7D9E6] bg-white/85 text-sm text-[#0F2A3D] shadow-sm rounded-xl first:rounded-xl last:rounded-xl focus:border-[#279ECE]"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        <p id="brochure-otp-help" className="mt-2 text-xs text-[#5C7696]">
          {countdown > 0
            ? `You can resend OTP in ${formattedCountdown}.`
            : "You can request a new OTP now."}
        </p>

        {statusMessage && !errorMessage && (
          <p className="mt-1.5 text-xs font-medium text-[#276A96]">
            {statusMessage}
          </p>
        )}

        {errorMessage && (
          <p id="brochure-otp-error" className={errorClassName} role="alert">
            {errorMessage}
          </p>
        )}
      </div>

      <div className="flex items-start gap-3">
        <input
          id="brochure-otp-mandatory-consent"
          type="checkbox"
          name="mandatoryConsent"
          checked={mandatoryConsent}
          onChange={(event) => setMandatoryConsent(event.target.checked)}
          required
          disabled={isVerifying || isResending}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#C7D9E6] text-[#279ECE] accent-[#279ECE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#279ECE] focus-visible:ring-offset-2 disabled:cursor-not-allowed"
        />
        <div className="min-w-0 text-xs leading-5 text-[#5C7696]">
          <label
            htmlFor="brochure-otp-mandatory-consent"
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
            htmlFor="brochure-otp-mandatory-consent"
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
            htmlFor="brochure-otp-mandatory-consent"
            className="cursor-pointer"
          >
            . I understand that Khanna Polyrib will use the information I provide
            to process and respond to my request. I confirm that I am 18 years
            or older, where applicable.
          </label>
        </div>
      </div>

      <button
        type="submit"
        disabled={
          !mandatoryConsent ||
          otp.length !== 6 ||
          isVerifying ||
          isResending
        }
        className={buttonClassName}
      >
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        {isVerifying ? "Verifying..." : "Verify OTP"}
      </button>

      <button
        type="button"
        onClick={handleResend}
        disabled={
          !mandatoryConsent ||
          countdown > 0 ||
          isResending ||
          isVerifying
        }
        className={secondaryButtonClassName}
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        {isResending ? "Resending..." : "Resend OTP"}
      </button>
    </form>
  );
}
