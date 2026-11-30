import { apiClient, normalizeApiError } from './common';

import type {
  MyTermsResponse,
  TermsResponse,
  UpdateMyTermsRequest,
} from '../types/terms.type';

/** 현재 필수 약관 전문. 비로그인도 호출할 수 있다. */
export async function getTerms(): Promise<TermsResponse[]> {
  try {
    const { data } = await apiClient.get<TermsResponse[]>('/terms');

    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getMyTerms(): Promise<MyTermsResponse> {
  try {
    const { data } = await apiClient.get<MyTermsResponse>('/users/me/terms');

    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

/**
 * 기존 회원의 최초 동의·개정 약관 재동의. SERVICE와 PRIVACY를 각각 한 번씩,
 * 둘 다 agreed=true로 보낸다.
 */
export async function updateMyTerms(
  request: UpdateMyTermsRequest
): Promise<MyTermsResponse> {
  try {
    const { data } = await apiClient.put<MyTermsResponse>(
      '/users/me/terms',
      request
    );

    return data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
