import Link from "next/link";
import { AsOfForm, ReportSheet } from "@/components/ReportChrome";
import { Money, Pager } from "@/components/ui";
import { formatDate, todayISO } from "@/lib/money";
import { pageOf } from "@/lib/page";
import { reportTrialBalance } from "@/lib/queries";

export default async function TrialPage({ searchParams }: { searchParams: Promise<{ asOf?: string; page?: string }> }) {
  const sp = await searchParams;
  const asOf = sp.asOf || todayISO();
  const report = await reportTrialBalance(asOf);
  const view = pageOf(report.rows, sp.page);
  return (
    <div>
      <AsOfForm asOf={asOf} />
      <ReportSheet title="Trial balance" subtitle={`As of ${formatDate(asOf)} · KWD`}>
        <table className="books">
          <thead><tr><th>Account</th><th className="num">Debit</th><th className="num">Credit</th></tr></thead>
          <tbody>
            {report.rows.map((row, index) => (
              <tr key={row.id} className={index < view.start || index >= view.end ? "hidden print:table-row" : undefined}>
                <td><Link href={`/account/reports/ledger?account=${row.id}&asOf=${asOf}`} className="hover:text-brass">{row.code} · {row.name}</Link></td>
                <td className="num">{row.debit ? <Money amount={row.debit} /> : ""}</td>
                <td className="num">{row.credit ? <Money amount={row.credit} /> : ""}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td className="num"><Money amount={report.debit} /></td>
              <td className="num"><Money amount={report.credit} /></td>
            </tr>
          </tfoot>
        </table>
        <Pager path="/account/reports/trial-balance" page={view.page} pages={view.pages} total={view.total} from={view.from} to={view.to} params={{ asOf }} />
        <p className={`mt-3 text-sm ${Math.abs(report.diff) < 0.05 ? "text-good" : "text-red-800"}`}>
          {Math.abs(report.diff) < 0.05 ? "Debits equal credits." : `Difference ${report.diff.toFixed(3)} KWD.`}
        </p>
      </ReportSheet>
    </div>
  );
}
