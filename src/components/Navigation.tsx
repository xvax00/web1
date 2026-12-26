"use client"; // 今開いているページを調べるので、ブラウザ側で動かす

import Link from "next/link";
import { usePathname } from "next/navigation";

// 機能を増やすときは、ここに1行足す
const PAGES = [
  { href: "/", label: "要約" },
  { href: "/rewrite", label: "校正・リライト" },
];

export function Navigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="機能の切り替え" className="flex flex-wrap gap-x-1 sm:px-4">
      {PAGES.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="rounded-t-md px-4 pt-3 pb-2.5 font-mincho text-lg hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink aria-[current=page]:bg-paper aria-[current=page]:no-underline sm:px-6 sm:text-xl"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
