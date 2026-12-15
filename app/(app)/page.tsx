import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalFrame } from "@/components/PortalFrame";
import { currentUser } from "@/lib/current-user";

type Tile = {
  name: string;
  blurb: string;
  href?: string;
  action: string;
  ready: boolean;
  admin?: boolean;
  download?: boolean;
  icon: IconName;
};

const software: Tile[] = [
  {
    name: "Account",
    blurb: "Invoices, bills, vouchers, journals, and reports in KWD.",
    href: "/account",
    action: "Open",
    ready: true,
    icon: "account",
  },
  {
    name: "Bookings",
    blurb: "Travel files, hotels, and guest reservations.",
    action: "Open",
    ready: false,
    icon: "bookings",
  },
  {
    name: "Visa desk",
    blurb: "Visa files, documents, and application status.",
    action: "Open",
    ready: false,
    icon: "visa",
  },
  {
    name: "CRM",
    blurb: "Customer follow-ups and sales enquiries.",
    action: "Open",
    ready: false,
    icon: "crm",
  },
  {
    name: "HR",
    blurb: "Staff, attendance, and payroll.",
    action: "Open",
    ready: false,
    icon: "hr",
  },
  {
    name: "Transfers",
    blurb: "Airport transfers and vehicle jobs.",
    action: "Open",
    ready: false,
    icon: "transfer",
  },
  {
    name: "Packages",
    blurb: "Holiday packages and supplier rates.",
    action: "Open",
    ready: false,
    icon: "package",
  },
];

const utilities: Tile[] = [
  {
    name: "Currencies",
    blurb: "Exchange rates used on foreign invoices and bills.",
    href: "/account/currencies",
    action: "Visit",
    ready: true,
    icon: "currency",
  },
  {
    name: "Reports",
    blurb: "Balance sheet, profit and loss, and partner ledgers.",
    href: "/account/reports/balance-sheet",
    action: "Visit",
    ready: true,
    icon: "reports",
  },
  {
    name: "Backup",
    blurb: "Download a full copy of the books, without passwords.",
    href: "/api/backup",
    action: "Visit",
    ready: true,
    download: true,
    icon: "backup",
  },
  {
    name: "Users",
    blurb: "Usernames, passwords, and the activity log.",
    href: "/account/admin",
    action: "Visit",
    ready: true,
    admin: true,
    icon: "users",
  },
];

export default async function PortalPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const tools = utilities.filter((tile) => !tile.admin || user.role === "admin");
  return (
    <PortalFrame user={user}>
    <div>
      <Section title="Software" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {software.map((tile) => <Card key={tile.name} tile={tile} />)}
      </div>
      <Section title="Utilities" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {tools.map((tile) => <Card key={tile.name} tile={tile} />)}
      </div>
    </div>
    </PortalFrame>
  );
}

function Section({ title }: { title: string }) {
  return (
    <div className="-mx-4 mb-4 mt-2 bg-[#e8eef0] px-4 py-2.5 text-sm font-semibold text-[#3d4a4e] first:mt-0 md:-mx-8 md:px-8">
      {title}
    </div>
  );
}

function Card({ tile }: { tile: Tile }) {
  return (
    <article className="relative flex min-h-[248px] flex-col rounded-2xl border border-[#e6eef0] bg-white p-4 shadow-[0_10px_28px_-18px_rgba(20,40,45,0.55)]">
      {tile.ready && (
        <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-[#22a06b] text-white" title="Ready">
          <CheckIcon />
        </span>
      )}
      <div className={`grid h-12 w-12 place-items-center rounded-2xl ${tile.ready ? "bg-[#e7f6f4] text-[#15786f]" : "bg-[#f3f5f6] text-[#8b969b]"}`}>
        <TileIcon name={tile.icon} />
      </div>
      <h2 className="mt-3 text-[15px] font-semibold text-ink">{tile.name}</h2>
      <p className="mt-1 flex-1 text-[13px] leading-5 text-[#6b767b]">{tile.blurb}</p>
      {tile.ready && tile.href ? (
        tile.download ? (
          <a href={tile.href} className={buttonClass}>
            <LaunchIcon />
            {tile.action}
          </a>
        ) : (
          <Link href={tile.href} className={buttonClass}>
            <LaunchIcon />
            {tile.action}
          </Link>
        )
      ) : (
        <span className={`${buttonClass} cursor-default bg-[#d7e4e2] text-white`}>Soon</span>
      )}
    </article>
  );
}

const buttonClass = "mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#1f8f86] px-3 py-2 text-sm font-semibold text-white hover:bg-[#18756e]";

type IconName = "account" | "bookings" | "visa" | "crm" | "hr" | "transfer" | "package" | "currency" | "reports" | "backup" | "users";

function TileIcon({ name }: { name: IconName }) {
  const common = { width: 26, height: 26, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "account") {
    return (
      <svg {...common}>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </svg>
    );
  }
  if (name === "bookings") {
    return (
      <svg {...common}>
        <path d="M7 3h10a2 2 0 0 1 2 2v16l-7-3-7 3V5a2 2 0 0 1 2-2z" />
      </svg>
    );
  }
  if (name === "visa") {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 10h18M8 15h3" />
      </svg>
    );
  }
  if (name === "crm") {
    return (
      <svg {...common}>
        <path d="M16 19v-1a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v1" />
        <circle cx="10" cy="8" r="3" />
        <path d="M19 8v6M16 11h6" />
      </svg>
    );
  }
  if (name === "hr") {
    return (
      <svg {...common}>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 19v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1" />
        <circle cx="17" cy="9" r="2" />
        <path d="M21 19v-1a3 3 0 0 0-2.2-2.9" />
      </svg>
    );
  }
  if (name === "transfer") {
    return (
      <svg {...common}>
        <path d="M3 16h13l-2-3h4l3 3-3 3h-4l2-3H3z" />
        <path d="M5 7h6" />
      </svg>
    );
  }
  if (name === "package") {
    return (
      <svg {...common}>
        <path d="M12 3 20 7.5 12 12 4 7.5 12 3z" />
        <path d="M4 7.5V16.5L12 21l8-4.5V7.5" />
        <path d="M12 12v9" />
      </svg>
    );
  }
  if (name === "currency") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 7v10M9.5 9.5c.6-.8 1.5-1.2 2.5-1.2 1.6 0 2.5.8 2.5 2s-.9 1.8-2.5 2-2.5.8-2.5 2 1 2 2.5 2c1 0 1.9-.4 2.5-1.2" />
      </svg>
    );
  }
  if (name === "reports") {
    return (
      <svg {...common}>
        <path d="M5 19V9M10 19V5M15 19v-7M20 19V8" />
      </svg>
    );
  }
  if (name === "backup") {
    return (
      <svg {...common}>
        <path d="M12 4v10" />
        <path d="m8 10 4 4 4-4" />
        <path d="M5 18h14" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1" />
      <path d="M17 11h4M19 9v4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12 5 5L20 7" />
    </svg>
  );
}

function LaunchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}
