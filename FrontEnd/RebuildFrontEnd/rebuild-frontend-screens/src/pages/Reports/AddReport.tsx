import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ImagePlus, Send } from "lucide-react";

import Button from "../../components/shared/Button";
import Input from "../../components/shared/Input";
import { lookupApi, reportsApi } from "../../API/reportsApi";
import type { Category, City } from "../../types";
import WebLayout from "../../components/layout/WebLayout";
import MapPicker from "../../components/shared/MapPicker";

function toBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AddReport() {
  const navigate = useNavigate();
  const [cats, setCats] = useState<Category[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    estimatedCost: 0,
    categoryId: "",
    cityId: "",
    latitude: null as number | null,
    longitude: null as number | null,
  });
  function selectDetectedCity(cityName: string) {
    const normalized = cityName.trim().toLowerCase();

    const city = cities.find((c) => {
      const name = (c.cityName || c.name || "").trim().toLowerCase();
      return name.includes(normalized) || normalized.includes(name);
    });

    if (city) {
      setForm((prev) => ({
        ...prev,
        cityId: String(city.cityId || city.id),
      }));
    }
  }

  useEffect(() => {
    lookupApi.categories().then((r) => setCats(r.data));
    lookupApi.cities().then((r) => setCities(r.data));
  }, []);

  async function files(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(e.target.files || []);
    setImages(await Promise.all(selectedFiles.map(toBase64)));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (!form.latitude || !form.longitude) {
      alert("يجب تحديد موقع البلاغ من الخريطة");
      return;
    }

    if (!form.cityId) {
      alert("يجب اختيار المدينة");
      return;
    }

    setSubmitting(true);

    try {
      await reportsApi.create({
        ...form,
        categoryId: Number(form.categoryId),
        cityId: Number(form.cityId),
        estimatedCost: Number(form.estimatedCost),
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        imagesBase64: images,
      });

      navigate("/my-reports");
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <WebLayout title="إضافة بلاغ">
      <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <section className="space-y-5 rounded-3xl bg-white p-6 shadow-sm">
          <div>
            <h1 className="text-2xl font-black text-slate-800">
              معلومات البلاغ
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              اكتب تفاصيل واضحة وأرفق صوراً تساعد الإدارة على التحقق.
            </p>
          </div>

          <Input
            placeholder="عنوان البلاغ"
            value={form.title}
            onChange={(e: any) => setForm({ ...form, title: e.target.value })}
          />

          <textarea
            className="h-36 w-full rounded-2xl border border-slate-200 p-4 text-right outline-none focus:border-teal-600"
            placeholder="وصف البلاغ"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <Input
            type="number"
            placeholder="التكلفة التقديرية"
            value={form.estimatedCost}
            onChange={(e: any) =>
              setForm({ ...form, estimatedCost: e.target.value })
            }
          />

          <div className="grid gap-4 md:grid-cols-2">
            <select
              required
              className="w-full rounded-2xl border border-slate-200 bg-white p-4 outline-none focus:border-teal-600"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            >
              <option value="">نوع البلاغ</option>
              {cats.map((c) => (
                <option key={c.categoryId || c.id} value={c.categoryId || c.id}>
                  {c.categoryName || c.name}
                </option>
              ))}
            </select>

            <select
              required
              className="w-full rounded-2xl border border-slate-200 bg-white p-4 outline-none focus:border-teal-600"
              value={form.cityId}
              onChange={(e) => setForm({ ...form, cityId: e.target.value })}
            >
              <option value="">المدينة</option>
              {cities.map((c) => (
                <option key={c.cityId || c.id} value={c.cityId || c.id}>
                  {c.cityName || c.name}
                </option>
              ))}
            </select>
          </div>

          <section>
            <h3 className="mb-3 text-xl font-black text-slate-700">الصور</h3>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-teal-200 bg-teal-50 px-6 py-4 font-bold text-teal-700 hover:bg-teal-100">
              <ImagePlus />
              إضافة صور
              <input
                hidden
                multiple
                type="file"
                accept="image/*"
                onChange={files}
              />
            </label>
            <div className="mt-4 grid grid-cols-3 gap-3 md:grid-cols-5">
              {images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  className="h-28 w-full rounded-2xl object-cover"
                />
              ))}
            </div>
          </section>
        </section>
        <aside className="space-y-5 rounded-3xl bg-white p-6 shadow-sm">
          <div>
            <h3 className="text-xl font-black text-slate-700">الموقع</h3>
            <p className="mt-1 text-sm text-slate-500">
              اضغط على الخريطة لتحديد موقع البلاغ.
            </p>
          </div>

          <MapPicker
            latitude={form.latitude}
            longitude={form.longitude}
            onChange={(latitude, longitude) =>
              setForm({ ...form, latitude, longitude })
            }
            onCityDetected={selectDetectedCity}
          />

          <Button disabled={submitting}>
            <span className="flex justify-center gap-2">
              <Send />
              {submitting ? "جاري الإرسال..." : "إرسال البلاغ"}
            </span>
          </Button>
        </aside>
      </form>
    </WebLayout>
  );
}
