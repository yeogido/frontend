import type { ComponentType, ReactNode } from 'react';

import ResponsiveSameTree from './ResponsiveSameTree';

interface ResponsiveWithSharedStateProps {
  /** createSharedPageState가 만든 Provider — 화면 상태 훅을 한 번만 실행한다. */
  readonly provider: ComponentType<{ children: ReactNode }>;
  readonly desktop: ReactNode;
  readonly mobile: ReactNode;
}

/**
 * Responsive처럼 데스크톱/모바일 뷰를 따로 그리되, 화면 상태는 위쪽 Provider에
 * 둔다. 뷰는 경계를 넘을 때 바뀌어도 올려 둔 사진·입력값은 그대로 남는다.
 */
function ResponsiveWithSharedState({
  provider: Provider,
  desktop,
  mobile,
}: ResponsiveWithSharedStateProps) {
  return (
    <ResponsiveSameTree
      render={(isDesktop) => (
        <Provider>{isDesktop ? desktop : mobile}</Provider>
      )}
    />
  );
}

export default ResponsiveWithSharedState;
