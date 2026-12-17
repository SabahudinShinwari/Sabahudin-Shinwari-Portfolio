import type { Metadata } from "next";
import { Admin } from "@/components/admin/Admin";
import { Login } from "@/components/admin/Login";
import { isAdmin, passwordReady } from "@/lib/auth";
import { siteUrl } from "@/lib/content";
import { canSave, loadLatest } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) return <Login ready={passwordReady()} />;
  const saved = await loadLatest().catch((e) => {
    console.error(e);
    return null;
  });
  if (!saved)
    return (
      <main className="wrap grid min-h-svh content-center gap-5">
        <h1 className="narrow-type text-5xl">Your content could not be loaded</h1>
        <p className="max-w-[60ch] text-lg">Storage did not answer. Your site is still online. Wait a minute, then reload this page.</p>
        <p><a href="/admin" className="btn btn-main">Reload</a></p>
      </main>
    );
  return <Admin saved={saved} canSave={canSave()} origin={siteUrl()} />;
}
