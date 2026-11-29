import { useSearchParams } from 'react-router-dom';
import { useAdminCourseRegistrationStore } from '../../../store/adminCourseRegistration.store';

export function useAdminSelectionDay() {
  const [params] = useSearchParams();
  const totalDays = useAdminCourseRegistrationStore((state) => state.totalDays);
  const requested = Number(params.get('day'));
  const day =
    Number.isInteger(requested) && requested > 0
      ? Math.min(requested, Math.max(totalDays, 1))
      : 1;
  return { day, dayIndex: day - 1, totalDays };
}
