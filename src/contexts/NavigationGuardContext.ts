import { createContext, useCallback, useContext } from 'react';
import { useNavigate, type NavigateOptions, type To } from 'react-router-dom';

type RequestNavigation = (navigation: () => void) => void;

const runImmediately: RequestNavigation = (navigation) => navigation();

/**
 * 화면을 떠나는 동작을 한 번 거쳐 가게 하는 함수.
 * 기본값은 바로 실행하고, 저장하지 않은 변경이 있는 화면(프로필 편집 등)은
 * useUnsavedChangesGuard의 requestNavigation으로 감싸 확인창을 먼저 띄운다.
 * 링크(<a>)는 가드가 직접 잡으므로, 코드로 이동하는 헤더 검색·로그아웃이 이것을 쓴다.
 */
export const NavigationGuardContext =
  createContext<RequestNavigation>(runImmediately);

export function useNavigationGuard() {
  return useContext(NavigationGuardContext);
}

/** useNavigate와 같지만 NavigationGuardContext를 거쳐서 이동한다. */
export function useGuardedNavigate() {
  const navigate = useNavigate();
  const requestNavigation = useNavigationGuard();

  return useCallback(
    (to: To, options?: NavigateOptions) => {
      requestNavigation(() => {
        void navigate(to, options);
      });
    },
    [navigate, requestNavigation]
  );
}
