import Link from "next/link";
import { listPartners } from "@/lib/queries";
import { actorsFor } from "@/lib/audit";
import { pageOf } from "@/lib/page";
import { Button, Money, PageHeader, Panel, Pager } from "@/components/ui";

export default async function PartnersPage({ searchParams }: { searchParams: Promise<{ role?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const role = sp.role === "vendor" ? "vendor" : "customer";
  const rows = await listPartners(role, sp.q || "");
  const view = pageOf(rows, sp.page);
  const by = await actorsFor(view.rows.map((row) => row.id));
  return (
    <div>
      <PageHeader
        eyebrow={role === "customer" ? "Sales" : "Purchase"}
        title={role === "customer" ? "Customers" : "Vendors"}
        sub="Balances match the partner ledger, in KWD."
        action={<Button href={`/account/partners/new?role=${role}`}>New {role}</Button>}
      />
      <form className="mb-4">
        <input type="hidden" name="role" value={role} />
        <input name="q" defaultValue={sp.q || ""} placeholder="Search" className="w-full max-w-sm rounded-md border border-line bg-paper px-3 py-2 text-sm" />
      </form>
      <Panel>
        <div className="overflow-x-auto">
          <table className="books min-w-[720px]">
            <thead>
              <tr>
                <th>Name</th>
                <th>City</th>
                <th>Currency</th>
                <th>Contact</th>
                <th className="num">{role === "customer" ? "Receivable" : "Payable"}</th>
                <th>By</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {view.rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <Link href={`/account/partners/${row.id}`} className="font-semibold hover:text-brass">{row.name}</Link>
                  </td>
                  <td>{row.city}</td>
                  <td>{row.currency}</td>
                  <td className="text-muted">{row.email || row.phone}</td>
                  <td className="num"><Money amount={role === "customer" ? row.receivable : row.payable} /></td>
                  <td>{by.get(row.id) || "—"}</td>
                  <td className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button href={`/account/partners/${row.id}`} variant="ghost">View</Button>
                      <Button href={`/account/partners/${row.id}/edit`} variant="ghost">Edit</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4"><Pager path="/account/partners" page={view.page} pages={view.pages} total={view.total} from={view.from} to={view.to} params={{ role, q: sp.q }} /></div>
      </Panel>
    </div>
  );
}
