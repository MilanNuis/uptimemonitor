"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Button } from "./ui/button";
import Image from "next/image";

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <div className="flex justify-between items-center p-4 bg-zinc-800 rounded-lg">
      <div className="flex items-center gap-4">
        <Link href="/">
          <Image src="/logo.png" alt=" Uptime Monitor" width={50} height={50} />
        </Link>
        <h1 className="text-2xl font-bold text-cyan-500">Uptime Monitor</h1>
      </div>

      <div className="flex items-center gap-4">
        {status === "loading" ? (
          <span className="text-sm text-zinc-400">Laden...</span>
        ) : session ? (
          <>
            {session.user?.isAdmin && (
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/dashboard">Admin Dashboard</Link>
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              Uitloggen
            </Button>
          </>
        ) : (
          <Button asChild>
            <Link href="/login">Login</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
