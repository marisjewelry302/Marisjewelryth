import Link from "next/link";
import { localizePath } from "../lib/i18n";
import { getReadyToShipCategoryPath, READY_TO_SHIP_CATEGORIES } from "../lib/ready-to-ship-catalogue";
import { uiText } from "../lib/ui-text";
import styles from "./ready-to-ship.module.css";

export default function ReadyToShipNav({ locale, category, basePath, query }) {
  const copy = uiText[locale];
  const queryString = query ? `?${new URLSearchParams({ q: query })}` : "";

  return (
    <nav className={styles.categoryNav} aria-label={copy.readyToShip.categoryMenu}>
      {[null, ...READY_TO_SHIP_CATEGORIES].map((item) => (
        <Link
          key={item?.key || "all"}
          href={localizePath(getReadyToShipCategoryPath(item, basePath), locale) + queryString}
          aria-current={item?.key === category?.key ? "page" : undefined}
        >
          {item ? copy.collections[item.collection].title : copy.readyToShip.allCategories}
        </Link>
      ))}
    </nav>
  );
}
