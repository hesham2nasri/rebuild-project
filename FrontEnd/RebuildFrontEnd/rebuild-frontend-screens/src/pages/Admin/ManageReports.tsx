import { useEffect, useMemo, useState } from "react";
import { Eye, Search, RefreshCcw } from "lucide-react";
import { Link } from "react-router-dom";
import WebLayout from "../../components/layout/WebLayout";
import { reportsApi } from "../../API/reportsApi";
import type { Report } from "../../types";

const statuses = ["Pending", "InProgress", "Done", "Rejected"];

const normalize = (res: any) => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res)) return res;
  return [];
};

export default function ManageReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await reportsApi.all();
      setReports(normalize(res));
    } catch (err) {
      console.error("Failed to load reports", err);
      setReports([]);
      setError(
        "فشل تحميل البلاغات. تأكد من صلاحيات الأدمن أو اتصال الباك إند.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(report: Report, status: string) {
    const id = report.id || report.reportId;
    if (!id) return;

    try {
      await reportsApi.updateStatus(id, status);
      await load();
    } catch (err) {
      console.error("Failed to update report status", err);
      alert("فشل تعديل حالة البلاغ");
    }
  }

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      const text =
        `${r.title || ""} ${r.description || ""} ${r.cityName || ""} ${r.categoryName || ""}`.toLowerCase();
      const matchesSearch = text.includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "All" || (r.status || "") === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter]);

  return (
    <WebLayout
      title="إدارة البلاغات"
      actions={
        <button
          onClick={load}
          className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-4 py-2 font-bold text-white"
        >
          <RefreshCcw size={17} />
          تحديث
        </button>
      }
    >
      <div className="space-y-5">
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="grid gap-3 md:grid-cols-[1fr_220px]">
            <label className="flex items-center gap-3 rounded-2xl border bg-slate-50 px-4">
              <Search size={20} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن بلاغ..."
                className="w-full bg-transparent py-3 outline-none"
              />
            </label>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-2xl border bg-slate-50 px-4 py-3 outline-none"
            >
              <option value="All">كل الحالات</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-600">
              {error}
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-white shadow-sm">
          {loading ? (
            <div className="p-8 text-center">جاري تحميل البلاغات...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-right text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-4">العنوان</th>
                    <th className="p-4">المدينة</th>
                    <th className="p-4">التصنيف</th>
                    <th className="p-4">الحالة</th>
                    <th className="p-4">الإعجابات</th>
                    <th className="p-4">تغيير الحالة</th>
                    <th className="p-4">تفاصيل</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((r) => {
                    const id = r.id || r.reportId;

                    return (
                      <tr key={id} className="border-t">
                        <td className="p-4">
                          <p className="font-black">{r.title}</p>
                          <p className="line-clamp-1 text-xs text-slate-500">
                            {r.description}
                          </p>
                        </td>

                        <td className="p-4">{r.cityName || "-"}</td>
                        <td className="p-4">{r.categoryName || "-"}</td>

                        <td className="p-4">
                          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                            {r.status || "-"}
                          </span>
                        </td>

                        <td className="p-4">{r.likesCount || 0}</td>

                        <td className="p-4">
                          <select
                            value={r.status || ""}
                            onChange={(e) => updateStatus(r, e.target.value)}
                            className="rounded-xl border px-3 py-2 outline-none"
                          >
                            <option value="">اختر</option>
                            {statuses.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="p-4">
                          {id ? (
                            <Link
                              to={`/reports/${id}`}
                              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-white"
                            >
                              <Eye size={16} />
                              مشاهدة
                            </Link>
                          ) : (
                            "-"
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {!filtered.length && (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-8 text-center text-slate-500"
                      >
                        لا توجد بلاغات مطابقة.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </WebLayout>
  );
}
