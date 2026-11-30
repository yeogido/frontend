import { useTermsReagreement } from '../../hooks/useTermsReagreement';
import { useAuthStore } from '../../store/auth.store';
import TermsReagreementModal from './TermsReagreementModal';

function TermsReagreement() {
  const reagreement = useTermsReagreement();

  if (!reagreement.isOpen) return null;

  return <TermsReagreementModal reagreement={reagreement} />;
}

/**
 * 로그인한 기존 회원에게 필수 약관 재동의를 받는 전역 모달. 로그인 상태가 아니면 아무것도
 * 하지 않고, 계정이 바뀌면 상태(체크, 확인창)를 새로 시작한다.
 */
export default function TermsReagreementGate() {
  const userId = useAuthStore((state) => state.userId);
  const authGeneration = useAuthStore((state) => state.authGeneration);
  const authenticated = useAuthStore((state) => state.isAuthenticated);

  if (!authenticated || userId === null) return null;

  return <TermsReagreement key={`${userId}:${authGeneration}`} />;
}
