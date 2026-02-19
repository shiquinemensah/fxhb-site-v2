import { Outlet } from "react-router-dom";
import DashboardNav from "../components/DashboardNav/DashboardNav";

export default function AuthedLayout() {
  return (
    <div className="tvDash">
      <DashboardNav />
      <Outlet />
    </div>
  );
}