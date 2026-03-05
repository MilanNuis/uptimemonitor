import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Toaster } from "@/components/ui/sonner";
import { initScheduler } from "@/lib/scheduler";
import { SWRProvider } from "@/components/swr-provider";
import { AuthProvider } from "@/components/auth-provider";

// Start de scheduler aan de server-kant bij het laden van de layout
if (typeof window === "undefined") {
  initScheduler();
}

export const metadata: Metadata = {
  title: " Uptime Monitor",
  description: " Uptime Monitor",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl" className="dark">
      <body className="antialiased bg-background text-foreground min-h-screen font-sans">
        <div className="container mx-auto max-w-5xl px-4 min-h-screen flex flex-col">
          <AuthProvider>
            <SWRProvider>
              <Navbar />
              <main className="grow">{children}</main>
              <Toaster richColors />
              <Footer />
            </SWRProvider>
          </AuthProvider>
        </div>
      </body>
    </html>
  );
}
