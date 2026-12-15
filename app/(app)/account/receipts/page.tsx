import Link from "next/link";
import { listReceipts } from "@/lib/queries";
import { actorsFor } from "@/lib/audit";
import { pageOf } from "@/lib/page";
import { Button, Money, PageHeader, Panel, Pager, Status, When } from "@/components/ui";

export default async function ReceiptsPage({ searchParams }: { searchParams: Promise<{ kind?: string; page?: string }> }) {
  const sp = await searchParams;
  const kind = sp.kind === "payment" ? "payment" : "receipt";
  const rows = await listReceipts(kind);
  const view = pageOf(rows, sp.page);
  const by = await actorsFor(view.rows.map((row) => row.id));
  const title = kind === "receipt" ? "Bank receipts" : "Payment vouchers";
  return (
    <div>
      <PageHeader
        eyebrow="Vouchers"
        title={title}
        sub="Each line carries its own currency and rate. Debit and credit are in KWD, and they have to match before the voucher can be posted."
        action={<Button href={`/account/receipts/new?kind=${kind}`}>New {kind === "receipt" ? "receipt" : "payment voucher"}</Button>}
      />
      <Panel>
        <table className="books">
          <thead><tr><th>Number</th><th>Date</th><th>Party</th><th>Reference</th><th className="num">KWD</th><th>Status</th><th>By</th></tr></thead>
          <tbody>
            {view.rows.map((row) => (
              <tr key={row.id}>
                <td><Link href={`/account/receipts/${row.id}`} className="font-semibold hover:text-brass">{row.number}</Link></td>
                <td><When value={row.date} /></td>
                <td>{row.party || "—"}</td>
                <td className="text-muted">{row.reference}</td>
                <td className="num"><Money amount={row.total} /></td>
                <td><Status value={row.status} /></td>
                <td>{by.get(row.id) || "—"}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={7} className="text-muted">No vouchers yet.</td></tr>}
          </tbody>
        </table>
        <div className="px-4 pb-4"><Pager path="/account/receipts" page={view.page} pages={view.pages} total={view.total} from={view.from} to={view.to} params={kind === "payment" ? { kind } : {}} /></div>
      </Panel>
    </div>
  );
}
