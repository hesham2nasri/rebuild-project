import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Wrench } from "lucide-react";
import { useAuth } from "../../Context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);

      console.log("LOGIN SUCCESS");

      navigate("/");
    } catch (e) {
      console.log(e);
      setError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
    }
  }

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-sky-500 to-green-700 px-4"
    >
      <form
        onSubmit={submit}
        className="w-full max-w-md bg-white/95 rounded-[32px] shadow-xl px-8 py-10"
      >
        <div className="flex justify-center mb-4">
          <Wrench className="w-16 h-16 text-teal-700" />
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
          تسجيل الدخول
        </h1>

        {error && (
          <p className="mb-4 rounded-xl bg-red-50 p-3 text-center text-red-600">
            {error}
          </p>
        )}

        <div className="space-y-4">
          <div className="relative">
            <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-teal-700" />
            <input
              type="email"
              placeholder="البريد الإلكتروني"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-14 rounded-2xl border border-gray-300 bg-white pr-12 pl-4 text-right outline-none focus:border-teal-700"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-teal-700" />
            <input
              type="password"
              placeholder="كلمة المرور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-14 rounded-2xl border border-gray-300 bg-white pr-12 pl-4 text-right outline-none focus:border-teal-700"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-14 rounded-2xl bg-teal-700 text-white text-xl font-bold shadow-md hover:bg-teal-800 disabled:opacity-60"
          >
            {loading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
          </button>

          <Link to="/register" className="block text-center text-teal-700 pt-5">
            إنشاء حساب جديد
          </Link>
        </div>
      </form>
    </div>
  );
}
