import Link from "next/link";
import { company } from "@/lib/company";
import type { SessionUser } from "@/lib/session";
import { Logo } from "./Logo";
import { SignOut } from "./SignOut";

export function PortalFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f4f7f8]">
      <header className="flex items-center justify-between gap-4 border-b border-[#e4eaec] bg-white px-4 py-3 md:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Logo className="h-11 w-auto" />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-ink">{company.name}</div>
            <div className="text-xs text-muted">Choose a software to open</div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <div className="hidden text-sm text-ink sm:block">{user.name}</div>
          <SignOut />
        </div>
      </header>
      <main className="px-4 py-6 md:px-8">{children}</main>
    </div>
  );
}
