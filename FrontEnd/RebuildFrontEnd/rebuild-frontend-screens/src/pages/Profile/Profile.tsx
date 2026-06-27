import { Link } from "react-router-dom";
import { Mail, Phone, User, LogOut, Pen, Lock } from "lucide-react";
import { useAuth } from "../../Context/AuthContext";
import Button from "../../components/shared/Button";
import WebLayout from "../../components/layout/WebLayout";

export default function Profile() {
  const { user, logout } = useAuth();
  const name =
    user?.fullName ||
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
    "مستخدم";

  return (
    <WebLayout title="الملف الشخصي">
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <section className="rounded-3xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 grid h-28 w-28 place-items-center rounded-full bg-teal-700 text-5xl font-black text-white">
            {name[0]}
          </div>
          <h1 className="text-2xl font-black text-slate-800">{name}</h1>
          <p className="text-slate-500">{user?.email}</p>
          <div className="mt-6 space-y-3">
            <Link to="/profile/edit">
              <Button>
                <span className="flex justify-center gap-2">
                  <Pen /> تعديل الحساب
                </span>
              </Button>
            </Link>
            <Link to="/profile/change-password">
              <Button className="bg-slate-800 hover:bg-slate-900">
                <span className="flex justify-center gap-2">
                  <Lock /> تغيير كلمة المرور
                </span>
              </Button>
            </Link>
            <Button onClick={logout} className="bg-red-500 hover:bg-red-600">
              <span className="flex justify-center gap-2">
                <LogOut /> تسجيل الخروج
              </span>
            </Button>
          </div>
        </section>

        <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
          <Info icon={<User />} label="الاسم الكامل" value={name} />
          <Info icon={<Mail />} label="البريد الإلكتروني" value={user?.email} />
          <Info icon={<Phone />} label="رقم الهاتف" value={user?.phoneNumber} />

          <Info icon={<User />} label="الدور" value={user?.role || "User"} />
        </section>
      </div>
    </WebLayout>
  );
}

function Info({ icon, label, value }: any) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-5">
      <div className="text-teal-700">{icon}</div>
      <div className="text-left">
        <p className="text-sm text-slate-500">{label}</p>
        <b className="text-slate-800">{value || "-"}</b>
      </div>
    </div>
  );
}
