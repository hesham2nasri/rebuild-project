import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  Trash2,
  Plus,
  Heart,
  MessageCircle,
  MapPin,
  Shapes,
  Flag,
  ImageOff,
} from "lucide-react";

import { reportsApi } from "../../API/reportsApi";
import type { Report } from "../../types";
import { imageUrl } from "../../utils/imageUrl";

export default function MyReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports() {
    try {
      setLoading(true);
      const response = await reportsApi.mine();
      setReports(response.data || []);
    } finally {
      setLoading(false);
    }
  }

  async function deleteReport(reportId: number) {
    const confirmed = window.confirm("هل أنت متأكد من حذف هذا البلاغ؟");
    if (!confirmed) return;

    await reportsApi.remove(reportId);
    await loadReports();
  }

  return (
    <main dir="rtl" className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-8 py-8">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">بلاغاتي</h1>
            <p className="mt-2 text-slate-500">
              تابع البلاغات التي قمت بإنشائها واعرض تفاصيل كل بلاغ.
            </p>
          </div>

          <Link
            to="/add-report"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 px-6 py-3 font-bold text-white shadow-sm hover:bg-teal-800"
          >
            <Plus size={20} />
            إضافة بلاغ جديد
          </Link>
        </div>

        {loading ? (
          <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-sm">
            جاري تحميل بلاغاتك...
          </div>
        ) : reports.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
            <h2 className="text-2xl font-bold text-slate-700">
              لا توجد بلاغات حالياً
            </h2>

            <p className="mt-3 text-slate-500">
              ابدأ بإضافة أول بلاغ ليظهر هنا.
            </p>

            <Link
              to="/add-report"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-6 py-3 font-bold text-white hover:bg-teal-800"
            >
              <Plus size={20} />
              إضافة بلاغ
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {reports.map((report) => {
              const reportId = Number(report.reportId);

              const img =
                report.reportImages?.[0]?.imageUrl ||
                report.reportImages?.[0]?.url;

              return (
                <article
                  key={reportId}
                  className="overflow-hidden rounded-3xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="grid grid-cols-1 md:grid-cols-[260px_1fr]">
                    {img ? (
                      <img
                        src={imageUrl(img)}
                        alt={report.title}
                        className="h-full min-h-[260px] w-full object-cover"
                      />
                    ) : (
                      <div className="flex min-h-[260px] items-center justify-center bg-slate-200 text-slate-500">
                        <div className="text-center">
                          <ImageOff className="mx-auto mb-2" size={34} />
                          لا توجد صورة
                        </div>
                      </div>
                    )}

                    <div className="flex min-h-[260px] flex-col p-6">
                      <div className="mb-4 flex flex-wrap gap-2">
                        <Badge
                          icon={<Shapes size={16} />}
                          text={report.categoryName || "نوع غير محدد"}
                          className="bg-teal-100 text-teal-700"
                        />

                        <Badge
                          icon={<MapPin size={16} />}
                          text={report.cityName || "مدينة غير محددة"}
                          className="bg-sky-100 text-sky-700"
                        />

                        <Badge
                          icon={<Flag size={16} />}
                          text={report.status || "Pending"}
                          className="bg-orange-100 text-orange-700"
                        />
                      </div>

                      <h2 className="text-2xl font-bold text-slate-800">
                        {report.title}
                      </h2>

                      <p className="mt-3 line-clamp-3 leading-7 text-slate-600">
                        {report.description}
                      </p>

                      <div className="mt-5 flex items-center gap-5 text-sm font-semibold text-slate-500">
                        <span className="flex items-center gap-1">
                          <Heart size={17} />
                          {report.likesCount || 0} إعجاب
                        </span>

                        <span className="flex items-center gap-1">
                          <MessageCircle size={17} />
                          {report.commentCount || 0} تعليق
                        </span>
                      </div>

                      <div className="mt-auto flex flex-wrap gap-3 pt-6">
                        <Link
                          to={`/reports/${reportId}`}
                          className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-3 font-bold text-slate-700 hover:bg-slate-200"
                        >
                          <Eye size={18} />
                          عرض التفاصيل
                        </Link>

                        <button
                          type="button"
                          onClick={() => deleteReport(reportId)}
                          className="inline-flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 size={18} />
                          حذف
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

function Badge({
  icon,
  text,
  className,
}: {
  icon: React.ReactNode;
  text: string;
  className: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold ${className}`}
    >
      {icon}
      {text}
    </span>
  );
}
