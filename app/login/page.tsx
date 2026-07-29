import Image from "next/image";
import { login } from "@/app/actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-6">
      <Image src="/logo-full.png" alt="Field Force Media" width={280} height={90} priority />
      <form action={login} className="card w-full max-w-sm space-y-4">
        <h1 className="text-lg font-semibold text-cream">Team Login</h1>
        <input type="hidden" name="next" value={params.next ?? "/"} />
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            className="input"
            placeholder="Enter the team password"
            autoFocus
            required
          />
        </div>
        {params.error && (
          <p className="text-sm text-red-400">Wrong password — try again.</p>
        )}
        <button type="submit" className="btn w-full justify-center">Sign in</button>
      </form>
    </main>
  );
}
