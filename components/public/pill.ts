import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import styles from "./explore.module.css";

/** shadcn button classes for links, in the rounded style of the public site. */
export function pill(tone: "primary" | "outline" | "sage" = "primary") {
  return cn(
    buttonVariants({
      size: "lg",
      variant: tone === "outline" ? "outline" : "default",
    }),
    styles.pill,
    tone !== "primary" && styles[tone],
  );
}
