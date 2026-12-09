import { GroupTabs, SideNav } from "@/components/app/app-nav";
import { requireUser } from "@/lib/auth/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser(); // redirects to /login if no session

  return (
    <div className="landing app">
      <SideNav />
      <main className="app__body">
        <GroupTabs />
        {children}
      </main>
    </div>
  );
}
