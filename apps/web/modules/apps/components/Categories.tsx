import Image from "next/image";
import Link from "next/link";

import { useLocale } from "@calcom/lib/hooks/useLocale";
import classNames from "@calcom/ui/classNames";
import { Icon } from "@calcom/ui/components/icon";
import type { IconName } from "@calcom/ui/components/icon";
import { SkeletonText } from "@calcom/ui/components/skeleton";

import { Slider } from "./Slider";

type CategoryTheme = { card: string; accent: string; icon: IconName };

// Color treatments reuse the design system's semantic palette (same pairs as Badge variants).
const PALETTE: Omit<CategoryTheme, "icon">[] = [
  { card: "bg-cal-info border-transparent", accent: "text-info" },
  { card: "bg-cal-success border-transparent", accent: "text-success" },
  { card: "bg-attention border-transparent", accent: "text-attention" },
  { card: "bg-purple-50 border-transparent dark:bg-muted", accent: "text-purple-800 dark:text-purple-300" },
  { card: "bg-error border-transparent", accent: "text-error" },
  { card: "bg-emphasis border-transparent", accent: "text-emphasis" },
];

const CATEGORY_THEMES: Record<string, { palette: number; icon: IconName }> = {
  calendar: { palette: 0, icon: "calendar" },
  video: { palette: 3, icon: "video" },
  payment: { palette: 1, icon: "credit-card" },
  conferencing: { palette: 2, icon: "users" },
  analytics: { palette: 4, icon: "chart-bar" },
  automation: { palette: 2, icon: "zap" },
  crm: { palette: 0, icon: "contact" },
  messaging: { palette: 1, icon: "message-circle" },
  web3: { palette: 3, icon: "globe" },
  other: { palette: 5, icon: "grid-3x3" },
};

function getCategoryTheme(name: string): CategoryTheme {
  const known = CATEGORY_THEMES[name];
  const fallback = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const palette = PALETTE[(known?.palette ?? fallback) % PALETTE.length];
  return { ...palette, icon: known?.icon ?? "blocks" };
}

export function AppStoreCategories({
  categories,
}: {
  categories: {
    name: string;
    count: number;
  }[];
}) {
  const { t, isLocaleReady } = useLocale();
  return (
    <div>
      <Slider
        title={t("featured_categories")}
        items={categories}
        itemKey={(category) => category.name}
        options={{
          perView: 5,
          breakpoints: {
            768 /* and below */: {
              perView: 2,
            },
          },
        }}
        renderItem={(category) => {
          const theme = getCategoryTheme(category.name);
          return (
            <Link
              key={category.name}
              href={`/apps/categories/${category.name}`}
              data-testid={`app-store-category-${category.name}`}
              className={classNames(
                "group relative flex h-full overflow-hidden rounded-xl border transition hover:shadow-md",
                theme.card
              )}>
              <div className="flex w-full flex-col px-5 py-4">
                <div className="flex items-start justify-between">
                  <span
                    className={classNames(
                      "bg-default flex h-9 w-9 items-center justify-center rounded-lg shadow-sm",
                      theme.accent
                    )}>
                    <Icon name={theme.icon} className="h-5 w-5" />
                  </span>
                  <Image
                    src={`/app-categories/${category.name}.svg`}
                    width={72}
                    height={72}
                    alt={category.name}
                    className="-mr-1 -mt-1 transition group-hover:scale-105 dark:invert"
                  />
                </div>
                {isLocaleReady ? (
                  <h3 className="text-emphasis mt-3 text-sm font-semibold capitalize">{category.name}</h3>
                ) : (
                  <SkeletonText invisible />
                )}
                <p className={classNames("flex items-center gap-1 pt-1 text-sm font-medium", theme.accent)}>
                  {isLocaleReady ? t("number_apps", { count: category.count }) : <SkeletonText invisible />}
                  <Icon
                    name="arrow-right"
                    className="inline-block h-4 w-4 transition group-hover:translate-x-0.5"
                  />
                </p>
              </div>
            </Link>
          );
        }}
      />
    </div>
  );
}
