import React from "react";
import { Card } from "../ui/Card";
import { Stack } from "../ui/Page";
import { Callout, Formula, SectionTitle } from "../ui/Bits";
import { useT } from "../../i18n";
import styles from "./Evaluation.module.css";

/** Error level on the training and validation sets in each situation. */
const FITS = [
    { id: "underfitting", training: "high", validation: "high" },
    { id: "good", training: "low", validation: "low" },
    { id: "overfitting", training: "low", validation: "high" },
] as const;

const ErrorLevel: React.FC<{ level: "high" | "low" }> = ({ level }) => {
    const { table } = useT("evaluation").regularization.balance;
    return (
        <td className={styles.level} data-tone={level === "high" ? "red" : "green"}>
            {table[level]}
        </td>
    );
};

const RegularizationContent: React.FC = () => {
    const { overfitting, technique, balance, test, yourTurn } = useT("evaluation").regularization;

    return (
        <div className="animate-in">
            <Stack gap="md">
                <Card as="section" padding="lg">
                    <SectionTitle step={4}>{overfitting.heading}</SectionTitle>
                    <div className={styles.columns}>
                        <div className="prose">
                            <p>{overfitting.p1}</p>
                            <p>{overfitting.p2}</p>
                        </div>
                        <div className="prose">
                            <p>{overfitting.p3}</p>
                            <Callout icon="info">
                                <p>{overfitting.p4}</p>
                            </Callout>
                        </div>
                    </div>
                </Card>

                <Card as="section" padding="lg">
                    <h3 className={styles.heading}>{technique.heading}</h3>
                    <div className={`prose ${styles.columns}`}>
                        <p>{technique.p1}</p>
                        <p>{technique.p2}</p>
                    </div>
                    <div className={`${styles.grid} ${styles.costs}`}>
                        <Card variant="sunken" padding="md" className={styles.item}>
                            <h4 className={styles.itemTitle}>{technique.regression}</h4>
                            <Formula size="sm">{"J = (1/n) Σ (y - ŷ)²\n+ λ Σ w²"}</Formula>
                        </Card>
                        <Card variant="sunken" padding="md" className={styles.item}>
                            <h4 className={styles.itemTitle}>{technique.classification}</h4>
                            <Formula size="sm">
                                {"J = -1/n Σ [y·log(ŷ) + "}
                                <span className={styles.unbroken}>(1-y)·log(1-ŷ)]</span>
                                {"\n+ λ Σ w²"}
                            </Formula>
                        </Card>
                    </div>
                    <div className={`${styles.columns} ${styles.lead}`}>
                        <p className="prose">{technique.terms}</p>
                        <Callout icon="sliders">
                            <p>{technique.lambda}</p>
                        </Callout>
                    </div>
                </Card>

                <Card as="section" padding="lg">
                    <h3 className={styles.heading}>{balance.heading}</h3>
                    <div className={styles.columns}>
                        <div className="prose">
                            <p>{balance.p1}</p>
                            <p>{balance.p2}</p>
                        </div>
                        <table className={styles.fits}>
                            <thead>
                                <tr>
                                    <th scope="col">{balance.table.situation}</th>
                                    <th scope="col">{balance.table.training}</th>
                                    <th scope="col">{balance.table.validation}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {FITS.map(({ id, training, validation }) => (
                                    <tr key={id}>
                                        <th scope="row">{balance.table[id]}</th>
                                        <ErrorLevel level={training} />
                                        <ErrorLevel level={validation} />
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <Card as="section" padding="lg">
                    <h3 className={styles.heading}>{test.heading}</h3>
                    <div className={`prose ${styles.columns}`}>
                        <p>{test.p1}</p>
                        <p>{test.p2}</p>
                    </div>
                </Card>

                <Card as="section" padding="lg">
                    <h3 className={styles.heading}>{yourTurn.heading}</h3>
                    <p className="prose">{yourTurn.body}</p>
                </Card>
            </Stack>
        </div>
    );
};

export default RegularizationContent;
