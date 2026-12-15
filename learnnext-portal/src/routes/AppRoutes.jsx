import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthLayout } from '@/layouts/AuthLayout';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { NAV_PATHS } from '@/portals/training-partner/navigation';
// Eager: these must render even when a chunk can't be downloaded (crash / offline)
import PageCrash from '@/pages/errors/PageCrash';
import Offline from '@/pages/errors/Offline';
import { PreviewFrame } from '@/pages/errors/components/ErrorScreen';
// Eager: the sign-in page paints together with its frame — loaded separately, the phone layout's white sheet started
// small and jumped up when the form arrived (PageSpeed layout shift 0.43)
import Login from '@/pages/auth/Login';
import { ProtectedRoute, SignedInRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './AuthRoutes';
import { OfflineGate } from './OfflineGate';
import { ByRole } from './ByRole';

/*
 * Route table. To add a page:
 *   1. create src/pages/<module>/<Page>.jsx (default export)
 *   2. add a lazy import + <Route> below inside the AdminLayout block
 *   3. add a nav item in src/config/navigation.js (gives sidebar entry, breadcrumb and title)
 */
// The signed-in shell (sidebar, header, search, notifications…) loads after sign-in, not with the sign-in page
const loadShell = () => import('@/layouts/AdminLayout');
const AdminLayout = lazy(() => loadShell().then((m) => ({ default: m.AdminLayout })));
// …but it starts downloading at the first tap or key press on the sign-in page, so it's ready by the time you're in
if (typeof window !== 'undefined') {
  const warm = () => {
    loadShell();
    window.removeEventListener('pointerdown', warm);
    window.removeEventListener('keydown', warm);
  };
  window.addEventListener('pointerdown', warm, { passive: true });
  window.addEventListener('keydown', warm);
}
const ForgotPassword = lazy(() => import('@/pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/auth/ResetPassword'));
const ResetSuccess = lazy(() => import('@/pages/auth/ResetSuccess'));
const ChooseRole = lazy(() => import('@/pages/auth/ChooseRole'));
const RoleComingSoon = lazy(() => import('@/pages/auth/RoleComingSoon'));

const Dashboard = lazy(() => import('@/portals/training-partner/dashboard/Dashboard'));
const Profile = lazy(() => import('@/pages/profile/Profile'));
const Clients = lazy(() => import('@/portals/training-partner/clients/Clients'));
const AddClient = lazy(() => import('@/portals/training-partner/clients/AddClient'));
const ClientDetail = lazy(() => import('@/portals/training-partner/clients/ClientDetail'));
const Projects = lazy(() => import('@/portals/training-partner/projects/Projects'));
const AddProject = lazy(() => import('@/portals/training-partner/projects/AddProject'));
const ProgramWorkspace = lazy(() => import('@/portals/training-partner/projects/ProgramWorkspace'));
const ManageContent = lazy(() => import('@/portals/training-partner/content/ManageContent'));
const ProgramContent = lazy(() => import('@/portals/training-partner/content/ProgramContent'));
const Facilitators = lazy(() => import('@/portals/training-partner/facilitators/Facilitators'));
const VerifyFacilitator = lazy(() => import('@/portals/training-partner/facilitators/VerifyFacilitator'));
const FacilitatorDetail = lazy(() => import('@/portals/training-partner/facilitators/FacilitatorDetail'));
const FacilitatorPortfolio = lazy(() => import('@/portals/training-partner/facilitators/FacilitatorPortfolio'));
const SupportDesk = lazy(() => import('@/portals/training-partner/support/SupportDesk'));
const Settings = lazy(() => import('@/portals/training-partner/settings/Settings'));
const MasterPage = lazy(() => import('@/portals/training-partner/settings/MasterPage'));
const UiPreview = lazy(() => import('@/portals/training-partner/ui-preview/UiPreview'));
const Placeholder = lazy(() => import('@/portals/training-partner/placeholder/Placeholder'));

// Super Admin's own pages (its portal lives in src/portals/super-admin) — served at the same addresses via ByRole
const SuperClients = lazy(() => import('@/portals/super-admin/SuperClients'));
const SuperClientForm = lazy(() => import('@/portals/super-admin/SuperClientForm'));
const SuperClientDetail = lazy(() => import('@/portals/super-admin/SuperClientDetail'));
// Participant's pages (its portal lives in src/portals/participant) — empty for now
const ParticipantPage = lazy(() => import('@/portals/participant/EmptyPage'));
const EventsCalendar = lazy(() => import('@/portals/participant/events/EventsCalendar'));
const MyLearnings = lazy(() => import('@/portals/participant/learnings/MyLearnings'));
const LearnerProject = lazy(() => import('@/portals/participant/learnings/LearnerProject'));
const LearnerProgram = lazy(() => import('@/portals/participant/learnings/LearnerProgram'));
// Logistics' pages (its portal lives in src/portals/logistics)
const LogisticsPrograms = lazy(() => import('@/portals/logistics/LogisticsPrograms'));
const LogisticsProgram = lazy(() => import('@/portals/logistics/LogisticsProgram'));
const LogisticsWeek = lazy(() => import('@/portals/logistics/LogisticsWeek'));
const LogisticsDashboard = lazy(() => import('@/portals/logistics/LogisticsDashboard'));
const LogisticsTrips = lazy(() => import('@/portals/logistics/LogisticsTrips'));

// Facilitator's (trainer's) pages (its portal lives in src/portals/facilitator)
const TrainerDashboard = lazy(() => import('@/portals/facilitator/TrainerDashboard'));
const TrainerProjects = lazy(() => import('@/portals/facilitator/TrainerProjects'));
const TrainerProgram = lazy(() => import('@/portals/facilitator/TrainerProgram'));
const ProgramKit = lazy(() => import('@/portals/facilitator/ProgramKit'));
const TrainerTickets = lazy(() => import('@/portals/facilitator/TrainerTickets'));
const AccountDetails = lazy(() => import('@/portals/facilitator/AccountDetails'));

// The facilitator's KYC form, opened from the emailed link — public (no sign-in), outside the app shell
const FacilitatorKyc = lazy(() => import('@/portals/facilitator/kyc/FacilitatorKyc'));

// Full-screen system pages
const NotFound = lazy(() => import('@/pages/errors/NotFound'));
const ServerError = lazy(() => import('@/pages/errors/ServerError'));
const ServiceUnavailable = lazy(() => import('@/pages/errors/ServiceUnavailable'));
const SessionExpired = lazy(() => import('@/pages/errors/SessionExpired'));

// Every nav item without a real page yet (generated from src/config/navigation.js)
const BUILT_PAGES = ['/dashboard', '/clients', '/projects', '/content', '/facilitators', '/settings', '/ui-preview'];
const PLACEHOLDER_PATHS = NAV_PATHS.filter((p) => !BUILT_PAGES.includes(p));

// UI Preview gallery: each system page opened in preview mode (safe actions)
const PREVIEWS = [
  ['404', <NotFound key="404" />],
  ['crash', <PageCrash key="crash" />],
  ['500', <ServerError key="500" />],
  ['503', <ServiceUnavailable key="503" />],
  ['offline', <Offline key="offline" />],
  ['session-expired', <SessionExpired key="session" />],
];

export function AppRoutes() {
  const { pathname } = useLocation();

  return (
    <ErrorBoundary resetKey={pathname} fallback={(error) => <PageCrash error={error} />}>
      <OfflineGate>
        <Suspense fallback={<LoadingState fullPage />}>
          <Routes>
            {/* One AuthLayout around both groups, so going from sign-in to the role picker only swaps the card's
                content — the page itself stays put (no remount / flicker) */}
            <Route element={<AuthLayout />}>
              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/reset-success" element={<ResetSuccess />} />
              </Route>
              {/* After sign-in: pick a role (accounts with several), or the "on its way" screen for roles not built yet */}
              <Route element={<SignedInRoute />}>
                <Route path="/choose-role" element={<ChooseRole />} />
                <Route path="/coming-soon" element={<RoleComingSoon />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route path="/dashboard" element={<ByRole byRole={{ participant: <ParticipantPage />, logistics: <LogisticsDashboard />, facilitator: <TrainerDashboard /> }}><Dashboard /></ByRole>} />
                <Route path="/my-learnings" element={<ByRole byRole={{ participant: <MyLearnings /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                <Route path="/my-learnings/:projectId" element={<ByRole byRole={{ participant: <LearnerProject /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                <Route path="/my-learnings/:projectId/:programId" element={<ByRole byRole={{ participant: <LearnerProgram /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                {/* Participant's other pages (menu + My Tickets in the sidebar footer) — empty for now */}
                <Route path="/events" element={<ByRole byRole={{ participant: <EventsCalendar /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                {['/certificates', '/manual', '/faqs'].map((path) => (
                  <Route key={path} path={path} element={<ByRole byRole={{ participant: <ParticipantPage /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                ))}
                <Route path="/tickets" element={<ByRole byRole={{ participant: <ParticipantPage />, facilitator: <TrainerTickets /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                {/* Facilitator: what they're certified for and deliver */}
                <Route path="/program-kit" element={<ByRole byRole={{ facilitator: <ProgramKit /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                <Route path="/account" element={<ByRole byRole={{ facilitator: <AccountDetails /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                {/* Logistics: every upcoming program and what's left to arrange */}
                <Route path="/programs" element={<ByRole byRole={{ logistics: <LogisticsPrograms /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                <Route path="/programs/:projectId/:programId" element={<ByRole byRole={{ logistics: <LogisticsProgram /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                <Route path="/this-week" element={<ByRole byRole={{ logistics: <LogisticsWeek /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                <Route path="/trips" element={<ByRole byRole={{ logistics: <LogisticsTrips /> }}><Navigate to="/dashboard" replace /></ByRole>} />
                {/* Legal pages (footer links), for every role — empty until the real text is added */}
                {['/privacy', '/cookies'].map((path) => (
                  <Route key={path} path={path} element={<ParticipantPage />} />
                ))}
                {/* The Facilitator's profile IS Account details (one page, with its own Security tab) */}
                <Route path="/profile" element={<ByRole byRole={{ facilitator: <Navigate to="/account" replace /> }}><Profile /></ByRole>} />
                {/* Super Admin sees its own clients (training partners) here; every other role the Training Partner pages */}
                <Route path="/clients" element={<ByRole byRole={{ 'super-admin': <SuperClients /> }}><Clients /></ByRole>} />
                <Route path="/clients/new" element={<ByRole byRole={{ 'super-admin': <SuperClientForm /> }}><AddClient /></ByRole>} />
                <Route path="/clients/:id" element={<ByRole byRole={{ 'super-admin': <SuperClientDetail /> }}><ClientDetail /></ByRole>} />
                <Route path="/clients/:id/edit" element={<ByRole byRole={{ 'super-admin': <SuperClientForm /> }}><AddClient /></ByRole>} />
                {/* The facilitator sees the same projects / workspaces, from the trainer's side */}
                <Route path="/projects" element={<ByRole byRole={{ facilitator: <TrainerProjects /> }}><Projects /></ByRole>} />
                <Route path="/projects/new" element={<AddProject />} />
                <Route path="/projects/:projectId/programs/:programId" element={<ByRole byRole={{ facilitator: <TrainerProgram /> }}><ProgramWorkspace /></ByRole>} />
                <Route path="/content" element={<ManageContent />} />
                <Route path="/content/:id" element={<ProgramContent />} />
                <Route path="/facilitators" element={<Facilitators />} />
                <Route path="/facilitators/:id/verify" element={<VerifyFacilitator />} />
                <Route path="/facilitators/:id" element={<FacilitatorDetail />} />
                <Route path="/support" element={<SupportDesk />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/settings/:slug" element={<MasterPage />} />
                <Route path="/ui-preview" element={<UiPreview />} />
                {/* Nav items without a real page yet — replace with the page component when it's built */}
                {PLACEHOLDER_PATHS.map((path) => (
                  <Route key={path} path={path} element={<Placeholder />} />
                ))}
              </Route>
              {/* A facilitator's portfolio: its own full page, outside the shell (opened in a new tab) */}
              <Route path="/facilitators/:id/portfolio" element={<FacilitatorPortfolio />} />
              {PREVIEWS.map(([key, page]) => (
                <Route key={key} path={`/preview/${key}`} element={<PreviewFrame>{page}</PreviewFrame>} />
              ))}
            </Route>

            {/* Public: a facilitator fills in their KYC from the link (signed in or not) */}
            <Route path="/kyc/:id" element={<FacilitatorKyc />} />

            {/* Real system pages — navigate here from API error handling (500 / 503 / 401) */}
            <Route path="/error" element={<ServerError />} />
            <Route path="/maintenance" element={<ServiceUnavailable />} />
            <Route path="/session-expired" element={<SessionExpired />} />

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            {/* Full-screen 404 outside the shell — works signed in or out */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </OfflineGate>
    </ErrorBoundary>
  );
}
