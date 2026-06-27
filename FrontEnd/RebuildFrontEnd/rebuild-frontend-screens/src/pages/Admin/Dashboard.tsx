import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Headphones,
  Users,
  ShieldCheck,
} from "lucide-react";
import WebLayout from "../../components/layout/WebLayout";
import { reportsApi } from "../../API/reportsApi";
import { usersApi } from "../../API/usersApi";
import { supportApi } from "../../API/supportApi";
import type { Report, Ticket, User } from "../../types";

export default function Dashboard() {
  const [reports, setReports] = useState<Report[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  const normalize = (res: any) => {
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.data?.data)) return res.data.data;
    if (Array.isArray(res)) return res;
    return [];
  };

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      setLoading(true);

      const [reportsRes, usersRes, ticketsRes] = await Promise.allSettled([
        reportsApi.all(),
        usersApi.all(),
        supportApi.tickets(),
      ]);

      if (!mounted) return;

      if (reportsRes.status === "fulfilled") {
        setReports(normalize(reportsRes.value));
      }

      if (usersRes.status === "fulfilled") {
        setUsers(normalize(usersRes.value));
      }

      if (ticketsRes.status === "fulfilled") {
        setTickets(normalize(ticketsRes.value));
      }

      setLoading(false);
    }

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, []);

  const done = reports.filter((r) =>
    (r.status || "").toLowerCase().includes("done"),
  ).length;

  const pending = reports.filter((r) =>
    (r.status || "").toLowerCase().includes("pending"),
  ).length;

  const openTickets = tickets.filter((t) =>
    (t.status || "").toLowerCase().includes("open"),
  ).length;

  return (
    <WebLayout title="لوحة تحكم الأدمن">
      {loading ? (
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
          جاري تحميل بيانات لوحة التحكم...
        </div>
      ) : (
        <div className="space-y-6">
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Stat
              icon={<AlertCircle />}
              label="كل البلاغات"
              value={reports.length}
            />
            <Stat icon={<CheckCircle />} label="بلاغات منجزة" value={done} />
            <Stat icon={<Clock />} label="قيد الانتظار" value={pending} />
            <Stat
              icon={<Headphones />}
              label="تذاكر مفتوحة"
              value={openTickets}
            />
          </section>

          <section className="grid gap-6 xl:grid-cols-3">
            <LinkCard
              to="/admin/reports"
              icon={<ShieldCheck />}
              title="إدارة البلاغات"
              desc="عرض البلاغات، البحث، الفلترة، وتغيير الحالة."
            />
            <LinkCard
              to="/admin/users"
              icon={<Users />}
              title="إدارة المستخدمين"
              desc="عرض المستخدمين، الحظر، وتعديل الصلاحيات."
            />
            <LinkCard
              to="/admin/tickets"
              icon={<Headphones />}
              title="إدارة التذاكر"
              desc="عرض تذاكر الدعم، فتح المحادثة، والرد على المستخدم."
            />
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-black">آخر البلاغات</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-right text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-4">العنوان</th>
                    <th className="p-4">المدينة</th>
                    <th className="p-4">التصنيف</th>
                    <th className="p-4">الحالة</th>
                    <th className="p-4">الإعجابات</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.slice(0, 6).map((r) => (
                    <tr key={r.id || r.reportId} className="border-t">
                      <td className="p-4 font-bold">{r.title}</td>
                      <td className="p-4">{r.cityName || "-"}</td>
                      <td className="p-4">{r.categoryName || "-"}</td>
                      <td className="p-4">{r.status || "-"}</td>
                      <td className="p-4">{r.likesCount || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </WebLayout>
  );
}

function Stat({ icon, label, value }: any) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm">
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-teal-700">
        {icon}
      </div>
      <p className="text-3xl font-black">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  );
}

function LinkCard({ to, icon, title, desc }: any) {
  return (
    <Link
      to={to}
      className="rounded-3xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-teal-700 text-white">
        {icon}
      </div>
      <h3 className="text-xl font-black">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-500">{desc}</p>
    </Link>
  );
}
