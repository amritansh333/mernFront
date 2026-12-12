import api from "@/lib/api";
import axios from "axios";

export interface RequestOtpPayload {
  firstName: string;
  lastName: string;
  companyName?: string;
  email: string;
  mobileNumber: string;
  productId?: string;
  productSlug?: string;
  productName?: string;
  currentRoute?: string;
  sourceType?: "product" | "resources";
  sourcePage?: string;
  brochureId?: string;
  brochureSlug?: string;
  brochureName?: string;
}

export interface PublicBrochure {
  id: string;
  name: string;
  slug: string;
  description: string;
  previewUrl: string;
  isActive: boolean;
}

export interface PublicBrochureListResponse {
  success: boolean;
  data: PublicBrochure[];
  meta: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface RequestOtpResponse {
  success: boolean;
  message?: string;
  expiresAt?: string;
  otpSessionId?: string;
  submissionId?: string;
}

export interface VerifyOtpPayload {
  mobileNumber: string;
  otp: string;
  otpSessionId?: string;
}

export interface VerifyOtpResponse {
  success?: boolean;
  message?: string;
}

export interface ResendOtpPayload {
  mobileNumber: string;
  otpSessionId?: string;
}

export interface ResendOtpResponse {
  success?: boolean;
  message?: string;
  expiresAt?: string;
}

export interface DownloadBrochureResponse {
  success?: boolean;
  message?: string;
  downloadUrl?: string;
}

export interface BrochureSessionResponse {
  success?: boolean;
  authenticated?: boolean;
  isAuthenticated?: boolean;
  valid?: boolean;
  active?: boolean;
  message?: string;
  leadId?: string;
  submissionId?: string;
  productSlug?: string;
}

export function isBrochureAuthError(error: unknown) {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  return error.response?.status === 401 || error.response?.status === 403;
}

export function getBrochureErrorMessage(error: unknown, fallback: string) {
  const responseData = (
    error as {
      response?: {
        data?: {
          message?: string;
          error?: string;
        };
      };
      message?: string;
    }
  )?.response?.data;

  return (
    responseData?.message ||
    responseData?.error ||
    (error as { message?: string })?.message ||
    fallback
  );
}

function isSessionAuthenticated(data?: BrochureSessionResponse) {
  if (!data) {
    return false;
  }

  if (typeof data.authenticated === "boolean") {
    return data.authenticated;
  }

  if (typeof data.isAuthenticated === "boolean") {
    return data.isAuthenticated;
  }

  if (typeof data.valid === "boolean") {
    return data.valid;
  }

  if (typeof data.active === "boolean") {
    return data.active;
  }

  return data.success === true;
}

export async function requestOtp(
  payload: RequestOtpPayload,
): Promise<RequestOtpResponse> {
  const response = await api.post<RequestOtpResponse>(
    "/brochure/request-otp",
    payload,
  );

  return response.data;
}

export async function verifyOtp(
  payload: VerifyOtpPayload,
): Promise<VerifyOtpResponse> {
  const response = await api.post<VerifyOtpResponse>(
    "/brochure/verify-otp",
    payload,
  );

  return response.data;
}

export async function resendOtp(
  payload: ResendOtpPayload,
): Promise<ResendOtpResponse> {
  const response = await api.post<ResendOtpResponse>(
    "/brochure/resend-otp",
    payload,
  );

  return response.data;
}

export async function downloadBrochure(
  productSlug: string,
): Promise<DownloadBrochureResponse> {
  const response = await api.get<DownloadBrochureResponse>(
    `/brochure/download/${encodeURIComponent(productSlug)}`,
  );

  return response.data;
}

export async function checkBrochureSession(): Promise<boolean> {
  try {
    const response =
      await api.get<BrochureSessionResponse>("/brochure/session");

    return isSessionAuthenticated(response.data);
  } catch (error) {
    if (isBrochureAuthError(error)) {
      return false;
    }
    throw error;
  }
}

export async function listPublicBrochures(
  page = 1,
  search = "",
): Promise<PublicBrochureListResponse> {
  const response = await api.get<PublicBrochureListResponse>(
    "/brochure/public/brochures",
    { params: { page, search } },
  );
  return response.data;
}

export async function getBrochureSession(): Promise<BrochureSessionResponse | null> {
  try {
    const response =
      await api.get<BrochureSessionResponse>("/brochure/session");

    return isSessionAuthenticated(response.data) ? response.data : null;
  } catch (error) {
    if (isBrochureAuthError(error)) {
      return null;
    }

    throw error;
  }
}

export function startBrochureDownload(downloadUrl?: string) {
  if (!downloadUrl) {
    return;
  }

  const link = document.createElement("a");

  link.href = downloadUrl;
  link.rel = "noopener";
  link.target = "_blank";
  link.download = "";

  document.body.appendChild(link);
  link.click();
  link.remove();
}

function getBrochureApiBaseUrl() {
  return String(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
}

export function getAuthorizedBrochureViewUrl(productSlug: string) {
  const baseUrl = getBrochureApiBaseUrl();

  return `${baseUrl}/api/brochure/view/${encodeURIComponent(productSlug)}`;
}

export function getAuthorizedResourceBrochureViewUrl(brochureSlug: string) {
  const baseUrl = getBrochureApiBaseUrl();
  return `${baseUrl}/api/brochure/view/brochure/${encodeURIComponent(brochureSlug)}`;
}

export async function downloadAuthorizedResourceBrochure(
  brochureSlug: string,
  filename?: string,
) {
  const baseUrl = getBrochureApiBaseUrl();
  const eventId =
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const response = await fetch(
    `${baseUrl}/api/brochure/download/brochure/${encodeURIComponent(brochureSlug)}`,
    {
      credentials: "include",
      headers: { "X-Brochure-Event-Id": eventId },
    },
  );
  if (!response.ok) {
    throw new Error(
      response.status === 401 || response.status === 403
        ? "Your brochure authorization has expired."
        : "Unable to download the brochure.",
    );
  }
  const blob = await response.blob();
  if (!blob.size) throw new Error("The brochure PDF is empty.");
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename || `${brochureSlug}-brochure.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export async function trackAuthorizedResourceBrochureView(
  brochureSlug: string,
  eventId: string,
) {
  const baseUrl = getBrochureApiBaseUrl();
  const response = await fetch(
    `${baseUrl}/api/brochure/view/brochure/${encodeURIComponent(brochureSlug)}/track`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-Brochure-Event-Id": eventId,
      },
      body: JSON.stringify({ eventId }),
    },
  );
  if (!response.ok) throw new Error("Unable to record the brochure view.");
  return response.json();
}

export async function downloadAuthorizedBrochure(
  productSlug: string,
  filename?: string,
) {
  const baseUrl = getBrochureApiBaseUrl();

  const eventId =
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const response = await fetch(
    `${baseUrl}/api/brochure/download/${encodeURIComponent(productSlug)}`,
    {
      credentials: "include",
      headers: {
        "X-Brochure-Event-Id": eventId,
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      response.status === 401 || response.status === 403
        ? "Your brochure authorization has expired."
        : "Unable to download the brochure.",
    );
  }

  const blob = await response.blob();

  if (!blob.size) {
    throw new Error("The brochure PDF is empty.");
  }

  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = objectUrl;

  link.download =
    filename || `${productSlug.replace(/[^a-z0-9_-]/gi, "-")}-brochure.pdf`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export async function trackAuthorizedBrochureView(
  productSlug: string,
  eventId: string,
) {
  const baseUrl = getBrochureApiBaseUrl();

  const response = await fetch(
    `${baseUrl}/api/brochure/view/${encodeURIComponent(productSlug)}/track`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-Brochure-Event-Id": eventId,
      },
      body: JSON.stringify({
        eventId,
      }),
    },
  );

  if (!response.ok) {
    throw new Error(
      response.status === 401 || response.status === 403
        ? "Your brochure authorization has expired."
        : "Unable to record the brochure view.",
    );
  }

  return response.json();
}
