"use client";

import { useState } from "react";
import type { SymbolGroup } from "../lib/symbols";
import Popover from "./Popover";
import styles from "./Popover.module.css";

interface SymbolMenuProps {
  label: string;
  trigger: string;
  groups: SymbolGroup[];
  onPick: (symbol: string) => void;
}

export function SymbolMenu({ label, trigger, groups, onPick }: SymbolMenuProps) {
  const [tab, setTab] = useState(0);
  const group = groups[tab] ?? groups[0];

  return (
    <Popover label={label} trigger={trigger}>
      {() => (
        <div>
          <div className={styles.tabs} role="tablist">
            {groups.map((g, i) => (
              <button
                key={g.name}
                type="button"
                role="tab"
                aria-selected={i === tab}
                className={`${styles.tab} ${i === tab ? styles.tabActive : ""}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setTab(i)}
              >
                {g.name}
              </button>
            ))}
          </div>
          <div className={styles.grid}>
            {group.items.map((item) => (
              <button
                key={item}
                type="button"
                className={styles.cell}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onPick(item)}
                aria-label={`Insert ${item}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}
    </Popover>
  );
}

function dateOptions(now: Date): { label: string; text: string }[] {
  const pad = (n: number) => String(n).padStart(2, "0");
  const iso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  return [
    { label: "Long date", text: now.toLocaleDateString(undefined, { dateStyle: "long" }) },
    {
      label: "With weekday",
      text: now.toLocaleDateString(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    },
    { label: "Short date", text: now.toLocaleDateString(undefined, { dateStyle: "short" }) },
    { label: "Year-month-day", text: iso },
    { label: "Time", text: now.toLocaleTimeString(undefined, { timeStyle: "short" }) },
    {
      label: "Date and time",
      text: now.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }),
    },
  ];
}

export function DateMenu({ onPick }: { onPick: (text: string) => void }) {
  return (
    <Popover label="Insert date or time" trigger="📅">
      {(close) => (
        <ul className={styles.list}>
          {dateOptions(new Date()).map((o) => (
            <li key={o.label}>
              <button
                type="button"
                className={styles.option}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onPick(o.text);
                  close();
                }}
              >
                <span>{o.text}</span>
                <span className={styles.optionHint}>{o.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Popover>
  );
}