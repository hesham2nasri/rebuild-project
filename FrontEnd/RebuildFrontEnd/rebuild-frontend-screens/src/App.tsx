import { ReactNode } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./Context/AuthContext";

import ChangePassword from "./pages/Profile/ChangePassword";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

import Home from "./pages/Reports/Home";
import AddReport from "./pages/Reports/AddReport";
import MyReports from "./pages/Reports/MyReports";
import ReportDetails from "./pages/Reports/ReportDetails";

import Profile from "./pages/Profile/Profile";
import EditProfile from "./pages/Profile/EditProfile";

import Tickets from "./pages/Tickets/Tickets";
import TicketDetails from "./pages/Tickets/TicketDetails";

import Dashboard from "./pages/Admin/Dashboard";
import ManageReports from "./pages/Admin/ManageReports";
import Users from "./pages/Admin/Users";
import AdminTickets from "./pages/Admin/AdminTickets";
import ManageRoles from "./pages/Admin/ManageRoles";
function Private({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function Admin({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  return isAdmin ? <>{children}</> : <Navigate to="/" replace />;
}

function SuperAdmin({ children }: { children: ReactNode }) {
  const { isSuperAdmin } = useAuth();
  return isSuperAdmin ? <>{children}</> : <Navigate to="/admin" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/"
        element={
          <Private>
            <Home />
          </Private>
        }
      />
      <Route
        path="/profile/change-password"
        element={
          <Private>
            <ChangePassword />
          </Private>
        }
      />
      <Route
        path="/admin/roles"
        element={
          <SuperAdmin>
            <ManageRoles />
          </SuperAdmin>
        }
      />
      <Route
        path="/reports/:id"
        element={
          <Private>
            <ReportDetails />
          </Private>
        }
      />
      <Route
        path="/add-report"
        element={
          <Private>
            <AddReport />
          </Private>
        }
      />
      <Route
        path="/my-reports"
        element={
          <Private>
            <MyReports />
          </Private>
        }
      />

      <Route
        path="/profile"
        element={
          <Private>
            <Profile />
          </Private>
        }
      />
      <Route
        path="/profile/edit"
        element={
          <Private>
            <EditProfile />
          </Private>
        }
      />

      <Route
        path="/tickets"
        element={
          <Private>
            <Tickets />
          </Private>
        }
      />
      <Route
        path="/tickets/:id"
        element={
          <Private>
            <TicketDetails />
          </Private>
        }
      />

      <Route
        path="/admin"
        element={
          <Admin>
            <Dashboard />
          </Admin>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <Admin>
            <ManageReports />
          </Admin>
        }
      />
      <Route
        path="/admin/users"
        element={
          <Admin>
            <Users />
          </Admin>
        }
      />
      <Route
        path="/admin/tickets"
        element={
          <Admin>
            <AdminTickets />
          </Admin>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
