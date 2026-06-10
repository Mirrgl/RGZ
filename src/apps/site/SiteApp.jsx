import { createElement, lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Spinner from "../../components/Spinner/Spinner";
import { ToastProvider } from "../../components/Toast/Toast";
import { AuthProvider } from "../../context/AuthContext";
import Login from "../../pages/Login/Login";
import Register from "../../pages/Register/Register";
import WrongPage from "../../pages/WrongPage/WrongPage";
import ProtectedRoute from "../../utilities/protectedRoutes";
const Home = lazy(() => import("../../pages/Home/Home"));
const Detail = lazy(() => import("../../pages/Detail/Detail"));
const Form = lazy(() => import("../../pages/Form/Form"));
const siteRoutes = [["/", Home], ["/incidents/:id", Detail], ["/incidents/new", Form]];
function lazyElement(Component) {
  return <Suspense fallback={<Spinner />}>
      {createElement(Component)}
    </Suspense>;
}
function renderRoutes(routes) {
  return routes.map(([path, Component]) => <Route key={path} path={path} element={lazyElement(Component)} />);
}
export default function SiteApp() {
  return <AuthProvider appMode="site">
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute />}>
              {renderRoutes(siteRoutes)}
            </Route>

            <Route path="*" element={<WrongPage />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>;
}