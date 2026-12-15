import Link from "next/link";
import { listPayments } from "@/lib/queries";
import { actorsFor } from "@/lib/audit";
import { pageOf } from "@/lib/page";
import { Button, Money, PageHeader, Panel, Pager, Status, When } from "@/components/ui";

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ type?: string; page?: string }> }) {
  const sp = await searchParams;
  const type = sp.type === "send" ? "send" : sp.type === "receive" ? "receive" : "";
  const rows = (await listPayments()).filter((row) => !type || row.paymentType === type);
  const view = pageOf(rows, sp.page);
  const by = await actorsFor(view.rows.map((row) => row.id));
  const title = type === "send" ? "Vendor payments" : type === "receive" ? "Customer receipts" : "Payments";
  return (
    <div>
      <PageHeader
        eyebrow="Cash"
        title={title}
        sub="A receipt clears customer invoices. A payment clears vendor bills. Any KWD difference from the rate is exchange gain or loss."
        action={<Button href={`/account/payments/new${type ? `?type=${type}` : ""}`}>New {type === "send" ? "payment" : "receipt"}</Button>}
      />
      <Panel>
        <div className="overflow-x-auto">
          <table className="books min-w-[760px]">
            <thead>
              <tr><th>Number</th><th>Partner</th><th>Date</th><th>Memo</th><th className="num">Amount</th><th className="num">KWD</th><th>Status</th><th>By</th></tr>
            </thead>
            <tbody>
              {view.rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <Link href={`/account/payments/${row.id}`} className="font-semibold hover:text-brass">{row.number}</Link>
                    <div className="mt-1"><Status value={row.paymentType} /></div>
                  </td>
                  <td>{row.partner}</td>
                  <td><When value={row.date} /></td>
                  <td className="text-muted">{row.memo}</td>
                  <td className="num"><Money amount={row.amount} currency={row.currency} /></td>
                  <td className="num">{row.status === "posted" ? <Money amount={row.amountLc} /> : "—"}</td>
                  <td><Status value={row.status} /></td>
                  <td>{by.get(row.id) || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4"><Pager path="/account/payments" page={view.page} pages={view.pages} total={view.total} from={view.from} to={view.to} params={type ? { type } : {}} /></div>
      </Panel>
    </div>
  );
}
