import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, AlertCircle, FolderOpen, FileText } from "lucide-react";

import { reportsApi, lookupApi } from "../../API/reportsApi";
import type { Report, Category } from "../../types";
import ReportCard from "../../components/shared/ReportCard";
import WebLayout from "../../components/layout/WebLayout";

export default function Home() {
  const [reports, setReports] = useState<Report[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");
        const [reportsRes, categoriesRes] = await Promise.all([
          reportsApi.all(),
          lookupApi.categories(),
        ]);
        setReports(reportsRes.data);
        setCategories(categoriesRes.data);
      } catch (err) {
        console.log("Home load error:", err);
        setError("تعذر تحميل البلاغات");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredReports = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return reports.filter((report) => {
      const title = report.title?.toLowerCase() || "";
      const city = report.cityName?.toLowerCase() || "";
      const category = report.categoryName || "";
      const matchesSearch = !keyword || title.includes(keyword) || city.includes(keyword);
      const matchesCategory = selectedCategory === "all" || category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [reports, search, selectedCategory]);

  return (
    <WebLayout
      title="الرئيسية"
      actions={
        <Link
          to="/add-report"
          className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-4 py-3 text-sm font-bold text-white hover:bg-teal-800"
        >
          <Plus size={18} />
          إضافة بلاغ
        </Link>
      }
    >
      <section className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-sm md:col-span-2">
          <p className="mb-2 text-sm font-bold text-teal-700">إعادة إعمار</p>
          <h1 className="text-3xl font-black text-slate-800">تابع البلاغات وساهم في دعم المتضررين</h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-500">
            ابحث عن البلاغات حسب العنوان أو المدينة، وافتح التفاصيل للتفاعل بالتعليقات والإعجابات.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-3xl bg-teal-700 p-5 text-white shadow-sm">
            <FileText className="mb-3" />
            <p className="text-3xl font-black">{reports.length}</p>
            <p className="text-sm text-teal-50">إجمالي البلاغات</p>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <FolderOpen className="mb-3 text-teal-700" />
            <p className="text-3xl font-black text-slate-800">{categories.length}</p>
            <p className="text-sm text-slate-500">الفئات</p>
          </div>
        </div>
      </section>

      <section className="mb-6 rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-1 items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
            <Search className="text-slate-400" />
            <input
              className="w-full bg-transparent text-right outline-none"
              placeholder="ابحث باسم البلاغ أو المدينة..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 lg:max-w-xl">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`shrink-0 rounded-2xl px-5 py-3 text-sm font-bold ${
                selectedCategory === "all" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              الكل
            </button>
            {categories.map((category) => {
              const id = category.categoryId ?? category.id;
              const name = category.categoryName ?? category.name ?? "";
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedCategory(name)}
                  className={`shrink-0 rounded-2xl px-5 py-3 text-sm font-bold ${
                    selectedCategory === name ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl font-black text-slate-800">آخر البلاغات</h3>
        <span className="rounded-full bg-teal-50 px-4 py-2 text-sm font-bold text-teal-700">
          {filteredReports.length} بلاغ
        </span>
      </div>

      {loading && <p className="rounded-2xl bg-white p-5 text-center text-slate-500 shadow-sm">جاري تحميل البلاغات...</p>}
      {error && <p className="flex items-center justify-center gap-2 rounded-2xl bg-red-50 p-5 text-center text-red-600"><AlertCircle size={20} />{error}</p>}
      {!loading && !error && filteredReports.length === 0 && <p className="rounded-2xl bg-white p-5 text-center text-slate-500 shadow-sm">لا توجد بلاغات حالياً</p>}
      {!loading && !error && filteredReports.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredReports.map((report) => <ReportCard key={report.reportId} report={report} />)}
        </div>
      )}
    </WebLayout>
  );
}
