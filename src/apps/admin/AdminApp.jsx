import { createElement, lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminNav from "../../components/AdminNav/AdminNav";
import Spinner from "../../components/Spinner/Spinner";
import { ToastProvider } from "../../components/Toast/Toast";
import { AuthProvider } from "../../context/AuthContext";
import Login from "../../pages/Login/Login";
import WrongPage from "../../pages/WrongPage/WrongPage";
import AdminRoute from "../../utilities/AdminRoute";
const AdminIncidents = lazy(() => import("../../pages/AdminIncidents/AdminIncidents"));
const Detail = lazy(() => import("../../pages/Detail/Detail"));
const Form = lazy(() => import("../../pages/Form/Form"));
const Users = lazy(() => import("../../pages/Users/Users"));
const Checkpoints = lazy(() => import("../../pages/Checkpoints/Checkpoints"));
const CheckpointForm = lazy(() => import("../../pages/CheckpointForm/CheckpointForm"));
const Events = lazy(() => import("../../pages/Events/Events"));
const EventForm = lazy(() => import("../../pages/EventForm/EventForm"));
const AuditLog = lazy(() => import("../../pages/AuditLog/AuditLog"));
const adminRoutes = [["/", Events], ["/incidents", AdminIncidents], ["/incidents/new", () => <Form backBasePath="/incidents" />], ["/incidents/:id", () => <Detail backBasePath="/incidents" />], ["/users", Users], ["/checkpoints", Checkpoints], ["/checkpoints/new", CheckpointForm], ["/checkpoints/:id/edit", CheckpointForm], ["/events", Events], ["/events/new", EventForm], ["/events/:id/edit", EventForm], ["/audit-log", AuditLog]];
function lazyElement(Component) {
  return <Suspense fallback={<Spinner />}>
      {createElement(Component)}
    </Suspense>;
}
function AdminLayout() {
  return <>
      <AdminNav />
      <Routes>
        {adminRoutes.map(([path, Component]) => <Route key={path} path={path} element={lazyElement(Component)} />)}
      </Routes>
    </>;
}
export default function AdminApp() {
  return <AuthProvider appMode="admin">
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login allowRegister={false} />} />

            <Route element={<AdminRoute fallback="/login" />}>
              <Route path="*" element={<AdminLayout />} />
            </Route>

            <Route path="*" element={<WrongPage />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>;
}