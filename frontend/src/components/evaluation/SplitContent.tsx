import React from "react";
import { Card } from "../ui/Card";
import { Stack } from "../ui/Page";
import { SectionTitle } from "../ui/Bits";
import type { Tone } from "../ui/Bits";
import { useI18n } from "../../i18n";
import styles from "./Evaluation.module.css";

/** The usual split quoted in the text; the bar is drawn to scale from it. */
const SETS: { id: "train" | "validation" | "test"; share: number; tone: Tone }[] = [
    { id: "train", share: 0.7, tone: "indigo" },
    { id: "validation", share: 0.15, tone: "orange" },
    { id: "test", share: 0.15, tone: "green" },
];

const SplitContent: React.FC = () => {
    const { t: dict, formatNumber } = useI18n();
    const { intro, split: t, tabs } = dict.evaluation;

    return (
        <div className="animate-in">
            <Stack gap="md">
                <Card as="section" padding="lg">
                    <div className={`prose ${styles.columns}`}>
                        <p>{intro.p1}</p>
                        <p>{intro.p2}</p>
                    </div>
                </Card>

                <Card as="section" padding="lg">
                    <SectionTitle step={1}>{tabs.split}</SectionTitle>
                    <div className={`prose ${styles.columns}`}>
                        <p>{t.p1}</p>
                        <p>{t.p2}</p>
                    </div>

                    <div className={styles.grid}>
                        {SETS.map(({ id, tone }) => (
                            <Card key={id} variant="sunken" padding="md" className={styles.item}>
                                <h3 className={styles.itemTitle}>
                                    <span className={styles.swatch} data-tone={tone} aria-hidden />
                                    {t.sets[id].title}
                                </h3>
                                <p className="prose prose-sm">{t.sets[id].body}</p>
                            </Card>
                        ))}
                    </div>

                    <p className={`prose ${styles.lead}`}>{t.ratio}</p>
                    {/* Same figures as the sentence above, so assistive tech skips it. */}
                    <div className={styles.splitBar} aria-hidden>
                        {SETS.map(({ id, share, tone }) => (
                            <span key={id} data-tone={tone} style={{ flexGrow: share }}>
                                {formatNumber(share, { style: "percent" })}
                            </span>
                        ))}
                    </div>
                </Card>
            </Stack>
        </div>
    );
};

export default SplitContent;
