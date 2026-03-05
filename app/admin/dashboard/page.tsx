import { getServerSession } from "next-auth";
import { authOptions } from "../../api/auth/[...nextauth]/route";
import Image from "next/image";
import AddServiceDialog from "@/components/add-service-dialog";
import EditServiceDialog from "@/components/edit-service-dialog";
import DeleteServiceDialog from "@/components/delete-service-dialog";
import AddNotificationDialog from "@/components/add-notification-dialog";
import EditNotificationDialog from "@/components/edit-notification-dialog";
import DeleteNotificationDialog from "@/components/delete-notification-dialog";
import { getPublicServices, getAllNotifications } from "@/lib/service-queries";
import { RefreshCwIcon, CalendarIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  const services = await getPublicServices();
  const notifications = await getAllNotifications();

  const now = new Date();

  return (
    <div className="py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <div className="flex gap-2">
          <AddNotificationDialog />
          <AddServiceDialog />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1 bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Profiel</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col items-center text-center space-y-4">
              {session?.user?.image && (
                <Image
                  src={session.user.image}
                  alt="Profile"
                  className="w-24 h-24 rounded-full border-4 border-secondary shadow-sm"
                  width={96}
                  height={96}
                />
              )}
              <div>
                <h2 className="text-xl font-bold">{session?.user?.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {session?.user?.email}
                </p>
              </div>
              <Badge variant="secondary" className="px-3 py-1">
                Administrator
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
                  Status
                </p>
                <p className="text-sm font-semibold">Actief</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">
                  Login
                </p>
                <p className="text-sm font-semibold">Zojuist</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Alle Services</CardTitle>
            </CardHeader>
            <CardContent>
              {services.length === 0 ? (
                <p className="text-muted-foreground italic py-4">
                  Er zijn nog geen services geconfigureerd.
                </p>
              ) : (
                <div className="grid gap-4">
                  {services.map((service) => (
                    <div
                      key={service.id}
                      className="p-4 rounded-xl border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <h3 className="font-bold">{service.name}</h3>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className="text-[10px] flex items-center gap-1"
                          >
                            {service.interval} min
                            <RefreshCwIcon className="w-3 h-3" />
                          </Badge>
                          <EditServiceDialog service={service} />
                          <DeleteServiceDialog service={service} />
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground font-mono break-all mb-2">
                        {service.url}
                      </p>
                      {service.description && (
                        <p className="text-sm text-foreground/80 border-t border-border pt-2 mt-2">
                          {service.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Meldingen</CardTitle>
            </CardHeader>
            <CardContent>
              {notifications.length === 0 ? (
                <p className="text-muted-foreground italic py-4">
                  Er zijn nog geen meldingen aangemaakt.
                </p>
              ) : (
                <div className="grid gap-4">
                  {notifications.map((notification) => {
                    const isActive = new Date(notification.startDate) <= now && new Date(notification.endDate) > now;
                    const isUpcoming = new Date(notification.startDate) > now;
                    const isExpired = new Date(notification.endDate) <= now;

                    return (
                      <div
                        key={notification.id}
                        className="p-4 rounded-xl border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <h3 className="font-bold">{notification.title}</h3>
                          <div className="flex items-center gap-2">
                            {isActive && <Badge className="bg-green-600">Actief</Badge>}
                            {isUpcoming && <Badge variant="outline">Gepland</Badge>}
                            {isExpired && <Badge variant="secondary">Verlopen</Badge>}
                            <EditNotificationDialog notification={notification} />
                            <DeleteNotificationDialog id={notification.id} title={notification.title} />
                          </div>
                        </div>
                        <p className="text-sm text-foreground/80 mb-3">
                          {notification.message}
                        </p>
                        <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-mono">
                          <div className="flex items-center gap-1">
                            <CalendarIcon className="w-3 h-3" />
                            <span>Start: {new Date(notification.startDate).toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <CalendarIcon className="w-3 h-3" />
                            <span>Eind: {new Date(notification.endDate).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
