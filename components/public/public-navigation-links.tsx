"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import {
  getGuideNavigation,
  isPublicNavigationItemActive,
  type PublicNavigationItem,
} from "@/config/public-navigation";
import type { PublicDictionary } from "@/lib/i18n/dictionaries";
import type { PublicLocale } from "@/lib/i18n/locale";

export function PublicNavigationLinks({
  locale,
  dictionary,
}: Readonly<{ locale: PublicLocale; dictionary: PublicDictionary }>) {
  const pathname = usePathname();
  const { priority, groups } = getGuideNavigation(locale, dictionary);

  function entry(item: PublicNavigationItem, direct = false) {
    return (
      <NavigationMenuLink
        asChild
        active={isPublicNavigationItemActive(pathname, item.href)}
        className={direct ? navigationMenuTriggerStyle() : "min-h-11"}
      >
        <Link href={item.href}>{item.label}</Link>
      </NavigationMenuLink>
    );
  }
  return (
    <NavigationMenu viewport={false} aria-label={dictionary.navigation.label}>
      <NavigationMenuList className="gap-1 xl:gap-3">
        {priority.map((item) => (
          <NavigationMenuItem key={item.key}>
            {entry(item, true)}
          </NavigationMenuItem>
        ))}
        {groups.map((group) => (
          <NavigationMenuItem key={group.label}>
            <NavigationMenuTrigger>{group.label}</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="w-56 p-1">
                {group.items.map((item) => (
                  <li key={item.key}>{entry(item)}</li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
