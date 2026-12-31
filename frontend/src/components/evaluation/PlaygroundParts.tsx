/** Pieces shared by the two metric playgrounds. */
import React, { useLayoutEffect, useRef, useState } from "react";
import { Callout } from "../ui/Bits";
import type { Tone } from "../ui/Bits";
import styles from "./Playground.module.css";

/** Width of the plot container, so charts are drawn at real size and stay readable on phones. */
export function useWidth() {
    const ref = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        setWidth(el.clientWidth);
        const observer = new ResizeObserver(() => setWidth(el.clientWidth));
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return [ref, width] as const;
}

export interface MetricCopy {
    question: string;
    how: string;
    takeaway: string;
}

/** Figure on one side, readings and controls on the other, and the lesson below. */
export const Lab: React.FC<{ copy: MetricCopy; figure: React.ReactNode; children: React.ReactNode }> = ({
    copy,
    figure,
    children,
}) => (
    <div className={styles.lab}>
        <div>
            <h4 className={styles.question}>{copy.question}</h4>
            <p className="prose prose-sm">{copy.how}</p>
        </div>
        <div className={styles.body}>
            <div className={styles.figure}>{figure}</div>
            <div className={styles.panel}>{children}</div>
        </div>
        <Callout icon="lightbulb">
            <p>{copy.takeaway}</p>
        </Callout>
    </div>
);

export const Bars: React.FC<{ items: { label: string; value: string; share: number; tone: Tone }[] }> = ({ items }) => (
    <dl className={styles.bars}>
        {items.map(({ label, value, share, tone }) => (
            <div key={label} data-tone={tone}>
                <dt>{label}</dt>
                <dd>
                    <span className={styles.track}>
                        <span className={styles.bar} style={{ width: `${share * 100}%` }} />
                    </span>
                    <span className={styles.barValue}>{value}</span>
                </dd>
            </div>
        ))}
    </dl>
);

export const Legend: React.FC<{ items: { label: string; tone: Tone }[] }> = ({ items }) => (
    <ul className={styles.legend}>
        {items.map(({ label, tone }) => (
            <li key={label} data-tone={tone}>{label}</li>
        ))}
    </ul>
);
