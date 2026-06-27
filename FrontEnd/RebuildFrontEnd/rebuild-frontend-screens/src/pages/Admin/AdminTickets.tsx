import { useEffect, useMemo, useState } from "react";
import { Send, Search, RefreshCcw } from "lucide-react";
import WebLayout from "../../components/layout/WebLayout";
import { supportApi } from "../../API/supportApi";
import type { Message, Ticket } from "../../types";

const normalize = (res: any) => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res)) return res;
  return [];
};

export default function AdminTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reply, setReply] = useState("");
  const [search, setSearch] = useState("");
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState("");

  const loadTickets = async () => {
    setLoadingTickets(true);
    setError("");

    try {
      const res = await supportApi.tickets();
      setTickets(normalize(res));
    } catch (err) {
      console.error("Failed to load tickets", err);
      setTickets([]);
      setError(
        "فشل تحميل التذاكر. تأكد من صلاحيات الأدمن أو من Endpoint التذاكر.",
      );
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  async function openTicket(ticket: Ticket) {
    const id = ticket.id || ticket.ticketId;
    if (!id) return;

    setSelected(ticket);
    setLoadingMessages(true);

    try {
      const res = await supportApi.messages(id);
      setMessages(normalize(res));
    } catch (err) {
      console.error("Failed to load messages", err);
      setMessages([]);
      alert("فشل تحميل محادثة التذكرة");
    } finally {
      setLoadingMessages(false);
    }
  }

  async function sendReply() {
    const ticketId = selected?.id || selected?.ticketId;
    if (!ticketId || !reply.trim() || !selected) return;

    try {
      await supportApi.send(ticketId, reply.trim());
      setReply("");
      await openTicket(selected);
    } catch (err) {
      console.error("Failed to send reply", err);
      alert("فشل إرسال الرد");
    }
  }

  async function changeStatus(ticket: Ticket, status: string) {
    const id = ticket.id || ticket.ticketId;
    if (!id) return;

    try {
      await supportApi.updateStatus(id, status);
      await loadTickets();

      if (selected && (selected.id || selected.ticketId) === id) {
        setSelected({ ...selected, status });
      }
    } catch (err) {
      console.error("Failed to update ticket status", err);
      alert("فشل تعديل حالة التذكرة");
    }
  }

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const text =
        `${t.title || ""} ${t.cityName || ""} ${t.userName || ""} ${t.status || ""}`.toLowerCase();
      return text.includes(search.toLowerCase());
    });
  }, [tickets, search]);

  return (
    <WebLayout
      title="إدارة تذاكر الدعم"
      actions={
        <button
          onClick={loadTickets}
          className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-4 py-2 font-bold text-white"
        >
          <RefreshCcw size={17} />
          تحديث
        </button>
      }
    >
      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <section className="rounded-3xl bg-white shadow-sm">
          <div className="border-b p-5">
            <label className="flex items-center gap-3 rounded-2xl border bg-slate-50 px-4">
              <Search size={20} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن تذكرة..."
                className="w-full bg-transparent py-3 outline-none"
              />
            </label>

            {error && (
              <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-600">
                {error}
              </div>
            )}
          </div>

          <div className="max-h-[680px] overflow-y-auto p-4">
            {loadingTickets ? (
              <div className="p-6 text-center">جاري تحميل التذاكر...</div>
            ) : (
              <div className="space-y-3">
                {filtered.map((t) => {
                  const id = t.id || t.ticketId;
                  const active =
                    selected && (selected.id || selected.ticketId) === id;

                  return (
                    <button
                      key={id}
                      onClick={() => openTicket(t)}
                      className={`w-full rounded-2xl border p-4 text-right transition ${
                        active
                          ? "border-teal-600 bg-teal-50"
                          : "bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-black">{t.title}</h3>
                          <p className="mt-1 text-sm text-slate-500">
                            {t.userName || t.user?.fullName || "مستخدم"} -{" "}
                            {t.cityName || "-"}
                          </p>
                        </div>

                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">
                          {t.status || "Open"}
                        </span>
                      </div>
                    </button>
                  );
                })}

                {!filtered.length && (
                  <div className="p-6 text-center text-slate-500">
                    لا توجد تذاكر.
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="min-h-[720px] rounded-3xl bg-white shadow-sm">
          {!selected ? (
            <div className="grid h-full min-h-[500px] place-items-center p-8 text-center text-slate-500">
              اختر تذكرة من القائمة لفتح المحادثة.
            </div>
          ) : (
            <div className="flex h-full min-h-[720px] flex-col">
              <div className="border-b p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black">{selected.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {selected.userName || selected.user?.fullName || "مستخدم"}{" "}
                      - {selected.cityName || "-"}
                    </p>
                  </div>

                  <select
                    value={selected.status || "Open"}
                    onChange={(e) => changeStatus(selected, e.target.value)}
                    className="rounded-xl border px-4 py-2 outline-none"
                  >
                    <option value="Open">Open</option>
                    <option value="InProgress">InProgress</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-5">
                {loadingMessages ? (
                  <div className="p-6 text-center">جاري تحميل المحادثة...</div>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id || m.messageId}
                      className={`flex ${
                        m.isFromAdmin ? "justify-start" : "justify-end"
                      }`}
                    >
                      <div
                        className={`max-w-[75%] rounded-3xl px-5 py-3 ${
                          m.isFromAdmin
                            ? "bg-teal-700 text-white"
                            : "bg-white text-slate-800 shadow-sm"
                        }`}
                      >
                        <p className="text-sm leading-7">{m.message}</p>
                        <p
                          className={`mt-2 text-xs ${
                            m.isFromAdmin ? "text-teal-100" : "text-slate-400"
                          }`}
                        >
                          {m.senderName || (m.isFromAdmin ? "Admin" : "User")}
                        </p>
                      </div>
                    </div>
                  ))
                )}

                {!loadingMessages && !messages.length && (
                  <div className="p-6 text-center text-slate-500">
                    لا توجد رسائل بعد.
                  </div>
                )}
              </div>

              <div className="border-t p-5">
                <div className="flex gap-3">
                  <input
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") sendReply();
                    }}
                    placeholder="اكتب رد الأدمن..."
                    className="flex-1 rounded-2xl border bg-slate-50 px-4 py-3 outline-none"
                  />

                  <button
                    onClick={sendReply}
                    className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-5 py-3 font-bold text-white"
                  >
                    <Send size={18} />
                    إرسال
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </WebLayout>
  );
}
