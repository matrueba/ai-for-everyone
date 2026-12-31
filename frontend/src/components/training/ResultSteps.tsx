/** Steps that look at the trained model on each of the three sets. */
import React, { useState } from "react";
import type { DatasetPart, PartResult, TrainingProblem, TrainingResponse } from "../../api";
import { Callout, Slider, Stat } from "../ui/Bits";
import ConfusionMatrix from "../evaluation/ConfusionMatrix";
import PredictionPlot from "./PredictionPlot";
import { FEATURES, PARTS, isRegression, missedGoals, overfits } from "./config";
import { sampleRows, useFormat } from "./useFormat";
import styles from "./Training.module.css";

type Results = NonNullable<TrainingResponse["results"]>;
interface StepProps {
    problem: TrainingProblem;
    results: Results;
}

const toneOf = (part: DatasetPart) => PARTS.find(({ id }) => id === part)?.tone ?? "indigo";

/** Scatter of predictions for regression, confusion matrix for classification. */
const PartFigure: React.FC<{ result: PartResult; part: DatasetPart }> = ({ result, part }) =>
    isRegression(result.metrics) ? (
        <PredictionPlot result={result} tone={toneOf(part)} />
    ) : (
        <ConfusionMatrix counts={result.metrics.confusion} />
    );

const PartMetrics: React.FC<{ problem: TrainingProblem; result: PartResult; part: DatasetPart; goals?: boolean }> = ({ problem, result, part, goals = false }) => {
    const { t, metricRows } = useFormat(problem);
    return (
        <div className={styles.stats}>
            {metricRows(result.metrics).map(({ id, label, value, goal }) => (
                <div key={id}>
                    <Stat size="md" tone={toneOf(part)} label={label} value={value} />
                    {goals && goal && <p className={styles.hint}>{`${t.metrics.goal}: ${goal}`}</p>}
                </div>
            ))}
        </div>
    );
};

export const MetricsStep: React.FC<StepProps> = ({ problem, results }) => {
    const { t } = useFormat(problem);
    return (
        <>
            <p className="prose">{t.results.lead}</p>
            <div className={styles.columns}>
                <div className={styles.controls}>
                    <PartMetrics problem={problem} result={results.train} part="train" />
                    <Callout tone="orange" icon="alert">
                        <p>{t.results.note}</p>
                    </Callout>
                </div>
                <PartFigure result={results.train} part="train" />
            </div>
        </>
    );
};

export const ValidationStep: React.FC<StepProps> = ({ problem, results }) => {
    const { t, metricRows } = useFormat(problem);
    const missed = missedGoals(problem, results.validation);
    let verdict: "good" | "overfitting" | "underfitting" | "short" = "good";
    if (missed.length > 0) {
        if (missedGoals(problem, results.train).length > 0) verdict = "underfitting";
        else verdict = overfits(results.train, results.validation) ? "overfitting" : "short";
    }
    const validation = metricRows(results.validation.metrics);

    return (
        <>
            <p className="prose">{t.validation.lead}</p>
            <div className={styles.columns}>
                <div className={styles.controls}>
                    <div className={styles.tableScroll}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th scope="col">{t.metrics.metric}</th>
                                    <th scope="col">{t.sets.train}</th>
                                    <th scope="col" className={styles.targetColumn}>{t.sets.validation}</th>
                                    <th scope="col">{t.metrics.goal}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {metricRows(results.train.metrics).map(({ id, label, value, goal }, i) => (
                                    <tr key={id}>
                                        <th scope="row">{label}</th>
                                        <td>{value}</td>
                                        {goal ? (
                                            <td className={styles.outcome} data-tone={missed.some((metric) => metric === id) ? "red" : "green"}>
                                                {validation[i]?.value}
                                            </td>
                                        ) : (
                                            <td className={styles.targetColumn}>{validation[i]?.value}</td>
                                        )}
                                        <td>{goal ?? "—"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <Callout tone={verdict === "good" ? "green" : "orange"} icon={verdict === "good" ? "sparkles" : "alert"}>
                        <p>{t.validation[verdict]}</p>
                    </Callout>
                </div>
                <PartFigure result={results.validation} part="validation" />
            </div>
        </>
    );
};

export const passesTest = (problem: TrainingProblem, results: Results) =>
    missedGoals(problem, results.test).length === 0;

type Model = NonNullable<TrainingResponse["model"]>;

/** Inference with values chosen by the user. */
const TryModel: React.FC<{ problem: TrainingProblem; model: Model }> = ({ problem, model }) => {
    const { t, fixed, share, targetCell } = useFormat(problem);
    const [inputs, setInputs] = useState<number[]>(() => FEATURES[problem].map(({ start }) => start));
    const z = inputs.reduce((total, value, i) => total + value * (model.weights[i] ?? 0), model.bias);
    const copy = t.test.tryIt;
    const probability = 1 / (1 + Math.exp(-z));

    return (
        <section className={styles.tryModel}>
            <div>
                <h4 className={styles.subheading}>{copy.heading}</h4>
                <p className={styles.note}>{copy.lead}</p>
                {t.problems[problem].hidden && <p className={styles.note}>{copy.hidden}</p>}
            </div>
            <div className={styles.controls}>
                {FEATURES[problem].map(({ id, decimals, min, max, step }, i) => {
                    const { name, unit } = t.variables[id];
                    const value = inputs[i] ?? min;
                    return (
                        <Slider
                            key={id}
                            label={name}
                            valueLabel={`${fixed(value, decimals)} ${unit}`.trim()}
                            value={value}
                            min={min}
                            max={max}
                            step={step}
                            onChange={(next) => setInputs(inputs.map((old, j) => (j === i ? next : old)))}
                        />
                    );
                })}
            </div>
            <div className={styles.prediction} role="status">
                {problem === "regression" ? (
                    <Stat size="md" tone="indigo" label={copy.result.regression} value={`${fixed(Math.max(0, z), 0)} km`} />
                ) : (
                    <>
                        <Stat size="md" tone="indigo" label={copy.result.classification} value={share(probability)} />
                        <Stat size="md" tone={probability >= 0.5 ? "red" : "green"} label={copy.answer} value={targetCell(probability)} />
                    </>
                )}
            </div>
        </section>
    );
};

export const TestStep: React.FC<StepProps & { model: Model }> = ({ problem, results, model }) => {
    const { t, metricList, share, featureHeads, featureCells, targetCell } = useFormat(problem);
    const { test } = results;
    const passed = passesTest(problem, results);

    return (
        <>
            <p className="prose">{t.test.lead}</p>
            <div className={styles.columns}>
                <div className={styles.controls}>
                    <PartMetrics problem={problem} result={test} part="test" goals />
                    <PartFigure result={test} part="test" />
                </div>
                <div className={styles.tableBlock}>
                    <h4 className={styles.subheading}>{t.test.samples}</h4>
                    <div className={styles.tableScroll}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    {featureHeads.map((head) => <th key={head} scope="col">{head}</th>)}
                                    <th scope="col">{t.test.actual}</th>
                                    <th scope="col" className={styles.targetColumn}>{t.test.predicted}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sampleRows(test, problem).map((i) => {
                                    const actual = test.actual[i] ?? 0;
                                    const predicted = test.predicted[i] ?? 0;
                                    const hit = actual >= 0.5 === predicted >= 0.5;
                                    return (
                                        <tr key={i}>
                                            {featureCells(test.X[i] ?? []).map((cell, j) => <td key={j}>{cell}</td>)}
                                            <td>{targetCell(actual)}</td>
                                            {problem === "regression" ? (
                                                <td className={styles.targetColumn}>{targetCell(predicted)}</td>
                                            ) : (
                                                <td className={styles.outcome} data-tone={hit ? "green" : "red"}>
                                                    {`${targetCell(predicted)} (${share(Math.round(predicted * 100) / 100)})`}
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {problem === "classification" && <p className={styles.note}>{t.test.probabilityNote}</p>}
                    <TryModel problem={problem} model={model} />
                </div>
            </div>
            <Callout
                tone={passed ? "green" : "orange"}
                icon={passed ? "sparkles" : "alert"}
                title={passed ? t.test.passTitle : t.test.failTitle}
            >
                <p>{passed ? t.test.pass : t.test.fail(metricList(missedGoals(problem, test)))}</p>
            </Callout>
        </>
    );
};
