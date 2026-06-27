import { useEffect, useMemo, useState } from "react";
import { Search, RefreshCcw } from "lucide-react";
import WebLayout from "../../components/layout/WebLayout";
import { usersApi } from "../../API/usersApi";
import { useAuth } from "../../Context/AuthContext";
import type { Role, User } from "../../types";

const roles: Role[] = ["User", "Admin", "SuperAdmin"];

const normalize = (res: any) => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res)) return res;
  return [];
};

export default function Users() {
  const { isSuperAdmin, user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await usersApi.all();
      setUsers(normalize(res));
    } catch (err) {
      console.error("Failed to load users", err);
      setUsers([]);
      setError("فشل تحميل المستخدمين. تأكد من صلاحية الأدمن.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  async function ban(u: User) {
    const id = u.userId || u.id;
    if (!id) return;

    try {
      await usersApi.ban(
        id,
        u.isBanned ? "Unbanned by admin" : "Banned by admin",
      );
      await load();
    } catch (err) {
      console.error("Failed to ban/unban user", err);
      alert("فشل تنفيذ العملية");
    }
  }

  async function changeRole(u: User, role: Role) {
    const id = u.userId || u.id;
    if (!id) return;

    try {
      await usersApi.role(id, role);
      await load();
    } catch (err) {
      console.error("Failed to update role", err);
      alert("فشل تعديل الدور. هذه العملية تحتاج SuperAdmin.");
    }
  }

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const text =
        `${u.fullName || ""} ${u.firstName || ""} ${u.lastName || ""} ${u.email || ""} ${u.cityName || ""}`.toLowerCase();
      const matchesSearch = text.includes(search.toLowerCase());
      const matchesRole = roleFilter === "All" || u.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  return (
    <WebLayout
      title="إدارة المستخدمين"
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
                placeholder="ابحث عن مستخدم..."
                className="w-full bg-transparent py-3 outline-none"
              />
            </label>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-2xl border bg-slate-50 px-4 py-3 outline-none"
            >
              <option value="All">كل الأدوار</option>
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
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
            <div className="p-8 text-center">جاري تحميل المستخدمين...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-right text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-4">المستخدم</th>
                    <th className="p-4">الإيميل</th>
                    <th className="p-4">المدينة</th>
                    <th className="p-4">الدور</th>
                    <th className="p-4">الحالة</th>
                    <th className="p-4">إجراءات</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((u) => {
                    const id = u.userId || u.id;
                    const name =
                      u.fullName ||
                      `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
                      "مستخدم";

                    const isMe =
                      id === currentUser?.id || id === currentUser?.userId;

                    return (
                      <tr key={id} className="border-t">
                        <td className="p-4 font-black">{name}</td>
                        <td className="p-4">{u.email}</td>
                        <td className="p-4">{u.cityName || "-"}</td>

                        <td className="p-4">
                          {isSuperAdmin && !isMe ? (
                            <select
                              value={u.role || "User"}
                              onChange={(e) =>
                                changeRole(u, e.target.value as Role)
                              }
                              className="rounded-xl border px-3 py-2 outline-none"
                            >
                              {roles.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="font-bold">
                              {u.role || "User"}
                            </span>
                          )}
                        </td>

                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              u.isBanned
                                ? "bg-red-50 text-red-600"
                                : "bg-green-50 text-green-700"
                            }`}
                          >
                            {u.isBanned ? "محظور" : "نشط"}
                          </span>
                        </td>

                        <td className="p-4">
                          <button
                            disabled={isMe}
                            onClick={() => ban(u)}
                            className={`rounded-xl px-4 py-2 font-bold text-white ${
                              isMe
                                ? "cursor-not-allowed bg-slate-300"
                                : u.isBanned
                                  ? "bg-green-600"
                                  : "bg-red-600"
                            }`}
                          >
                            {u.isBanned ? "إلغاء الحظر" : "حظر"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {!filtered.length && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-8 text-center text-slate-500"
                      >
                        لا يوجد مستخدمون مطابقون.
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
