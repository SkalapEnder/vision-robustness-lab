"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Navigation.module.css";

const links = [
  { href: "/", label: "Мониторинг" },
  { href: "/journal", label: "Журнал" },
  { href: "/metrics", label: "Метрики" },
  { href: "/settings", label: "Настройки" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav} aria-label="Разделы">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className={styles.link}
          aria-current={pathname === href ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
