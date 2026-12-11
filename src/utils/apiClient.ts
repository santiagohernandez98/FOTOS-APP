/**
 * Safe API client for handling network requests, parsing JSON,
 * and intercepting HTML error responses gracefully.
 */

export class ApiError extends Error {
  status: number;
  details?: any;

  constructor(message: string, status: number = 500, details?: any) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function cleanErrorMessage(msg?: string | null): string {
  if (!msg) return "Ocurrió un error inesperado al procesar la solicitud.";
  
  const str = String(msg);
  if (
    str.includes("<!doctype") ||
    str.includes("<!DOCTYPE") ||
    str.includes("<html") ||
    str.includes("Unexpected token '<'") ||
    str.includes("is not valid JSON") ||
    str.includes("JSON.parse")
  ) {
    return "El servidor de IA está respondiendo con alta latencia o se encuentra saturado. Por favor, reintenta en unos instantes.";
  }

  if (
    str.includes("503") ||
    str.includes("UNAVAILABLE") ||
    str.includes("high demand") ||
    str.includes("alta demanda")
  ) {
    return "Los servidores de IA están experimentando alta demanda momentánea. Por favor, haz clic en Reintentar en unos instantes.";
  }

  try {
    const parsed = JSON.parse(str);
    if (parsed.error && (parsed.error.code === 503 || parsed.error.status === "UNAVAILABLE")) {
      return "Los servidores de IA están experimentando alta demanda momentánea. Por favor, haz clic en Reintentar en unos instantes.";
    }
    if (parsed.error?.message) return parsed.error.message;
  } catch {
    // not JSON string
  }

  return str;
}

export async function safeApiCall<T = any>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(endpoint, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options?.headers || {}),
      },
    });
  } catch (netErr: any) {
    console.error("Network error calling", endpoint, netErr);
    throw new ApiError(
      "No se pudo conectar con el servidor. Verifica tu conexión a internet o intenta de nuevo.",
      0
    );
  }

  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  const rawText = await response.text();

  let parsedJson: any = null;
  const looksLikeJson =
    contentType.includes("application/json") ||
    (rawText.trim().startsWith("{") && rawText.trim().endsWith("}")) ||
    (rawText.trim().startsWith("[") && rawText.trim().endsWith("]"));

  if (looksLikeJson) {
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      parsedJson = null;
    }
  }

  if (!response.ok) {
    if (!parsedJson) {
      if (
        rawText.includes("<!doctype") ||
        rawText.includes("<!DOCTYPE") ||
        rawText.includes("<html")
      ) {
        if (response.status === 504 || response.status === 502) {
          throw new ApiError(
            "El servidor de IA tardó demasiado en responder (Timeout). Por favor, intenta de nuevo.",
            response.status
          );
        }
        if (response.status === 413) {
          throw new ApiError(
            "La imagen o archivo es demasiado grande (máximo 15MB). Intenta con una imagen más liviana.",
            413
          );
        }
        if (response.status === 404) {
          throw new ApiError(
            "El servicio solicitado no está disponible temporalmente (404). Por favor, refresca la página.",
            404
          );
        }
        throw new ApiError(
          `El servicio no está disponible temporalmente (código HTTP ${response.status}). Intenta de nuevo en unos segundos.`,
          response.status
        );
      }

      throw new ApiError(
        rawText.slice(0, 160) || `Error del servidor (código ${response.status})`,
        response.status
      );
    }

    const message =
      parsedJson.error ||
      parsedJson.message ||
      "Error al procesar la solicitud en el servidor.";
    throw new ApiError(cleanErrorMessage(message), response.status, parsedJson.details);
  }

  // Response is OK, but did it return HTML instead of JSON?
  if (!parsedJson) {
    if (
      rawText.includes("<!doctype") ||
      rawText.includes("<!DOCTYPE") ||
      rawText.includes("<html")
    ) {
      throw new ApiError(
        "El servidor respondió con una página web en lugar de datos JSON. Por favor, reintenta en unos instantes.",
        500
      );
    }
    throw new ApiError("Respuesta inesperada del servidor.", 500);
  }

  return parsedJson as T;
}
