import Image from "next/image";
import Link from "next/link";
import { logout } from "@/app/actions";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-panel">
        <div className="mx-auto flex max-w-6xl items-center gap-8 px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo-mark.png" alt="Field Force Media" width={36} height={36} />
            <span className="text-sm font-bold uppercase tracking-widest text-gold">
              Ad Engine
            </span>
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium text-muted">
            <Link href="/" className="transition hover:text-gold">Dashboard</Link>
            <Link href="/library" className="transition hover:text-gold">Ad Library</Link>
            <Link href="/clients" className="transition hover:text-gold">Clients</Link>
          </nav>
          <form action={logout} className="ml-auto">
            <button className="text-xs text-muted transition hover:text-gold cursor-pointer">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
