import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ServiceStatus, Status } from "@/components/service-status";
import { getPublicServices, getActiveNotifications } from "@/lib/service-queries";
import { CalendarIcon } from "lucide-react";

export default async function Home() {
  const servicesFromDb = await getPublicServices();
  const activeNotifications = await getActiveNotifications();

  const services = servicesFromDb.map((s) => {
    const rawHistory = Array.isArray(s.history) ? s.history : [];

    // Transformeer DB history naar het formaat van de component
    // De component verwacht: { date: string, status: Status }
    const history = rawHistory.map((h: unknown) => {
      const entry = h as { date: string; status: string };
      return {
        date: new Date(entry.date).toLocaleDateString("nl-NL", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
        status: entry.status as Status,
      };
    });

    // Als er minder dan 60 entries zijn, kunnen we ze aanvullen met 'empty' of gewoon tonen wat we hebben
    // De component rendert wat hij krijgt.

    return {
      id: s.id,
      name: s.name,
      history: history,
    };
  });

  return (
    <div className="mt-4">
      <section>
        <Card className="bg-[#21252C] text-white border-none shadow-none">
          <CardHeader>
            <CardTitle>Meldingen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeNotifications.length === 0 ? (
              <CardDescription className="text-gray-400">
                Geen actieve meldingen op dit moment.
              </CardDescription>
            ) : (
              activeNotifications.map((notification) => (
                <div key={notification.id} className="border-l-4 border-blue-500 pl-4 py-1">
                  <h3 className="font-bold text-lg">{notification.title}</h3>
                  <p className="text-gray-300 text-sm mt-1">{notification.message}</p>
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 mt-2">
                    <CalendarIcon className="w-3 h-3" />
                    <span>
                      Tot: {new Date(notification.endDate).toLocaleString("nl-NL")}
                    </span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>

      <section className="mt-4">
        <h2 className="text-2xl font-bold px-1 mb-4">Services Status</h2>
        <div className="grid gap-4">
          {services.length === 0 ? (
            <p className="px-1 text-gray-400 italic">
              Geen services geconfigureerd.
            </p>
          ) : (
            services.map((service) => (
              <ServiceStatus
                key={service.id}
                name={service.name}
                history={service.history}
              />
            ))
          )}
        </div>
      </section>
    </div>
  );
}
