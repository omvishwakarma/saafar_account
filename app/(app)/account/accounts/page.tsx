import { AccountForm, AccountList } from "@/components/SetupForms";
import { PageHeader, Panel, Pager } from "@/components/ui";
import { actorsFor } from "@/lib/audit";
import { pageOf } from "@/lib/page";
import { masters } from "@/lib/queries";

export default async function AccountsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const sp = await searchParams;
  const data = await masters();
  const view = pageOf(data.accounts, sp.page);
  const by = await actorsFor(view.rows.map((account) => account.id));
  return (
    <div>
      <PageHeader eyebrow="Setup" title="Chart of accounts" sub="Customer and supplier balances sit on the control accounts. The partner ledger shows who they belong to." />
      <AccountForm />
      <Panel className="mt-4">
        <AccountList accounts={view.rows} by={Object.fromEntries(by)} />
        <div className="px-4 pb-4"><Pager path="/account/accounts" page={view.page} pages={view.pages} total={view.total} from={view.from} to={view.to} /></div>
      </Panel>
    </div>
  );
}
