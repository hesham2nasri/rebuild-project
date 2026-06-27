import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";

import WebLayout from "../../components/layout/WebLayout";
import Input from "../../components/shared/Input";
import Button from "../../components/shared/Button";
import { usersApi } from "../../API/usersApi";

export default function ChangePassword() {
  const nav = useNavigate();

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(e: any) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setError("كل الحقول مطلوبة");
      return;
    }

    if (form.newPassword.length < 6) {
      setError("كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("تأكيد كلمة المرور غير مطابق");
      return;
    }

    try {
      setLoading(true);

      await usersApi.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      setSuccess("تم تغيير كلمة المرور بنجاح");

      setTimeout(() => {
        nav("/profile");
      }, 700);
    } catch (err: any) {
      setError(
        err?.response?.data ||
          "فشل تغيير كلمة المرور، تأكد من كلمة المرور الحالية",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <WebLayout title="تغيير كلمة المرور">
      <form
        onSubmit={submit}
        className="mx-auto max-w-xl space-y-5 rounded-3xl bg-white p-6 shadow-sm"
      >
        <div className="mb-2 flex items-center gap-3 text-teal-700">
          <Lock />
          <h1 className="text-xl font-black">تغيير كلمة المرور</h1>
        </div>

        {error && (
          <div className="rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-2xl bg-green-50 p-4 text-sm font-bold text-green-700">
            {success}
          </div>
        )}

        <Input
          label="كلمة المرور الحالية"
          type="password"
          value={form.currentPassword}
          onChange={(e: any) =>
            setForm({ ...form, currentPassword: e.target.value })
          }
        />

        <Input
          label="كلمة المرور الجديدة"
          type="password"
          value={form.newPassword}
          onChange={(e: any) =>
            setForm({ ...form, newPassword: e.target.value })
          }
        />

        <Input
          label="تأكيد كلمة المرور الجديدة"
          type="password"
          value={form.confirmPassword}
          onChange={(e: any) =>
            setForm({ ...form, confirmPassword: e.target.value })
          }
        />

        <Button disabled={loading}>
          {loading ? "جاري الحفظ..." : "حفظ كلمة المرور"}
        </Button>
      </form>
    </WebLayout>
  );
}
