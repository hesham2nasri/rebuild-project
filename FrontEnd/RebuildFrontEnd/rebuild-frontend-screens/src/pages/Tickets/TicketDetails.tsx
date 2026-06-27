import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Send, ShieldCheck, User } from "lucide-react";

import WebLayout from "../../components/layout/WebLayout";
import { supportApi } from "../../API/supportApi";
import type { Message } from "../../types";

export default function TicketDetails() {
  const { id } = useParams();
  console.log("ID =", id);

  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  async function load() {
    if (!id) return;

    try {
      setLoading(true);
      const response = await supportApi.messages(Number(id));
      setMessages(response.data || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function send() {
    if (!text.trim() || !id || sending) return;

    try {
      setSending(true);
      await supportApi.send(Number(id), text.trim());
      setText("");
      await load();
    } finally {
      setSending(false);
    }
  }

  return (
    <WebLayout title="محادثة الدعم">
      <div className="flex h-[calc(100vh-140px)] flex-col rounded-3xl bg-white shadow-sm">
        <div className="border-b border-slate-100 p-6">
          <h1 className="text-2xl font-black text-slate-800">
            محادثة طلب الدعم #{id}
          </h1>
          <p className="mt-1 text-slate-500">
            يمكنك إرسال الرسائل ومتابعة ردود فريق الدعم.
          </p>
        </div>

        <section className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-6">
          {loading ? (
            <p className="text-center text-slate-500">جاري تحميل المحادثة...</p>
          ) : messages.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <p className="rounded-3xl bg-white p-8 text-slate-500 shadow-sm">
                لا توجد رسائل بعد. ابدأ المحادثة الآن.
              </p>
            </div>
          ) : (
            messages.map((message) => {
              const isAdmin = message.isFromAdmin === true;

              return (
                <div
                  key={message.id || message.messageId}
                  className={`flex ${isAdmin ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[70%] rounded-3xl p-4 shadow-sm ${
                      isAdmin
                        ? "bg-white text-slate-700"
                        : "bg-teal-700 text-white"
                    }`}
                  >
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold">
                      {isAdmin ? (
                        <>
                          <ShieldCheck size={17} />
                          فريق الدعم
                        </>
                      ) : (
                        <>
                          <User size={17} />
                          أنت
                        </>
                      )}
                    </div>

                    <p className="leading-7">{message.message}</p>
                  </div>
                </div>
              );
            })
          )}
        </section>

        <div className="border-t border-slate-100 bg-white p-5">
          <div className="flex gap-3">
            <input
              className="w-full rounded-2xl border border-slate-200 px-4 py-4 text-right outline-none focus:border-teal-600"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") send();
              }}
              placeholder="اكتب رسالة..."
            />

            <button
              onClick={send}
              disabled={sending || !text.trim()}
              className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-6 font-bold text-white hover:bg-teal-800 disabled:opacity-50"
            >
              <Send size={20} />
              إرسال
            </button>
          </div>
        </div>
      </div>
    </WebLayout>
  );
}
