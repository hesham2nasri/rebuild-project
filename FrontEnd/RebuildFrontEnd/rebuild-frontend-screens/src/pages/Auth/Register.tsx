import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Phone, User, MapPin, UserPlus } from "lucide-react";
import { useAuth } from "../../Context/AuthContext";
import { lookupApi } from "../../API/reportsApi";

type City = {
  id?: number;
  cityId?: number;
  name?: string;
  cityName?: string;
};

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [cities, setCities] = useState<City[]>([]);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    cityId: "",
  });

  const [loadingCities, setLoadingCities] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCities() {
      try {
        setLoadingCities(true);
        const res = await lookupApi.cities();
        console.log("Cities:", res.data);
        setCities(res.data);
      } catch (err) {
        console.log("City API error:", err);
        setError("تعذر تحميل المدن");
      } finally {
        setLoadingCities(false);
      }
    }

    loadCities();
  }, []);

  function updateField(name: string, value: string) {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.cityId) {
      setError("يرجى اختيار المدينة");
      return;
    }

    try {
      setLoading(true);

      await register({
        ...form,
        cityId: Number(form.cityId),
      });

      navigate("/login");
    } catch (err) {
      console.log("Register error:", err);
      setError("فشل إنشاء الحساب، تأكد من البيانات");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-sky-500 to-green-700 px-4 py-8"
    >
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-[32px] bg-white/95 px-8 py-9 shadow-xl"
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              إنشاء حساب جديد
            </h1>
            <p className="mt-1 text-gray-500">انضم إلى منصة إعادة الإعمار</p>
          </div>

          <UserPlus className="text-teal-700" size={52} />
        </div>

        {error && (
          <p className="mb-4 rounded-xl bg-red-50 p-3 text-center text-red-600">
            {error}
          </p>
        )}

        <div className="space-y-4">
          <div className="relative">
            <User className="absolute right-4 top-1/2 -translate-y-1/2 text-teal-700" />
            <input
              placeholder="الاسم الأول"
              value={form.firstName}
              onChange={(e) => updateField("firstName", e.target.value)}
              className="h-14 w-full rounded-2xl border border-gray-300 bg-white pr-12 pl-4 text-right outline-none focus:border-teal-700"
              required
            />
          </div>

          <div className="relative">
            <User className="absolute right-4 top-1/2 -translate-y-1/2 text-teal-700" />
            <input
              placeholder="الاسم الأخير"
              value={form.lastName}
              onChange={(e) => updateField("lastName", e.target.value)}
              className="h-14 w-full rounded-2xl border border-gray-300 bg-white pr-12 pl-4 text-right outline-none focus:border-teal-700"
              required
            />
          </div>

          <div className="relative">
            <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-teal-700" />
            <input
              type="email"
              placeholder="البريد الإلكتروني"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              className="h-14 w-full rounded-2xl border border-gray-300 bg-white pr-12 pl-4 text-right outline-none focus:border-teal-700"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-teal-700" />
            <input
              type="password"
              placeholder="كلمة المرور"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              className="h-14 w-full rounded-2xl border border-gray-300 bg-white pr-12 pl-4 text-right outline-none focus:border-teal-700"
              required
            />
          </div>

          <div className="relative">
            <Phone className="absolute right-4 top-1/2 -translate-y-1/2 text-teal-700" />
            <input
              placeholder="رقم الهاتف"
              value={form.phoneNumber}
              onChange={(e) => updateField("phoneNumber", e.target.value)}
              className="h-14 w-full rounded-2xl border border-gray-300 bg-white pr-12 pl-4 text-right outline-none focus:border-teal-700"
              required
            />
          </div>

          <div className="relative">
            <MapPin className="absolute right-4 top-1/2 -translate-y-1/2 text-teal-700" />
            <select
              value={form.cityId}
              onChange={(e) => updateField("cityId", e.target.value)}
              className="h-14 w-full appearance-none rounded-2xl border border-gray-300 bg-white pr-12 pl-4 text-right outline-none focus:border-teal-700"
              required
            >
              <option value="">
                {loadingCities ? "جاري تحميل المدن..." : "اختر المدينة"}
              </option>

              {cities.map((city) => {
                const id = city.cityId ?? city.id;
                const name = city.cityName ?? city.name;

                return (
                  <option key={id} value={id}>
                    {name}
                  </option>
                );
              })}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="h-14 w-full rounded-2xl bg-teal-700 text-xl font-bold text-white shadow-md hover:bg-teal-800 disabled:opacity-60"
          >
            {loading ? "جاري إنشاء الحساب..." : "إنشاء الحساب"}
          </button>
        </div>

        <Link to="/login" className="mt-6 block text-center text-teal-700">
          لديك حساب؟ تسجيل دخول
        </Link>
      </form>
    </main>
  );
}
