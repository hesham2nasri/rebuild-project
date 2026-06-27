import { Heart, MessageSquare, MapPin, User, Shapes } from "lucide-react";
import { Link } from "react-router-dom";

import type { Report } from "../../types";
import { getReportImages } from "../../utils/imageUrl";

export default function ReportCard({ report }: { report: Report }) {
  const reportId = report.id || report.reportId;
  const firstImage = getReportImages(report)[0];
  const detailsUrl = `/reports/${reportId}`;
  console.log("REPORT =", report);
  console.log("FIRST IMAGE =", firstImage);
  console.log("REPORT IMAGES =", report.reportImages);
  return (
    <article
      className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
      dir="rtl"
    >
      <Link to={detailsUrl} className="block">
        <div className="aspect-[16/10] overflow-hidden bg-slate-100">
          {firstImage ? (
            <img
              src={firstImage}
              loading="lazy"
              alt={report.title || "صورة البلاغ"}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="grid h-full place-items-center text-slate-400">
              لا توجد صورة
            </div>
          )}
        </div>
      </Link>

      <div className="p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
          <span className="flex items-center gap-1">
            <User size={15} />
            {report.userName || "مستخدم"}
          </span>

          <span className="flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 font-bold text-teal-700">
            <MapPin size={15} />
            {report.cityName || "المدينة"}
          </span>
        </div>

        <Link to={detailsUrl}>
          <h3 className="mb-2 line-clamp-1 text-xl font-black text-slate-800 hover:text-teal-700">
            {report.title}
          </h3>
        </Link>

        <p className="mb-4 line-clamp-2 min-h-12 text-sm leading-6 text-slate-500">
          {report.description}
        </p>

        <div className="mb-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
            <Shapes size={14} />
            {report.categoryName || "غير مصنف"}
          </span>

          <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
            {report.status || "Pending"}
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <Link
            to={detailsUrl}
            className="font-bold text-teal-700 hover:text-teal-800"
          >
            عرض التفاصيل
          </Link>

          <div className="flex gap-4 text-slate-500">
            <span className="flex items-center gap-1">
              {report.commentCount || 0}
              <MessageSquare size={18} />
            </span>

            <span className="flex items-center gap-1">
              {report.likesCount || 0}
              <Heart size={18} />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
