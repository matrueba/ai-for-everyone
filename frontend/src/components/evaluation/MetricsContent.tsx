import React from "react";
import { Card } from "../ui/Card";
import { Stack } from "../ui/Page";
import { Callout, Formula, SectionTitle } from "../ui/Bits";
import Icon from "../ui/Icon";
import { useT } from "../../i18n";
import ConfusionMatrix from "./ConfusionMatrix";
import RegressionPlayground from "./RegressionPlayground";
import ClassificationPlayground from "./ClassificationPlayground";
import styles from "./Evaluation.module.css";

const OUTCOMES = ["tp", "tn", "fp", "fn"] as const;

const Metric: React.FC<{ title: string; body: string; formula?: string }> = ({ title, body, formula }) => (
    <Card variant="sunken" padding="md" className={styles.item}>
        <h4 className={styles.itemTitle}>{title}</h4>
        <p className="prose prose-sm">{body}</p>
        {formula && <Formula size="sm">{formula}</Formula>}
    </Card>
);

const MetricsContent: React.FC = () => {
    const { metrics: t, tabs } = useT("evaluation");
    const { regression, classification } = t;

    return (
        <div className="animate-in">
            <Stack gap="md">
                <Card as="section" padding="lg">
                    <SectionTitle step={2}>{tabs.metrics}</SectionTitle>
                    <div className={`prose ${styles.columns}`}>
                        <p>{t.p1}</p>
                        <p>{t.p2}</p>
                    </div>
                </Card>

                <Card as="section" padding="lg">
                    <h3 className={styles.heading}>{regression.heading}</h3>
                    <div className={styles.grid}>
                        <Metric {...regression.mae} formula="(1/n) Σ |y - ŷ|" />
                        <Metric {...regression.rmse} formula="√( (1/n) Σ (y - ŷ)² )" />
                        <Metric {...regression.r2} formula={"1 - Σ (y - ŷ)²\n/ Σ (y - ȳ)²"} />
                    </div>
                    <p className={`prose prose-sm ${styles.symbols}`}>{regression.symbols}</p>
                </Card>

                <RegressionPlayground />

                <Card as="section" padding="lg">
                    <h3 className={styles.heading}>{classification.heading}</h3>
                    <div className={styles.columns}>
                        <div className="prose">
                            <p>{classification.lead}</p>
                            <ul>
                                {OUTCOMES.map((id) => {
                                    const { name, short, body } = classification.outcomes[id];
                                    return (
                                        <li key={id}>
                                            <strong>{`${name} (${short}):`}</strong> {body}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                        <ConfusionMatrix />
                    </div>

                    <p className={`prose ${styles.lead}`}>{classification.metricsLead}</p>
                    <Card variant="sunken" padding="md" className={styles.accuracy}>
                        <div className={styles.item}>
                            <h4 className={styles.itemTitle}>{classification.accuracy.title}</h4>
                            <p className="prose prose-sm">{classification.accuracy.body}</p>
                            <Formula size="sm">{classification.accuracy.formula}</Formula>
                        </div>
                        <Callout tone="orange" icon="alert">
                            <p>{classification.accuracy.warning}</p>
                        </Callout>
                    </Card>
                    <div className={styles.grid}>
                        <Metric {...classification.precision} />
                        <Metric {...classification.recall} />
                        <Metric {...classification.f1} />
                    </div>
                </Card>

                <ClassificationPlayground />

                <Card as="section" padding="lg">
                    <SectionTitle step={<Icon name="scale" size={18} />}>{t.goodModel.heading}</SectionTitle>
                    <p className="prose">{t.goodModel.body}</p>
                </Card>
            </Stack>
        </div>
    );
};

export default MetricsContent;
