import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/shared/Button";
import Input from "../../components/shared/Input";
import { supportApi } from "../../API/supportApi";
import { lookupApi } from "../../API/reportsApi";
import type { City, Ticket } from "../../types";
import WebLayout from "../../components/layout/WebLayout";

export default function Tickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [title, setTitle] = useState("");
  const [cityId, setCityId] = useState("");

  const load = () => supportApi.tickets().then((r) => setTickets(r.data));

  useEffect(() => {
    load();
    lookupApi.cities().then((r) => setCities(r.data));
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    await supportApi.createTicket({ title, cityId: Number(cityId) });
    setTitle("");
    setCityId("");
    load();
  }

  return (
    <WebLayout title="المساعدة">
      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <form
          onSubmit={create}
          className="space-y-4 rounded-3xl bg-white p-6 shadow-sm"
        >
          <h1 className="text-2xl font-black text-slate-800">إنشاء طلب دعم</h1>
          <Input
            placeholder="عنوان طلب الدعم"
            value={title}
            onChange={(e: any) => setTitle(e.target.value)}
          />
          <select
            required
            className="w-full rounded-2xl border border-slate-200 bg-white p-4 outline-none focus:border-teal-600"
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
          >
            <option value="">اختر المدينة</option>
            {cities.map((city) => (
              <option
                key={city.cityId || city.id}
                value={city.cityId || city.id}
              >
                {city.cityName || city.name}
              </option>
            ))}
          </select>
          <Button>إنشاء طلب دعم</Button>
        </form>

        <section className="space-y-3">
          {tickets.length === 0 && (
            <p className="rounded-3xl bg-white p-8 text-center text-slate-500 shadow-sm">
              لا توجد طلبات دعم حالياً
            </p>
          )}
          {tickets.map((ticket) => (
            <Link
              to={`/tickets/${ticket.ticketId || ticket.id}`}
              key={ticket.ticketId || ticket.id}
              className="block rounded-3xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <b className="text-lg text-slate-800">{ticket.title}</b>
                <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-bold text-teal-700">
                  {ticket.status || "Open"}
                </span>
              </div>
              <p className="mt-2 text-slate-500">{ticket.cityName || "-"}</p>
            </Link>
          ))}
        </section>
      </div>
    </WebLayout>
  );
}
