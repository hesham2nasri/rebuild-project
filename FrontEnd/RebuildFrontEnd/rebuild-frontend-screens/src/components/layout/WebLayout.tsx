import { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  PlusCircle,
  List,
  Headphones,
  UserCircle,
  LayoutDashboard,
  LogOut,
  Crown,
  ShieldCheck,
  Menu,
} from "lucide-react";
import { useAuth } from "../../Context/AuthContext";

type Props = {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
};

const baseItems = [
  { to: "/", label: "الرئيسية", icon: Home },
  { to: "/add-report", label: "إضافة بلاغ", icon: PlusCircle },
  { to: "/my-reports", label: "بلاغاتي", icon: List },
  { to: "/tickets", label: "المساعدة", icon: Headphones },
  { to: "/profile", label: "الملف الشخصي", icon: UserCircle },
];

export default function WebLayout({ title, children, actions }: Props) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const userName =
    user?.fullName ||
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
    "مستخدم";

  const items = isAdmin
    ? [
        ...baseItems,
        { to: "/admin", label: "لوحة التحكم", icon: LayoutDashboard },
        { to: "/admin/reports", label: "إدارة البلاغات", icon: ShieldCheck },
        { to: "/admin/users", label: "إدارة المستخدمين", icon: UserCircle },
        { to: "/admin/tickets", label: "إدارة التذاكر", icon: Headphones },
        ...(user?.role === "SuperAdmin"
          ? [{ to: "/admin/roles", label: "إدارة الصلاحيات", icon: Crown }]
          : []),
      ]
    : baseItems;

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
      <aside className="fixed right-0 top-0 z-40 hidden h-screen w-72 border-l border-slate-200 bg-white px-5 py-6 shadow-sm lg:block">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="mb-8 flex w-full items-center gap-3 text-right"
        >
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-700 font-bold text-white">
            إع
          </div>
          <div>
            <h1 className="text-xl font-black text-teal-700">إعادة إعمار</h1>
            <p className="text-xs text-slate-500">منصة البلاغات والدعم</p>
          </div>
        </button>

        <nav className="space-y-2">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition ${
                  isActive
                    ? "bg-teal-700 text-white shadow-sm"
                    : "text-slate-600 hover:bg-teal-50 hover:text-teal-700"
                }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-6 left-5 right-5">
          <div className="mb-3 rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-700">{userName}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-50 px-4 py-3 font-bold text-red-600 hover:bg-red-100"
          >
            <LogOut size={18} />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur lg:mr-72 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Menu className="text-teal-700 lg:hidden" />
            <div>
              <h2 className="text-2xl font-black text-slate-800">{title}</h2>
              <p className="text-sm text-slate-500">أهلاً {userName}</p>
            </div>
          </div>

          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      </header>

      <main className="lg:mr-72">
        <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
