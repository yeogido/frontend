// 재동의 모달의 닫기 요청(X, ESC, 배경 클릭)과 "동의하지 않고 로그아웃할까요?" 확인창 흐름.
// React를 import하지 않아 Node 테스트 러너에서 그대로 검증한다.

export interface DismissState {
  /** 확인창이 떠 있다. 모달은 그 뒤에 남아 있다. */
  readonly isConfirmOpen: boolean;
  readonly isLoggingOut: boolean;
}

export interface DismissFlowDeps {
  readonly logout: () => Promise<void>;
}

export interface DismissFlow {
  readonly getState: () => DismissState;
  readonly subscribe: (listener: () => void) => () => void;
  /** X, ESC, 배경 클릭. 곧바로 닫거나 로그아웃하지 않고 확인창을 띄운다. */
  readonly requestDismiss: () => void;
  /** 확인창의 취소. 재동의 모달로 돌아간다. */
  readonly cancel: () => void;
  /** 확인창의 로그아웃. 한 번만 실행한다. */
  readonly confirm: () => Promise<void>;
  readonly updateDeps: (next: DismissFlowDeps) => void;
}

export function createReagreementDismissFlow(
  initialDeps: DismissFlowDeps
): DismissFlow {
  let deps = initialDeps;
  let state: DismissState = { isConfirmOpen: false, isLoggingOut: false };
  const listeners = new Set<() => void>();

  const setState = (patch: Partial<DismissState>) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  };

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    requestDismiss: () => {
      if (!state.isConfirmOpen && !state.isLoggingOut) {
        setState({ isConfirmOpen: true });
      }
    },
    cancel: () => {
      if (!state.isLoggingOut) setState({ isConfirmOpen: false });
    },
    confirm: async () => {
      if (!state.isConfirmOpen || state.isLoggingOut) return;

      setState({ isLoggingOut: true });

      try {
        await deps.logout();
      } finally {
        // 로그아웃하면 모달은 로그인 상태가 풀려 사라진다. 실패했을 때를 위해 되돌려 둔다.
        setState({ isLoggingOut: false, isConfirmOpen: false });
      }
    },
    updateDeps: (next) => {
      deps = next;
    },
  };
}
