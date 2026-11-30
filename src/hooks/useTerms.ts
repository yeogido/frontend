import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getMyTerms, getTerms, updateMyTerms } from '../apis/terms.api';
import { useAuthStore } from '../store/auth.store';
import type {
  MyTermsResponse,
  TermsResponse,
  UpdateMyTermsRequest,
} from '../types/terms.type';
import {
  TERMS_UNAVAILABLE_CODE,
  TERMS_VERSION_CHANGED_CODE,
  isTermsErrorCode,
} from '../utils/termsErrorMessage';

export const TERMS_QUERY_KEY = ['terms'];

// 로그아웃은 auth store만 비우고 쿼리 캐시는 남긴다. 동의 상태는 계정마다 달라서
// userId를 key에 넣어 다른 계정으로 로그인했을 때 이전 계정의 값이 보이지 않게 한다.
export const MY_TERMS_QUERY_PREFIX = ['myTerms'];

export const getMyTermsQueryKey = (userId: number | null) => [
  ...MY_TERMS_QUERY_PREFIX,
  userId,
];

/** 현재 필수 약관 전문(SERVICE, PRIVACY). 비로그인도 조회한다. */
export function useTerms(enabled = true) {
  return useQuery<TermsResponse[], Error>({
    queryKey: TERMS_QUERY_KEY,
    queryFn: getTerms,
    enabled,
    // 개정 약관은 동의 시점의 최신 값이어야 하므로 오래 캐시하지 않는다. 버전이
    // 바뀌어 동의가 거절되면(TERMS4091) 아래 mutation이 이 쿼리를 다시 받는다.
    staleTime: 60 * 1000,
    // 약관이 아직 등록되지 않은 503은 다시 요청해도 같으므로 반복하지 않는다.
    retry: (failureCount, error) =>
      !isTermsErrorCode(error, TERMS_UNAVAILABLE_CODE) && failureCount < 1,
  });
}

/** 내 필수 약관 동의 상태. 로그인한 경우에만 조회한다. */
export function useMyTerms(enabled = true) {
  const userId = useAuthStore((state) => state.userId);

  return useQuery<MyTermsResponse, Error>({
    queryKey: getMyTermsQueryKey(userId),
    queryFn: getMyTerms,
    enabled: enabled && userId !== null,
    // 앱을 쓰는 동안 화면을 옮기거나 창으로 돌아올 때마다 다시 받지 않게 한다.
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) =>
      !isTermsErrorCode(error, TERMS_UNAVAILABLE_CODE) && failureCount < 1,
  });
}

/**
 * 약관 동의(최초·재동의). 성공 응답이 동의 상태 전체를 주므로 조회 캐시에 바로 반영한다.
 *
 * TERMS4091(약관 변경)에는 최신 버전이 들어 있지 않다. 여기서는 약관만 다시
 * 받아 두고, 요청을 자동으로 다시 보내지 않는다. 화면이 바뀐 약관을 보여 주고
 * 사용자가 다시 동의한 뒤에 새 버전으로 요청해야 한다.
 */
export function useAgreeToTerms() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.userId);

  return useMutation<MyTermsResponse, Error, UpdateMyTermsRequest>({
    mutationFn: updateMyTerms,
    onSuccess: (myTerms) => {
      queryClient.setQueryData<MyTermsResponse>(
        getMyTermsQueryKey(userId),
        myTerms
      );
    },
    onError: (error) => {
      if (isTermsErrorCode(error, TERMS_VERSION_CHANGED_CODE)) {
        void queryClient.invalidateQueries({ queryKey: TERMS_QUERY_KEY });
      }
    },
  });
}
