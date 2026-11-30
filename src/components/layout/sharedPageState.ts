import {
  createContext,
  createElement,
  useContext,
  type ReactNode,
} from 'react';

/**
 * 데스크톱·모바일 뷰가 같이 쓰는 화면 상태 훅을 라우트에서 한 번만 실행한다.
 *
 * 두 뷰가 각자 훅을 부르면 1024px 경계를 넘을 때 뷰가 새로 마운트되면서
 * 올려 둔 사진·입력값이 모두 사라진다. Provider가 훅을 들고 있고 뷰는
 * useSharedPageState로 같은 값을 읽으므로, 뷰가 바뀌어도 상태는 남는다.
 */
export function createSharedPageState<T>(
  usePageState: () => T,
  hookName: string
) {
  const Context = createContext<T | null>(null);

  function SharedPageStateProvider({ children }: { children: ReactNode }) {
    const value = usePageState();

    return createElement(Context.Provider, { value }, children);
  }

  function useSharedPageState(): T {
    const value = useContext(Context);

    if (value === null) {
      throw new Error(
        `${hookName}는 라우트의 상태 Provider 안에서만 쓸 수 있어요.`
      );
    }

    return value;
  }

  return { Provider: SharedPageStateProvider, useSharedPageState };
}
