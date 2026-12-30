import axios, { type AxiosRequestConfig } from "axios";
import { ApiError } from "./apiError";

interface CommonResponse<T> {
  status: number;
  code: string;
  message: string;
  data: T;
}

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10_000,
});

function toApiError(error: unknown) {
  if (axios.isAxiosError<CommonResponse<null>>(error) && error.response) {
    const { status, data } = error.response;
    return new ApiError(
      data?.message ?? "요청을 처리하지 못했습니다.",
      data?.code ?? "UNKNOWN_ERROR",
      status,
    );
  }

  return new ApiError("서버에 연결하지 못했습니다.", "NETWORK_ERROR");
}

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  if (!import.meta.env.VITE_API_BASE_URL) {
    throw new ApiError(
      "API 주소가 설정되지 않았습니다. VITE_API_BASE_URL을 확인해 주세요.",
      "MISSING_API_BASE_URL",
    );
  }

  let body: CommonResponse<T>;

  try {
    const response = await instance.request<CommonResponse<T>>(config);
    body = response.data;
  } catch (error) {
    throw toApiError(error);
  }

  if (body?.data === undefined) {
    throw new ApiError(
      "서버 응답 형식이 올바르지 않습니다.",
      "INVALID_RESPONSE",
    );
  }

  return body.data;
}
