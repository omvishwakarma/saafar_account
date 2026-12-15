import { AccountForm, AccountList } from "@/components/SetupForms";
import { PageHeader, Panel } from "@/components/ui";
import { actorsFor } from "@/lib/audit";
import { masters } from "@/lib/queries";

export default async function AccountsPage() {
  const data = await masters();
  const by = await actorsFor(data.accounts.map((account) => account.id));
  return (
    <div>
      <PageHeader eyebrow="Setup" title="Chart of accounts" sub="Customer and supplier balances sit on the control accounts. The partner ledger shows who they belong to." />
      <AccountForm />
      <Panel className="mt-4">
        <AccountList accounts={data.accounts} by={Object.fromEntries(by)} />
      </Panel>
    </div>
  );
}
