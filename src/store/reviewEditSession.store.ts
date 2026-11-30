import { create } from 'zustand';

import type { EditableReview } from '../hooks/useReviews';
import { DEFAULT_REVIEW_RATING, MAX_REVIEW_PHOTOS } from '../utils/reviewForm';

/**
 * 후기 수정 모달에 놓인 사진 한 장.
 *
 * 기존 사진은 imageKey를 그대로 되돌려 보내야 서버가 유지하고, 새로 고른
 * 사진은 저장할 때 업로드해서 key를 받는다. 그래서 둘을 구분해 들고 있는다.
 */
export type EditablePhoto =
  | { id: string; kind: 'existing'; imageKey: string; src: string }
  | { id: string; kind: 'new'; file: File; src: string };

export interface ReviewEditDraft {
  photos: EditablePhoto[];
  rating: number;
  content: string;
}

interface ReviewEditSession {
  /** 모달을 열 때마다 새로 붙는 번호. 늦게 끝난 제출이 다른 세션을 닫지 않게 한다. */
  id: number;
  /**
   * 모달을 연 history 항목(location.key). 데스크톱·모바일 뷰가 바뀌어도 같은
   * 항목이라 세션을 이어받고, 다른 화면으로 가면 맞지 않아 보이지 않는다.
   */
  ownerKey: string;
  review: EditableReview;
  draft: ReviewEditDraft;
  /**
   * 수정 요청을 보내는 중인지. 뷰가 바뀌면 화면의 mutation 상태는 처음부터
   * 다시 시작하므로, 중복 제출을 막으려면 세션에 들고 있어야 한다.
   */
  isSubmitting: boolean;
}

interface ReviewEditSessionState {
  session: ReviewEditSession | null;
  open: (ownerKey: string, review: EditableReview) => void;
  updateDraft: (
    ownerKey: string,
    update: (draft: ReviewEditDraft) => ReviewEditDraft
  ) => void;
  setSubmitting: (sessionId: number, isSubmitting: boolean) => void;
  /** sessionId를 주면 그 세션이 아직 열려 있을 때만 닫는다. */
  close: (ownerKey: string, sessionId?: number) => void;
}

export function createReviewEditDraft(review: EditableReview): ReviewEditDraft {
  return {
    photos: review.editableImages
      .slice(0, MAX_REVIEW_PHOTOS)
      .map(({ imageKey, imageUrl }) => ({
        id: `existing-${imageKey}`,
        kind: 'existing' as const,
        imageKey,
        src: imageUrl,
      })),
    rating: Math.min(
      Math.max(Math.round(review.rating ?? DEFAULT_REVIEW_RATING), 1),
      5
    ),
    content: review.content ?? '',
  };
}

let nextSessionId = 1;

// 새로 고른 사진의 미리보기 URL은 세션이 끝날 때 해제한다.
const revokeNewPhotos = (draft: ReviewEditDraft) =>
  draft.photos.forEach((photo) => {
    if (photo.kind === 'new') URL.revokeObjectURL(photo.src);
  });

/**
 * 후기 수정 모달의 열림 상태와 작성 중인 내용.
 *
 * 화면 안 state로 두면 1024px 경계를 넘을 때 뷰가 새로 마운트되면서 모달이
 * 닫히고 새로 고른 사진이 사라진다. 그래서 화면 밖에 두고 history 항목으로
 * 주인을 가린다. 한 번에 하나의 후기만 수정한다.
 */
export const useReviewEditSessionStore = create<ReviewEditSessionState>(
  (set, get) => ({
    session: null,
    open: (ownerKey, review) => {
      const previous = get().session;
      if (previous) revokeNewPhotos(previous.draft);
      set({
        session: {
          id: nextSessionId++,
          ownerKey,
          review,
          draft: createReviewEditDraft(review),
          isSubmitting: false,
        },
      });
    },
    updateDraft: (ownerKey, update) =>
      set((state) =>
        state.session?.ownerKey === ownerKey
          ? {
              session: {
                ...state.session,
                draft: update(state.session.draft),
              },
            }
          : state
      ),
    setSubmitting: (sessionId, isSubmitting) =>
      set((state) =>
        state.session?.id === sessionId
          ? { session: { ...state.session, isSubmitting } }
          : state
      ),
    close: (ownerKey, sessionId) => {
      const { session } = get();
      if (session?.ownerKey !== ownerKey) return;
      if (sessionId !== undefined && session.id !== sessionId) return;
      revokeNewPhotos(session.draft);
      set({ session: null });
    },
  })
);

const mountedOwners = new Map<string, number>();

/**
 * 모달을 쓰는 화면이 붙어 있는 동안 세션을 붙잡는다. 돌려주는 함수로 놓는다.
 *
 * 뷰 전환은 같은 커밋 안에서 떼었다 다시 붙이므로, 한 틱 뒤에도 붙은 화면이
 * 없을 때만(다른 화면으로 떠났을 때) 세션을 정리한다.
 */
export function retainReviewEditSession(ownerKey: string) {
  mountedOwners.set(ownerKey, (mountedOwners.get(ownerKey) ?? 0) + 1);

  return () => {
    const count = (mountedOwners.get(ownerKey) ?? 1) - 1;
    if (count > 0) {
      mountedOwners.set(ownerKey, count);
      return;
    }

    mountedOwners.delete(ownerKey);
    window.setTimeout(() => {
      if (!mountedOwners.has(ownerKey)) {
        useReviewEditSessionStore.getState().close(ownerKey);
      }
    }, 0);
  };
}
