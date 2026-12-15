import Link from "next/link";
import { headers } from "next/headers";

const groups = [
  {
    label: "Sales",
    items: [
      ["/account/partners?role=customer", "Customers"],
      ["/account/moves?type=out_invoice", "Invoices"],
      ["/account/moves?type=out_refund", "Credit notes"],
      ["/account/payments?type=receive", "Customer receipts"],
    ],
  },
  {
    label: "Purchase",
    items: [
      ["/account/partners?role=vendor", "Vendors"],
      ["/account/moves?type=in_invoice", "Vendor bills"],
      ["/account/moves?type=in_refund", "Debit notes"],
      ["/account/payments?type=send", "Vendor payments"],
    ],
  },
  {
    label: "Travel",
    items: [["/account/vouchers", "Hotel vouchers"]],
  },
  {
    label: "Accounting",
    items: [
      ["/account/receipts?kind=receipt", "Bank receipts"],
      ["/account/receipts?kind=payment", "Payment vouchers"],
      ["/account/journals", "Journal"],
      ["/account/accounts", "Chart of accounts"],
    ],
  },
  {
    label: "Reports",
    items: [
      ["/account/reports/balance-sheet", "Balance sheet"],
      ["/account/reports/profit-loss", "Profit and loss"],
      ["/account/reports/trial-balance", "Trial balance"],
      ["/account/reports/aged-receivable", "Aged receivable"],
      ["/account/reports/aged-payable", "Aged payable"],
      ["/account/reports/cash", "Cash movement"],
      ["/account/reports/partner-ledger", "Partner ledger"],
    ],
  },
  {
    label: "Setup",
    items: [["/account/currencies", "Currencies"]],
  },
] as const;

function active(pathname: string, search: URLSearchParams, href: string) {
  const [path, query] = href.split("?");
  if (query) {
    if (pathname !== path) return false;
    const want = new URLSearchParams(query);
    for (const [key, value] of want) {
      if (search.get(key) !== value) return false;
    }
    return true;
  }
  return pathname === path || pathname.startsWith(`${path}/`);
}

export async function SideNav({ compact = false, admin = false }: { compact?: boolean; admin?: boolean }) {
  const current = (await headers()).get("x-pathname") || "/";
  const [pathname, query = ""] = current.split("?");
  const search = new URLSearchParams(query);
  if (compact) {
    return (
      <div className="flex gap-2 overflow-x-auto px-4 py-3 md:hidden">
        <Link href="/" className="shrink-0 rounded-full bg-white px-3 py-1 text-sm text-ink">Portal</Link>
        <Link href="/account" className="shrink-0 rounded-full bg-pine px-3 py-1 text-sm text-sand">Home</Link>
        {groups.flatMap((group) => group.items).map(([href, label]) => (
          <Link key={href} href={href} className={`shrink-0 rounded-full px-3 py-1 text-sm ${active(pathname, search, href) ? "bg-brass text-white" : "bg-white text-ink"}`}>
            {label}
          </Link>
        ))}
        {admin && (
          <Link href="/account/admin" className={`shrink-0 rounded-full px-3 py-1 text-sm ${active(pathname, search, "/account/admin") ? "bg-brass text-white" : "bg-white text-ink"}`}>
            Admin
          </Link>
        )}
      </div>
    );
  }
  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      <Link href="/" className="block rounded-lg px-3 py-2 text-sm font-semibold text-sand/80 hover:bg-white/5">
        All software
      </Link>
      <Link href="/account" className={`block rounded-lg px-3 py-2 text-sm font-semibold ${pathname === "/account" ? "bg-white/10 text-white" : "text-sand/80 hover:bg-white/5"}`}>
        Dashboard
      </Link>
      {groups.map((group) => (
        <div key={group.label}>
          <div className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-sand/40">{group.label}</div>
          <div className="mt-1">
            {group.items.map(([href, label]) => {
              const on = active(pathname, search, href);
              return (
                <Link key={href} href={href} className={`block rounded-lg px-3 py-1.5 text-sm ${on ? "bg-brass text-white" : "text-sand/85 hover:bg-white/5"}`}>
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
      {admin && (
        <div>
          <div className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-sand/40">Admin</div>
          <Link href="/account/admin" className={`mt-1 block rounded-lg px-3 py-1.5 text-sm ${active(pathname, search, "/account/admin") ? "bg-brass text-white" : "text-sand/85 hover:bg-white/5"}`}>
            Users and log
          </Link>
        </div>
      )}
    </nav>
  );
}
