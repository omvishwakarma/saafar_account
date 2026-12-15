import Link from "next/link";
import { VoucherRowActions } from "@/components/VoucherActions";
import { actorsFor } from "@/lib/audit";
import { pageOf } from "@/lib/page";
import { listVouchers } from "@/lib/queries";
import { Button, Money, PageHeader, Panel, Pager, Status, When } from "@/components/ui";

export default async function VouchersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const sp = await searchParams;
  const rows = await listVouchers();
  const view = pageOf(rows, sp.page);
  const by = await actorsFor(view.rows.map((row) => row.id));
  return (
    <div>
      <PageHeader
        eyebrow="Travel file"
        title="Hotel vouchers"
        sub="A voucher prices the supplier in one currency and the customer in another. Confirming it posts both the invoice and the bill."
        action={<Button href="/account/vouchers/new">New voucher</Button>}
      />
      <Panel>
        <div className="overflow-x-auto">
          <table className="books min-w-[980px]">
            <thead>
              <tr>
                <th>Voucher</th>
                <th>Guest</th>
                <th>Customer</th>
                <th>Supplier</th>
                <th>Service</th>
                <th className="num">Cost</th>
                <th className="num">Sell KWD</th>
                <th className="num">Markup</th>
                <th>Status</th>
                <th>By</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {view.rows.map((row) => (
                <tr key={row.id}>
                  <td><Link href={`/account/vouchers/${row.id}`} className="font-semibold hover:text-brass">{row.number}</Link><div className="text-xs text-muted"><When value={row.date} /> · {row.city}</div></td>
                  <td>{row.paxName || "—"}</td>
                  <td>{row.customer}</td>
                  <td>{row.supplier}</td>
                  <td>{row.service}</td>
                  <td className="num"><Money amount={row.supplierFc} currency={row.supplierCurrency} /></td>
                  <td className="num"><Money amount={row.sellValue} /></td>
                  <td className="num"><Money amount={row.markup} /></td>
                  <td><Status value={row.status} /></td>
                  <td>{by.get(row.id) || "—"}</td>
                  <td className="text-right"><VoucherRowActions id={row.id} number={row.number} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4"><Pager path="/account/vouchers" page={view.page} pages={view.pages} total={view.total} from={view.from} to={view.to} /></div>
      </Panel>
    </div>
  );
}
