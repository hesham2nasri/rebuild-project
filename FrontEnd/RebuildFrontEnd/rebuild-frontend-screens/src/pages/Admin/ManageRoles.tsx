import { useEffect, useMemo, useState } from "react";
import { Crown, RefreshCcw, Search } from "lucide-react";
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

export default function ManageRoles() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [changingId, setChangingId] = useState<number | null>(null);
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
      setError("فشل تحميل المستخدمين.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  async function changeRole(targetUser: User, newRole: Role) {
    const id = targetUser.id || targetUser.userId;
    if (!id) return;

    const isMe = id === currentUser?.id || id === currentUser?.userId;

    if (isMe) {
      alert("لا يمكنك تعديل صلاحيتك أنت.");
      return;
    }

    setChangingId(id);

    try {
      await usersApi.role(id, newRole);
      await load();
    } catch (err) {
      console.error("Failed to update role", err);
      alert("فشل تعديل الصلاحية. تأكد أنك SuperAdmin.");
    } finally {
      setChangingId(null);
    }
  }

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const name =
        u.fullName || `${u.firstName || ""} ${u.lastName || ""}`.trim() || "";

      const text =
        `${name} ${u.email || ""} ${u.role || ""} ${u.cityName || ""}`.toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());
      const matchesRole = roleFilter === "All" || u.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  return (
    <WebLayout
      title="إدارة الصلاحيات"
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
        <section className="rounded-3xl bg-gradient-to-l from-teal-700 to-emerald-600 p-6 text-white shadow-sm">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15">
              <Crown size={28} />
            </div>

            <div>
              <h2 className="text-2xl font-black">Super Admin Control</h2>
              <p className="mt-1 text-sm text-teal-50">
                هذه الشاشة مخصصة لتغيير أدوار المستخدمين والأدمن فقط.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="grid gap-3 md:grid-cols-[1fr_220px]">
            <label className="flex items-center gap-3 rounded-2xl border bg-slate-50 px-4">
              <Search size={20} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, role..."
                className="w-full bg-transparent py-3 outline-none"
              />
            </label>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-2xl border bg-slate-50 px-4 py-3 outline-none"
            >
              <option value="All">All Roles</option>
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
        </section>

        <section className="rounded-3xl bg-white shadow-sm">
          {loading ? (
            <div className="p-8 text-center">Loading users...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-right text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-4">User</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Current Role</th>
                    <th className="p-4">Change Role</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((u) => {
                    const id = u.id || u.userId;

                    const name =
                      u.fullName ||
                      `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
                      "User";

                    const isMe =
                      id === currentUser?.id || id === currentUser?.userId;

                    return (
                      <tr key={id} className="border-t">
                        <td className="p-4">
                          <p className="font-black">{name}</p>
                          {isMe && (
                            <p className="mt-1 text-xs font-bold text-teal-700">
                              Current account
                            </p>
                          )}
                        </td>

                        <td className="p-4">{u.email}</td>

                        <td className="p-4">
                          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                            {u.role || "User"}
                          </span>
                        </td>

                        <td className="p-4">
                          <select
                            disabled={isMe || changingId === id}
                            value={u.role || "User"}
                            onChange={(e) =>
                              changeRole(u, e.target.value as Role)
                            }
                            className={`rounded-xl border px-3 py-2 outline-none ${
                              isMe || changingId === id
                                ? "cursor-not-allowed bg-slate-100 text-slate-400"
                                : "bg-white"
                            }`}
                          >
                            {roles.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              u.isBanned
                                ? "bg-red-50 text-red-600"
                                : "bg-green-50 text-green-700"
                            }`}
                          >
                            {u.isBanned ? "Banned" : "Active"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}

                  {!filtered.length && (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-8 text-center text-slate-500"
                      >
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </WebLayout>
  );
}
