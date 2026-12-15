import { CurrencyEditor } from "@/components/SetupForms";
import { PageHeader, Pager } from "@/components/ui";
import { pageOf } from "@/lib/page";
import { masters } from "@/lib/queries";

export default async function CurrenciesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const sp = await searchParams;
  const data = await masters();
  const view = pageOf(data.currencies, sp.page);
  return (
    <div>
      <PageHeader
        eyebrow="Multi-currency"
        title="Exchange rates"
        sub="Kuwaiti Dinar is the company currency. Add a currency, change its rate, or delete one that is not used. Posted documents keep the rate they were saved with."
      />
      <CurrencyEditor currencies={view.rows} />
      <Pager path="/account/currencies" page={view.page} pages={view.pages} total={view.total} from={view.from} to={view.to} />
    </div>
  );
}
