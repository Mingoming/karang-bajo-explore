import type { ReactNode } from "react";

import styles from "./explore.module.css";

type PublicStatePanelProps = Readonly<{
  title: string;
  description: string;
  state: "loading" | "empty" | "error";
  eyebrow?: string;
  /** Large code above the title, such as 404. */
  code?: string;
  children?: ReactNode;
}>;

/** Full-page loading, missing and error states of the public site. */
export function PublicStatePanel({
  title,
  description,
  state,
  eyebrow,
  code,
  children,
}: PublicStatePanelProps) {
  const Title = state === "loading" ? "p" : "h1";
  return (
    <div className={styles.page}>
      <div
        className={styles.state}
        role={state === "error" ? "alert" : "status"}
        aria-live="polite"
        aria-busy={state === "loading"}
      >
        {code && (
          <p className={styles.code} aria-hidden="true">
            {code}
          </p>
        )}
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <Title className={`${styles.display} ${styles.serif}`}>{title}</Title>
        <p className={styles.lead}>{description}</p>
        {children && <div className={styles.actions}>{children}</div>}
      </div>
      {state === "loading" && (
        <div className={styles.skeleton} aria-hidden="true">
          <div />
          <div />
          <div />
        </div>
      )}
    </div>
  );
}
