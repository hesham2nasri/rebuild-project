import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/layout/Header";
import Input from "../../components/shared/Input";
import Button from "../../components/shared/Button";
import { useAuth } from "../../Context/AuthContext";
import { usersApi } from "../../API/usersApi";
export default function EditProfile() {
  const nav = useNavigate();
  const { user } = useAuth();
  const id = user?.userId || user?.id;
  const [form, setForm] = useState<any>({ ...user });
  async function submit(e: any) {
    e.preventDefault();
    if (id) await usersApi.update(id, form);
    localStorage.setItem("user", JSON.stringify(form));
    nav("/profile");
  }
  return (
    <main className="mx-auto min-h-screen max-w-xl bg-gray-50" dir="rtl">
      <Header title="تعديل الحساب" back />
      <form onSubmit={submit} className="space-y-4 p-6">
        <Input
          label="الاسم الكامل"
          value={form.fullName || ""}
          onChange={(e: any) => setForm({ ...form, fullName: e.target.value })}
        />
        <Input
          label="البريد الإلكتروني"
          value={form.email || ""}
          onChange={(e: any) => setForm({ ...form, email: e.target.value })}
        />
        <Input
          label="رقم الهاتف"
          value={form.phoneNumber || ""}
          onChange={(e: any) =>
            setForm({ ...form, phoneNumber: e.target.value })
          }
        />
        <Button>حفظ التعديلات</Button>
      </form>
    </main>
  );
}
