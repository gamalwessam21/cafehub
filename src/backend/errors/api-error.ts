export type ApiErrorCode =
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "ABORTED"
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "UNEXPECTED_RESPONSE"
  | "CONFIGURATION_ERROR";

export interface ApiErrorDetails {
  status?: number;
  code: ApiErrorCode;
  message: string;
  fieldErrors?: Record<string, string[]>;
  traceId?: string;
}

export class ApiError extends Error {
  readonly status?: number;
  readonly code: ApiErrorCode;
  readonly fieldErrors?: Record<string, string[]>;
  readonly traceId?: string;

  constructor(details: ApiErrorDetails) {
    super(details.message);
    this.name = "ApiError";
    this.status = details.status;
    this.code = details.code;
    this.fieldErrors = details.fieldErrors;
    this.traceId = details.traceId;
  }

  isAuthError(): boolean {
    return this.code === "UNAUTHORIZED" || this.code === "FORBIDDEN";
  }

  toUserMessage(lang: "en" | "ar" = "ar"): string {
    switch (this.code) {
      case "NETWORK_ERROR":
        return lang === "ar"
          ? "تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت وحاول مجددًا."
          : "Unable to reach the server. Check your connection and try again.";
      case "TIMEOUT":
        return lang === "ar"
          ? "انتهت مهلة الطلب. حاول مجددًا."
          : "The request timed out. Please try again.";
      case "UNAUTHORIZED":
        return lang === "ar"
          ? "انتهت جلستك أو بيانات الدخول غير صالحة. يرجى تسجيل الدخول مجددًا."
          : "Your session has expired or credentials are invalid. Please sign in again.";
      case "FORBIDDEN":
        return lang === "ar"
          ? "ليس لديك صلاحية لتنفيذ هذا الإجراء."
          : "You do not have permission to perform this action.";
      case "NOT_FOUND":
        return lang === "ar"
          ? "العنصر المطلوب غير موجود."
          : "The requested resource was not found.";
      case "CONFLICT":
        return this.message || (lang === "ar" ? "تعارض في البيانات الحالية." : "A data conflict occurred.");
      case "VALIDATION_ERROR":
        return this.message || (lang === "ar" ? "يرجى مراجعة الحقول المدخلة." : "Please check the submitted fields.");
      case "RATE_LIMITED":
        return lang === "ar"
          ? "طلبات كثيرة جدًا. انتظر قليلًا ثم حاول مجددًا."
          : "Too many requests. Please wait a moment and try again.";
      case "SERVER_ERROR":
        return lang === "ar"
          ? "حدث خطأ في الخادم. حاول مجددًا لاحقًا."
          : "A server error occurred. Please try again later.";
      case "CONFIGURATION_ERROR":
        return this.message;
      default:
        return lang === "ar" ? "حدث خطأ غير متوقع." : "An unexpected error occurred.";
    }
  }
}

export function classifyHttpStatus(status: number): ApiErrorCode {
  if (status === 400 || status === 422) return "VALIDATION_ERROR";
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 409) return "CONFLICT";
  if (status === 429) return "RATE_LIMITED";
  if (status >= 500) return "SERVER_ERROR";
  return "UNEXPECTED_RESPONSE";
}

export async function parseErrorResponse(response: Response): Promise<ApiError> {
  const code = classifyHttpStatus(response.status);
  let message = response.statusText || `HTTP ${response.status}`;
  let fieldErrors: Record<string, string[]> | undefined;
  let traceId: string | undefined;

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("json")) {
    try {
      const body = (await response.json()) as Record<string, unknown>;
      if (typeof body.detail === "string" && body.detail) message = body.detail;
      else if (typeof body.title === "string" && body.title) message = body.title;
      else if (typeof body.message === "string" && body.message) message = body.message;
      else if (typeof body.error === "string" && body.error) message = body.error;

      if (typeof body.traceId === "string") traceId = body.traceId;
      if (body.errors && typeof body.errors === "object" && !Array.isArray(body.errors)) {
        const parsed: Record<string, string[]> = {};
        for (const [k, v] of Object.entries(body.errors as Record<string, unknown>)) {
          if (Array.isArray(v)) {
            parsed[k] = v.filter((item): item is string => typeof item === "string");
          } else if (typeof v === "string") {
            parsed[k] = [v];
          }
        }
        if (Object.keys(parsed).length > 0) fieldErrors = parsed;
      }
    } catch {
      // Keep HTTP status fallback message when body is malformed JSON.
    }
  } else {
    try {
      const text = await response.text();
      if (text && text.length < 300) message = text;
    } catch {
      // Ignore unreadable text bodies.
    }
  }

  return new ApiError({ status: response.status, code, message, fieldErrors, traceId });
}

/**
 * Extracts the first matching backend ProblemDetails validation message for one or more field names
 * (case-insensitive match so PascalCase and camelCase server keys both resolve cleanly).
 */
export function firstFieldError(error: unknown, ...fieldNames: string[]): string | undefined {
  if (!(error instanceof ApiError) || !error.fieldErrors) return undefined;
  const entries = Object.entries(error.fieldErrors);
  for (const name of fieldNames) {
    const lower = name.toLowerCase();
    const hit = entries.find(([k]) => k.toLowerCase() === lower);
    if (hit && hit[1].length > 0) return hit[1][0];
  }
  return undefined;
}
