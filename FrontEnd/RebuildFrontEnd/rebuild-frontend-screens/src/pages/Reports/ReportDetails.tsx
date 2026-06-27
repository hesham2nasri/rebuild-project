import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  Send,
  Shapes,
} from "lucide-react";

import { reportsApi } from "../../API/reportsApi";
import type { Comment, Report } from "../../types";
import { imageUrl } from "../../utils/imageUrl";

export default function ReportDetails() {
  const { id } = useParams();

  const [report, setReport] = useState<Report | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [liked, setLiked] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);

  useEffect(() => {
    if (!id) return;

    loadReport();
    loadComments();
  }, [id]);

  async function loadReport() {
    const response = await reportsApi.one(id!);
    setReport(response.data);
  }

  async function loadComments() {
    const response = await reportsApi.comments(Number(id));
    setComments(response.data);
  }

  async function toggleLike() {
    if (!report || likeLoading) return;

    try {
      setLikeLoading(true);

      if (liked) {
        await reportsApi.unlike(report.reportId);
        setReport({
          ...report,
          likesCount: Math.max((report.likesCount || 0) - 1, 0),
        });
        setLiked(false);
      } else {
        await reportsApi.like(report.reportId);
        setReport({
          ...report,
          likesCount: (report.likesCount || 0) + 1,
        });
        setLiked(true);
      }
    } finally {
      setLikeLoading(false);
    }
  }

  async function addComment() {
    if (!text.trim() || !report) return;

    await reportsApi.addComment(report.reportId, text);
    setText("");
    await loadComments();
  }

  if (!report) {
    return (
      <main dir="rtl" className="min-h-screen bg-slate-100 p-8">
        <p className="text-right text-lg text-slate-600">
          جاري تحميل تفاصيل البلاغ...
        </p>
      </main>
    );
  }

  const img =
    report.reportImages?.[0]?.imageUrl || report.reportImages?.[0]?.url;

  return (
    <main dir="rtl" className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link
              to="/"
              className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-teal-700"
            >
              <ArrowRight size={18} />
              رجوع للرئيسية
            </Link>

            <h1 className="text-3xl font-bold text-slate-800">تفاصيل البلاغ</h1>
          </div>

          <button
            onClick={toggleLike}
            disabled={likeLoading}
            className={`flex items-center gap-2 rounded-2xl px-6 py-3 font-bold shadow-sm transition disabled:opacity-60 ${
              liked
                ? "bg-rose-600 text-white"
                : "bg-white text-slate-700 hover:bg-rose-50 hover:text-rose-600"
            }`}
          >
            <Heart size={20} fill={liked ? "currentColor" : "none"} />
            {liked ? "إلغاء الإعجاب" : "إعجاب"}
            <span>({report.likesCount || 0})</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="xl:col-span-2">
            <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
              {img ? (
                <img
                  src={imageUrl(img)}
                  alt={report.title}
                  className="h-[420px] w-full object-cover"
                />
              ) : (
                <div className="flex h-[420px] items-center justify-center bg-slate-200 text-slate-500">
                  لا توجد صورة لهذا البلاغ
                </div>
              )}

              <div className="p-7">
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-teal-100 px-4 py-2 text-sm font-bold text-teal-700">
                    {report.categoryName || "نوع غير محدد"}
                  </span>

                  <span className="rounded-full bg-sky-100 px-4 py-2 text-sm font-bold text-sky-700">
                    {report.cityName || "مدينة غير محددة"}
                  </span>

                  <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-bold text-orange-700">
                    {report.status || "Pending"}
                  </span>
                </div>

                <h2 className="mb-4 text-4xl font-bold text-slate-800">
                  {report.title}
                </h2>

                <p className="text-xl leading-10 text-slate-600">
                  {report.description}
                </p>
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-xl font-bold text-slate-800">
                معلومات البلاغ
              </h3>

              <Info
                icon={<Shapes />}
                label="نوع البلاغ"
                value={report.categoryName}
              />
              <Info icon={<MapPin />} label="المدينة" value={report.cityName} />
              <Info icon={<Flag />} label="الحالة" value={report.status} />
              <Info
                icon={<Heart />}
                label="الإعجابات"
                value={report.likesCount || 0}
              />
              <Info
                icon={<MessageCircle />}
                label="التعليقات"
                value={comments.length}
              />
              <Info
                icon={<Calendar />}
                label="تاريخ الإنشاء"
                value={report.createdAt?.slice(0, 10)}
              />
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-xl font-bold text-slate-800">
                التعليقات
              </h3>

              <div className="max-h-72 space-y-3 overflow-y-auto">
                {comments.length === 0 ? (
                  <p className="text-slate-500">لا توجد تعليقات بعد.</p>
                ) : (
                  comments.map((comment) => (
                    <div
                      key={comment.commentId || comment.id}
                      className="rounded-2xl bg-slate-50 p-4"
                    >
                      <p className="font-bold text-slate-700">
                        {comment.userName || "مستخدم"}
                      </p>
                      <p className="mt-1 text-slate-600">
                        {comment.commentText || comment.text}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-5 flex gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="اكتب تعليقاً..."
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-right outline-none focus:border-teal-600"
                />

                <button
                  onClick={addComment}
                  className="rounded-2xl bg-teal-700 px-4 text-white hover:bg-teal-800"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Info({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 py-4 last:border-0">
      <div className="flex items-center gap-3 text-slate-600">
        <span className="text-teal-700">{icon}</span>
        <span>{label}</span>
      </div>

      <b className="text-slate-800">{value || "-"}</b>
    </div>
  );
}
