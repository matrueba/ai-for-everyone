import React from "react";
import { Card } from "../ui/Card";
import { Stack } from "../ui/Page";
import { Callout, SectionTitle } from "../ui/Bits";
import { useT } from "../../i18n";
import styles from "./Evaluation.module.css";

const HYPERPARAMETERS = ["learningRate", "batchSize", "epochs"] as const;

const HyperparametersContent: React.FC = () => {
    const { hyperparameters: t, tabs } = useT("evaluation");

    return (
        <div className="animate-in">
            <Stack gap="md">
                <Card as="section" padding="lg">
                    <SectionTitle step={3}>{tabs.hyperparameters}</SectionTitle>
                    <h3 className={styles.heading}>{t.what.heading}</h3>
                    <div className={styles.columns}>
                        <p className="prose">{t.what.p1}</p>
                        <div className="prose">
                            <Callout icon="info">
                                <p>{t.what.distinction}</p>
                            </Callout>
                            <p>{t.what.p2}</p>
                        </div>
                    </div>
                </Card>

                <Card as="section" padding="lg">
                    <p className="prose">{t.list.lead}</p>
                    <div className={styles.grid}>
                        {HYPERPARAMETERS.map((id) => (
                            <Card key={id} variant="sunken" padding="md" className={styles.item}>
                                <h4 className={styles.itemTitle}>{t.list[id].title}</h4>
                                <p className="prose prose-sm">{t.list[id].body}</p>
                            </Card>
                        ))}
                    </div>
                </Card>

                <Card as="section" padding="lg">
                    <div className={styles.columns}>
                        <p className="prose">{t.cost.p1}</p>
                        <Callout tone="orange" icon="alert">
                            <p>{t.cost.example}</p>
                        </Callout>
                    </div>
                    <p className={`prose ${styles.lead}`}>{t.cost.outro}</p>
                </Card>
            </Stack>
        </div>
    );
};

export default HyperparametersContent;
