import { redirect } from "next/navigation";
import { AdminDesk } from "@/components/AdminDesk";
import { PageHeader, Pager } from "@/components/ui";
import { listAudit } from "@/lib/audit";
import { company } from "@/lib/company";
import { currentUser } from "@/lib/current-user";
import { pageOf } from "@/lib/page";
import { listUsers } from "@/lib/users";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ page?: string; upage?: string }> }) {
  const user = await currentUser();
  if (!user || user.role !== "admin") redirect("/account");
  const sp = await searchParams;
  const [users, logs] = await Promise.all([listUsers(), listAudit()]);
  const people = pageOf(users, sp.upage);
  const view = pageOf(logs, sp.page);
  return (
    <div>
      <PageHeader
        eyebrow={company.name}
        title="Users and log"
        sub="Create a username and password for each consultant. The log records who signed in and what they changed in the books."
      />
      <AdminDesk
        users={people.rows}
        userPager={<div className="px-4 pb-4"><Pager path="/account/admin" param="upage" page={people.page} pages={people.pages} total={people.total} from={people.from} to={people.to} params={{ page: sp.page }} /></div>}
        logs={view.rows}
        pager={<div className="px-4 pb-4"><Pager path="/account/admin" page={view.page} pages={view.pages} total={view.total} from={view.from} to={view.to} params={{ upage: sp.upage }} /></div>}
      />
    </div>
  );
}
