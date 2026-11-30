import { Routes, Route } from 'react-router-dom';

import MainLayout from '../components/layout/MainLayout';
import AuthLayout from '../components/layout/AuthLayout';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import Responsive from '../components/layout/Responsive';
import ResponsiveSameTree from '../components/layout/ResponsiveSameTree';
import ResponsiveWithSharedState from '../components/layout/ResponsiveWithSharedState';
import AdminRoute from '../components/auth/AdminRoute';
import BusinessRoute from '../components/auth/BusinessRoute';

import HomePage from '../pages/home';
import HomeDesktopPage from '../pages/home/desktop';
import LoginPage from '../pages/auth/login';
import LoginDesktopPage from '../pages/auth/login/desktop';
import ForgotPasswordPage from '../pages/auth/forgot-password';
import ForgotPasswordDesktop from '../pages/auth/forgot-password/desktop/ForgotPasswordDesktop';
import ResetPasswordDesktop from '../pages/auth/forgot-password/desktop/ResetPasswordDesktop';
import ForgotPasswordResetPage from '../pages/auth/forgot-password/reset';
import SignupPage from '../pages/auth/signup';
import SignUpDesktopPage from '../pages/auth/signup/desktop';
import KakaoSignupPage from '../pages/auth/signup/kakao';
import KakaoCallbackPage from '../pages/auth/kakao-callback';
import NaverSignupPage from '../pages/auth/signup/naver';
import NaverCallbackPage from '../pages/auth/naver-callback';
import LocalCoursePage from '../pages/local-course';
import LocalCourseDesktopPage from '../pages/local-course/desktop';
import LocalCoursePopularPage from '../pages/local-course/popular';
import LocalCourseRecentPage from '../pages/local-course/recent';
import LocalCourseSearchPage from '../pages/local-course/search';
import FestivalPage from '../pages/festival';
import FestivalDesktopPage from '../pages/festival/desktop';
import FestivalOngoingPage from '../pages/festival/ongoing';
import FestivalRecentPage from '../pages/festival/recent';
import FestivalSearchPage from '../pages/festival/search';
import ReviewPage from '../pages/review';
import ReviewDesktopPage from '../pages/review/desktop';
import { ReviewFormStateProvider } from '../pages/review/hooks/useReviewForm';
import CourseRegionSearchPage from '../pages/course-region-search';
import YeogidoCoursePage from '../pages/yeogido-course';
import YeogidoCourseDesktopPage from '../pages/yeogido-course/desktop';
import YeogidoCoursePopularPage from '../pages/yeogido-course/popular';
import YeogidoCourseRecentPage from '../pages/yeogido-course/recent';
import YeogidoCourseSearchPage from '../pages/yeogido-course/search';
import YeogidoCourseSearchDesktopPage from '../pages/yeogido-course/search/desktop';
import LocalBusinessPage from '../pages/local-business';
import LocalBusinessDesktopPage from '../pages/local-business/desktop';
import LocalBusinessDetailPage from '../pages/detail/local-business';
import LocalBusinessDetailDesktopPage from '../pages/detail/local-business/desktop';
import LocalRecommendationPage from '../pages/local-recommendation';
import RegionSelectionDesktopPage from '../pages/local-recommendation/region-selection/desktop';
import AdminPage from '../pages/admin';
import AdminFestivalsOngoingPage from '../pages/admin/festivals/ongoing';
import AdminFestivalsRecentPage from '../pages/admin/festivals/recent';
import AdminPlaceSelectionPage from '../pages/admin/event-registration/place-selection';
import AdminEventBasicInfoPage from '../pages/admin/event-registration/basic-info';
import AdminEventPhotoTagPage from '../pages/admin/event-registration/photo-tag';
import AdminCoursesPage from '../pages/admin/courses';
import AdminCoursesPopularPage from '../pages/admin/courses/popular';
import AdminCoursesRecentPage from '../pages/admin/courses/recent';
import AdminCourseMockDetailPage from '../pages/admin/courses/detail';
import AdminCourseRegionSelectionPage from '../pages/admin/course-registration/region-selection';
import AdminCourseBasicInfoPage from '../pages/admin/course-registration/basic-info';
import AdminCoursePhotoTagPage from '../pages/admin/course-registration/photo-tag';
import AdminCourseEventSelectionPage from '../pages/admin/course-registration/event-selection';
import AdminCoursePlaceSelectionPage from '../pages/admin/course-registration/place-selection';
import AdminCourseVisitOrderPage from '../pages/admin/course-registration/visit-order';
import AdminCourseRegistrationPreviewPage from '../pages/admin/course-registration/preview';
import CourseBasicInfoPage from '../pages/local-recommendation/course-basic-info';
import CourseBasicInfoDesktopPage from '../pages/local-recommendation/course-basic-info/desktop';
import EventSelectionPage from '../pages/local-recommendation/event-selection';
import EventSelectionDesktopPage from '../pages/local-recommendation/event-selection/desktop';
import PlaceSelectionPage from '../pages/local-recommendation/place-selection';
import PlaceSelectionDesktopPage from '../pages/local-recommendation/place-selection/desktop';
import { PlaceSelectionPageStateProvider } from '../pages/local-recommendation/place-selection/usePlaceSelectionPage';
import TagSelectionPage from '../pages/local-recommendation/tag-selection';
import TagSelectionDesktopPage from '../pages/local-recommendation/tag-selection/desktop';
import TravelRecordPage from '../pages/travel-record';
import SharedTravelRecordPage from '../pages/travel-record/SharedTravelRecordPage';
import TravelRecordDesktopPage from '../pages/travel-record/desktop';
import TravelRecordRegionSelectionDesktopPage from '../pages/travel-record/desktop/create/RegionSelectionDesktopPage';
import DateSelectionDesktopPage from '../pages/travel-record/desktop/create/DateSelectionDesktopPage';
import PhotoSelectionDesktopPage from '../pages/travel-record/desktop/create/PhotoSelectionDesktopPage';
import FolderDecorationDesktopPage from '../pages/travel-record/desktop/create/FolderDecorationDesktopPage';
import TravelRecordDateSelectionPage from '../pages/travel-record/date-selection';
import TravelRecordDetailPage from '../pages/travel-record/detail/ResponsiveTravelRecordDetailPage';
import TravelRecordFolderDecorationPage from '../pages/travel-record/folder-decoration';
import TravelRecordPhotoSelectionPage from '../pages/travel-record/photo-selection';
import { PhotoSelectionPageStateProvider } from '../pages/travel-record/photo-selection/usePhotoSelectionPage';
import { FolderDecorationPageStateProvider } from '../pages/travel-record/folder-decoration/useFolderDecorationPage';
import TravelRecordRegionSelectionPage from '../pages/travel-record/region-selection';
import VisitOrderSelectionPage from '../pages/local-recommendation/visit-order-selection';
import VisitOrderSelectionDesktopPage from '../pages/local-recommendation/visit-order-selection/desktop';
import NotFoundPage from '../pages/not-found';
import YeogidoCourseDetailPage from '../pages/detail/yeogido-course';
import LocalCourseDetailPage from '../pages/detail/local-course';
import FestivalDetailPage from '../pages/detail/festival';
import FestivalDetailDesktopPage from '../pages/detail/festival/desktop';
import FestivalRelatedCoursesPage from '../pages/detail/festival/courses';
import FestivalCoursesDesktopPage from '../pages/detail/festival/courses/desktop';
import RegionInfoPage from '../pages/region-info';
import RegionInfoDesktopPage from '../pages/region-info/desktop';
import LikesPage from '../pages/likes';
import LikesDesktopPage from '../pages/likes/desktop';
import MyPostsPage from '../pages/my-posts';
import MyPostsDesktopPage from '../pages/my-posts/desktop';
import RecentReviewCoursesPage from '../pages/recent-review-courses';
import RecentViewedPage from '../pages/recent-viewed';
import RecentViewedDesktopPage from '../pages/recent-viewed/desktop';
import CourseReviewsPage from '../pages/course-reviews';
import CourseReviewsDesktopPage from '../pages/course-reviews/desktop';
import ProfilePage from '../pages/profile';
import ProfileEditPage from '../pages/profile/edit';
import FriendsPage from '../pages/friends';
import FriendQrAddPage from '../pages/friends/add';
import FriendRequestsPage from '../pages/friends/requests';
import FriendProfilePage from '../pages/friends/profile';
import BusinessVerificationPage from '../pages/business-verification/ResponsiveBusinessVerificationPage';
import BusinessPromotionRegistrationPage from '../pages/business-promotion-registration';
import TermsPage from '../pages/terms';
import TermsDesktopPage from '../pages/terms/desktop';

function AppRouter() {
  return (
    <Routes>
      <Route
        element={
          <Responsive desktop={<HomeDesktopPage />} mobile={<MainLayout />} />
        }
      >
        <Route path="/" element={<HomePage />} />
      </Route>

      <Route element={<MainLayout />}>
        <Route
          path="/terms"
          element={
            <Responsive desktop={<TermsDesktopPage />} mobile={<TermsPage />} />
          }
        />
        <Route
          path="/local-course/recent"
          element={<LocalCourseRecentPage />}
        />

        <Route
          path="/local-course/search"
          element={
            <Responsive
              desktop={<LocalCourseDesktopPage searchMode />}
              mobile={<LocalCourseSearchPage />}
            />
          }
        />

        <Route
          path="/festival"
          element={
            <Responsive
              desktop={<FestivalDesktopPage />}
              mobile={<FestivalPage />}
            />
          }
        />

        <Route path="/festival/ongoing" element={<FestivalOngoingPage />} />

        <Route path="/festival/recent" element={<FestivalRecentPage />} />

        <Route path="/festival/search" element={<FestivalSearchPage />} />

        <Route
          path="/festival/detail/:festivalId/courses"
          element={
            <Responsive
              desktop={<FestivalCoursesDesktopPage />}
              mobile={<FestivalRelatedCoursesPage />}
            />
          }
        />

        <Route
          path="/course-region-search"
          element={<CourseRegionSearchPage />}
        />

        <Route
          path="/region-info/:region"
          element={
            <Responsive
              desktop={<RegionInfoDesktopPage />}
              mobile={<RegionInfoPage />}
            />
          }
        />

        <Route
          path="/yeogido-course"
          element={
            <Responsive
              desktop={<YeogidoCourseDesktopPage />}
              mobile={<YeogidoCoursePage />}
            />
          }
        />

        <Route
          path="/yeogido-course/popular"
          element={
            <Responsive
              desktop={<YeogidoCourseDesktopPage defaultSort="인기순" />}
              mobile={<YeogidoCoursePopularPage />}
            />
          }
        />

        <Route
          path="/yeogido-course/recent"
          element={<YeogidoCourseRecentPage />}
        />

        <Route
          path="/yeogido-course/search"
          element={
            <Responsive
              desktop={<YeogidoCourseSearchDesktopPage />}
              mobile={<YeogidoCourseSearchPage />}
            />
          }
        />

        <Route
          path="/local-business"
          element={
            <Responsive
              desktop={<LocalBusinessDesktopPage />}
              mobile={<LocalBusinessPage />}
            />
          }
        />

        <Route
          path="/recent-review-courses"
          element={<RecentReviewCoursesPage />}
        />

        <Route
          path="/yeogido-course/detail/:courseId/reviews"
          element={
            <Responsive
              desktop={<CourseReviewsDesktopPage />}
              mobile={<CourseReviewsPage />}
            />
          }
        />

        <Route
          path="/local-course/detail/:courseId/reviews"
          element={
            <Responsive
              desktop={<CourseReviewsDesktopPage />}
              mobile={<CourseReviewsPage />}
            />
          }
        />

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminPage />} />
          <Route
            path="/admin/festivals/ongoing"
            element={<AdminFestivalsOngoingPage />}
          />
          <Route
            path="/admin/festivals/recent"
            element={<AdminFestivalsRecentPage />}
          />

          <Route
            path="/admin/courses"
            element={
              <Responsive
                desktop={<YeogidoCourseDesktopPage adminMode />}
                mobile={<AdminCoursesPage />}
              />
            }
          />
          <Route
            path="/admin/courses/popular"
            element={<AdminCoursesPopularPage />}
          />
          <Route
            path="/admin/courses/recent"
            element={<AdminCoursesRecentPage />}
          />
          <Route
            path="/admin/courses/detail/:courseId"
            element={<AdminCourseMockDetailPage />}
          />
        </Route>

        <Route
          path="/travel-record/shared/:token"
          element={<SharedTravelRecordPage />}
        />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/travel-record"
            element={
              <Responsive
                desktop={<TravelRecordDesktopPage />}
                mobile={<TravelRecordPage />}
              />
            }
          />
          <Route
            path="/travel-record/:folderId"
            element={<TravelRecordDetailPage />}
          />
          <Route
            path="/likes"
            element={
              <Responsive
                desktop={<LikesDesktopPage />}
                mobile={<LikesPage />}
              />
            }
          />
          <Route
            path="/recent-viewed"
            element={
              <Responsive
                desktop={<RecentViewedDesktopPage />}
                mobile={<RecentViewedPage />}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <Responsive
                desktop={<LikesDesktopPage />}
                mobile={<ProfilePage />}
              />
            }
          />
          <Route path="/account" element={<ProfilePage />} />
          <Route
            path="/friends"
            element={
              <Responsive
                desktop={<FriendsPage desktop />}
                mobile={<FriendsPage />}
              />
            }
          />
          <Route
            path="/friends/requests"
            element={
              <Responsive
                desktop={<FriendRequestsPage desktop />}
                mobile={<FriendRequestsPage />}
              />
            }
          />
          <Route
            path="/friends/add"
            element={
              <Responsive
                desktop={<FriendQrAddPage desktop />}
                mobile={<FriendQrAddPage />}
              />
            }
          />
          <Route
            path="/friends/:friendUserId"
            element={
              <Responsive
                desktop={<FriendProfilePage desktop />}
                mobile={<FriendProfilePage />}
              />
            }
          />
          <Route
            path="/my-posts"
            element={
              <Responsive
                desktop={<MyPostsDesktopPage />}
                mobile={<MyPostsPage />}
              />
            }
          />
        </Route>
      </Route>

      <Route
        element={
          <Responsive
            desktop={<LocalCourseDesktopPage />}
            mobile={<MainLayout />}
          />
        }
      >
        <Route path="/local-course" element={<LocalCoursePage />} />
        <Route
          path="/local-course/popular"
          element={<LocalCoursePopularPage />}
        />
      </Route>

      <Route element={<BusinessRoute />}>
        <Route
          path="/business-promotion-registration"
          element={<BusinessPromotionRegistrationPage />}
        />
        <Route
          path="/business-promotion-registration/:promotionId/edit"
          element={<BusinessPromotionRegistrationPage />}
        />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route
          path="/business-verification"
          element={<BusinessVerificationPage />}
        />
        <Route path="/profile/edit" element={<ProfileEditPage />} />
        <Route
          path="/local-recommendation"
          element={
            <Responsive
              desktop={<RegionSelectionDesktopPage />}
              mobile={<LocalRecommendationPage />}
            />
          }
        />
        <Route
          path="/local-recommendation/course-info"
          element={
            <Responsive
              desktop={<CourseBasicInfoDesktopPage />}
              mobile={<CourseBasicInfoPage />}
            />
          }
        />
        <Route
          path="/local-recommendation/tag-selection"
          element={
            <Responsive
              desktop={<TagSelectionDesktopPage />}
              mobile={<TagSelectionPage />}
            />
          }
        />

        <Route
          path="/travel-record/new"
          element={
            <Responsive
              desktop={<TravelRecordRegionSelectionDesktopPage />}
              mobile={<TravelRecordRegionSelectionPage />}
            />
          }
        />
        <Route
          path="/travel-record/:travelRecordId/edit"
          element={
            <Responsive
              desktop={<TravelRecordRegionSelectionDesktopPage />}
              mobile={<TravelRecordRegionSelectionPage />}
            />
          }
        />

        <Route
          path="/travel-record/date-selection"
          element={
            <Responsive
              desktop={<DateSelectionDesktopPage />}
              mobile={<TravelRecordDateSelectionPage />}
            />
          }
        />
        <Route
          path="/travel-record/:travelRecordId/edit/date"
          element={
            <Responsive
              desktop={<DateSelectionDesktopPage />}
              mobile={<TravelRecordDateSelectionPage />}
            />
          }
        />
        <Route
          path="/travel-record/photo-selection"
          element={
            <ResponsiveWithSharedState
              provider={PhotoSelectionPageStateProvider}
              desktop={<PhotoSelectionDesktopPage />}
              mobile={<TravelRecordPhotoSelectionPage />}
            />
          }
        />
        <Route
          path="/travel-record/:travelRecordId/edit/photos"
          element={
            <ResponsiveWithSharedState
              provider={PhotoSelectionPageStateProvider}
              desktop={<PhotoSelectionDesktopPage />}
              mobile={<TravelRecordPhotoSelectionPage />}
            />
          }
        />
        <Route
          path="/travel-record/folder-decoration"
          element={
            <ResponsiveWithSharedState
              provider={FolderDecorationPageStateProvider}
              desktop={<FolderDecorationDesktopPage />}
              mobile={<TravelRecordFolderDecorationPage />}
            />
          }
        />
        <Route
          path="/travel-record/:travelRecordId/edit/decorate"
          element={
            <ResponsiveWithSharedState
              provider={FolderDecorationPageStateProvider}
              desktop={<FolderDecorationDesktopPage />}
              mobile={<TravelRecordFolderDecorationPage />}
            />
          }
        />
        <Route
          path="/local-recommendation/visit-order-selection"
          element={
            <Responsive
              desktop={<VisitOrderSelectionDesktopPage />}
              mobile={<VisitOrderSelectionPage />}
            />
          }
        />
      </Route>

      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={
            <Responsive desktop={<LoginDesktopPage />} mobile={<LoginPage />} />
          }
        />
        <Route
          path="/forgot-password"
          element={
            <Responsive
              desktop={<ForgotPasswordDesktop />}
              mobile={<ForgotPasswordPage />}
            />
          }
        />
        <Route
          path="/forgot-password/reset"
          element={
            <Responsive
              desktop={<ResetPasswordDesktop />}
              mobile={<ForgotPasswordResetPage />}
            />
          }
        />
        <Route
          path="/signup"
          element={
            <Responsive
              desktop={<SignUpDesktopPage />}
              mobile={<SignupPage />}
            />
          }
        />
        <Route path="/signup/kakao" element={<KakaoSignupPage />} />
        <Route path="/signup/naver" element={<NaverSignupPage />} />
        <Route path="/auth/kakao/callback" element={<KakaoCallbackPage />} />
        <Route path="/auth/naver/callback" element={<NaverCallbackPage />} />
      </Route>
      <Route
        path="/yeogido-course/detail/:courseId"
        element={<YeogidoCourseDetailPage />}
      />
      <Route
        path="/local-course/detail/:courseId"
        element={<LocalCourseDetailPage />}
      />
      <Route
        path="/local-business/detail/:id"
        element={
          <Responsive
            desktop={<LocalBusinessDetailDesktopPage />}
            mobile={<LocalBusinessDetailPage />}
          />
        }
      />
      <Route
        path="/festival/detail/:festivalId"
        element={
          <Responsive
            desktop={<FestivalDetailDesktopPage />}
            mobile={<FestivalDetailPage />}
          />
        }
      />
      <Route
        path="/review"
        element={
          <ResponsiveWithSharedState
            provider={ReviewFormStateProvider}
            desktop={<ReviewDesktopPage />}
            mobile={<ReviewPage />}
          />
        }
      />

      <Route element={<AdminRoute />}>
        <Route
          path="/admin/event-registration/place-selection"
          element={
            <ResponsiveSameTree
              render={(desktop) => (
                <AdminPlaceSelectionPage desktop={desktop} />
              )}
            />
          }
        />
        <Route
          path="/admin/event-registration/basic-info"
          element={
            <ResponsiveSameTree
              render={(desktop) => (
                <AdminEventBasicInfoPage desktop={desktop} />
              )}
            />
          }
        />
        <Route
          path="/admin/event-registration/photo-tag"
          element={
            <ResponsiveSameTree
              render={(desktop) => <AdminEventPhotoTagPage desktop={desktop} />}
            />
          }
        />

        {/* 화면이 폭을 스스로 가르므로, 경계를 넘어도 다시 마운트하지 않는다. */}
        <Route
          path="/admin/course-registration/region-selection"
          element={
            <ResponsiveSameTree
              render={() => <AdminCourseRegionSelectionPage />}
            />
          }
        />
        <Route
          path="/admin/course-registration/basic-info"
          element={
            <ResponsiveSameTree render={() => <AdminCourseBasicInfoPage />} />
          }
        />
        <Route
          path="/admin/course-registration/photo-tag"
          element={
            <ResponsiveSameTree render={() => <AdminCoursePhotoTagPage />} />
          }
        />
        <Route
          path="/admin/course-registration/event-selection"
          element={
            <ResponsiveSameTree
              render={() => <AdminCourseEventSelectionPage />}
            />
          }
        />
        <Route
          path="/admin/course-registration/place-selection"
          element={
            <ResponsiveSameTree
              render={() => <AdminCoursePlaceSelectionPage />}
            />
          }
        />
        <Route
          path="/admin/course-registration/visit-order"
          element={
            <ResponsiveSameTree render={() => <AdminCourseVisitOrderPage />} />
          }
        />
        <Route
          path="/admin/course-registration/preview"
          element={<AdminCourseRegistrationPreviewPage />}
        />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route
          path="/local-recommendation/event-selection"
          element={
            <Responsive
              desktop={<EventSelectionDesktopPage />}
              mobile={<EventSelectionPage />}
            />
          }
        />

        <Route
          path="/local-recommendation/place-selection"
          element={
            <ResponsiveWithSharedState
              provider={PlaceSelectionPageStateProvider}
              desktop={<PlaceSelectionDesktopPage />}
              mobile={<PlaceSelectionPage />}
            />
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRouter;
