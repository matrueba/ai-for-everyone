/** Steps before there is a model: the problem, the split and the training itself. */
import React from "react";
import type { TrainingDataset, TrainingProblem } from "../../api";
import Button from "../ui/Button";
import { Card } from "../ui/Card";
import { Callout, Slider, Stat, Status } from "../ui/Bits";
import LossChart from "./LossChart";
import {
    BATCH_SIZES,
    EPOCHS,
    FEATURES,
    L2_VALUES,
    LEARNING_RATES,
    MIN_CHECK,
    MIN_TRAIN,
    PARTS,
    SPLIT_STEP,
    partSizes,
} from "./config";
import type { Hyperparameters, Split } from "./config";
import type { TrainingRun } from "./useTraining";
import { useFormat } from "./useFormat";
import styles from "./Training.module.css";

const PREVIEW_ROWS = 6;
const SUBSCRIPTS = ["₁", "₂", "₃"];

export const IntroStep: React.FC<{ problem: TrainingProblem; dataset: TrainingDataset }> = ({ problem, dataset }) => {
    const { t, formatNumber, goal, featureHeads, targetHead, featureCells, targetCell } = useFormat(problem);
    const copy = t.problems[problem];
    const variable = (symbol: string, { name, unit }: { name: string; unit: string }) => (
        <li key={symbol}>
            <span className={styles.symbol}>{symbol}</span>
            <span>{unit ? `${name} (${unit})` : name}</span>
        </li>
    );

    return (
        <>
            <div className={styles.columns}>
                <div className="prose">
                    <p>{copy.problem}</p>
                    <p>{copy.goal}</p>
                </div>
                <div>
                    <h4 className={styles.subheading}>{t.intro.variables}</h4>
                    <ul className={styles.variables}>
                        {variable("Y", copy.target)}
                        {FEATURES[problem].map(({ id }, i) => variable(`X${SUBSCRIPTS[i]}`, t.variables[id]))}
                    </ul>
                    {copy.hidden && <p className={styles.note}>{copy.hidden}</p>}
                </div>
            </div>

            <div className={styles.columns}>
                <div className={styles.tableBlock}>
                    <h4 className={styles.subheading}>{t.intro.dataset}</h4>
                    <p className={styles.note}>{t.intro.datasetNote(formatNumber(dataset.records))}</p>
                    <div className={styles.tableScroll}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    {featureHeads.map((head) => <th key={head} scope="col">{head}</th>)}
                                    <th scope="col" className={styles.targetColumn}>{targetHead}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dataset.X.slice(0, PREVIEW_ROWS).map((row, i) => (
                                    <tr key={i}>
                                        {featureCells(row).map((cell, j) => <td key={j}>{cell}</td>)}
                                        <td className={styles.targetColumn}>{targetCell(dataset.y[i] ?? 0)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                <Callout icon="target" title={t.intro.metrics}>
                    <p>{copy.goodMetrics(goal)}</p>
                </Callout>
            </div>
        </>
    );
};

interface SplitStepProps {
    problem: TrainingProblem;
    records: number;
    split: Split;
    onChange: (split: Split) => void;
    /** A model trained with the current split would be lost by changing it. */
    trained: boolean;
}

export const SplitStep: React.FC<SplitStepProps> = ({ problem, records, split, onChange, trained }) => {
    const { t, formatNumber } = useFormat(problem);
    const percent = (value: number) => formatNumber(value / 100, { style: "percent" });
    const shares = { ...split, test: 100 - split.train - split.validation };
    const sizes = partSizes(split, records);

    const setTrain = (train: number) =>
        onChange({ train, validation: Math.min(split.validation, 100 - MIN_CHECK - train) });

    return (
        <>
            <p className="prose">{t.split.lead}</p>
            <div className={styles.columns}>
                <div className={styles.controls}>
                    <Slider
                        label={t.sets.train}
                        valueLabel={percent(split.train)}
                        value={split.train}
                        min={MIN_TRAIN}
                        max={100 - 2 * MIN_CHECK}
                        step={SPLIT_STEP}
                        onChange={setTrain}
                    />
                    <Slider
                        tone="orange"
                        label={t.sets.validation}
                        valueLabel={percent(split.validation)}
                        value={split.validation}
                        min={MIN_CHECK}
                        max={100 - MIN_CHECK - split.train}
                        step={SPLIT_STEP}
                        onChange={(validation) => onChange({ ...split, validation })}
                    />
                </div>

                <div className={styles.controls}>
                    {/* Same figures as the readings below. */}
                    <div className={styles.splitBar} aria-hidden>
                        {PARTS.map(({ id, tone }) => (
                            <span key={id} data-tone={tone} style={{ flexGrow: shares[id] }} />
                        ))}
                    </div>
                    <div className={styles.parts}>
                        {PARTS.map(({ id, tone }) => (
                            <div key={id}>
                                <Stat size="md" tone={tone} label={t.sets[id]} value={percent(shares[id])} />
                                <p className={styles.note}>{t.split.records(formatNumber(sizes[id]))}</p>
                            </div>
                        ))}
                    </div>
                    {trained && <p className={styles.note}>{t.split.resets}</p>}
                </div>
            </div>
        </>
    );
};

/** Slider over a list of values that are not evenly spaced. */
const OptionSlider: React.FC<{
    options: number[];
    value: number;
    onChange: (value: number) => void;
    label: string;
    valueLabel: string;
}> = ({ options, value, onChange, label, valueLabel }) => (
    <Slider
        label={label}
        valueLabel={valueLabel}
        value={options.indexOf(value)}
        min={0}
        max={options.length - 1}
        step={1}
        onChange={(index) => onChange(options[index] ?? value)}
    />
);

interface TrainStepProps {
    problem: TrainingProblem;
    values: Hyperparameters;
    onChange: (values: Hyperparameters) => void;
    training: TrainingRun;
    onTrain: () => void;
}

export const TrainStep: React.FC<TrainStepProps> = ({ problem, values, onChange, training, onTrain }) => {
    const { t: dict, formatNumber, fixed } = useFormat(problem);
    const t = dict.training;
    const { run, status, point } = training;
    const busy = status === "loading" || status === "playing";
    const number = (value: number) => formatNumber(value, { maximumFractionDigits: 4 });

    const blownUp = run?.diverged && !busy;
    const current = run?.history[point];

    const hyperparameters = [
        { id: "learningRate", options: LEARNING_RATES },
        { id: "epochs", options: null },
        { id: "batchSize", options: BATCH_SIZES },
        { id: "l2", options: L2_VALUES },
    ] as const;

    return (
        <>
            <div className={`prose ${styles.columns}`}>
                <p>{t.lead}</p>
                <p>{t.normalized}</p>
            </div>
            <div className={styles.trainLayout}>
                <div className={styles.controls}>
                    <fieldset className={styles.controls} disabled={busy}>
                        <legend className="visually-hidden">{t.heading}</legend>
                        {hyperparameters.map(({ id, options }) => {
                            const common = {
                                label: t[id].label,
                                value: values[id],
                                valueLabel: number(values[id]),
                                onChange: (value: number) => onChange({ ...values, [id]: value }),
                            };
                            return (
                                <div key={id}>
                                    {options ? <OptionSlider {...common} options={[...options]} /> : <Slider {...common} {...EPOCHS} />}
                                    <p className={styles.hint}>{t[id].hint}</p>
                                </div>
                            );
                        })}
                    </fieldset>
                    <div className={styles.actions}>
                        <Button icon="play" onClick={onTrain} disabled={status !== "idle" && status !== "error"}>
                            {busy ? t.running : t.train}
                        </Button>
                        <Button variant="secondary" icon="reset" onClick={training.reset} disabled={status === "idle"}>
                            {t.reset}
                        </Button>
                    </div>
                </div>

                <Card variant="sunken" padding="sm" className={styles.chartCard}>
                    <h4 className={styles.chartTitle}>{t.chart.title[problem]}</h4>
                    <LossChart
                        history={run?.history ?? null}
                        point={point}
                        epochs={values.epochs}
                        label={t.chart.title[problem]}
                    />
                    <div className={styles.readings}>
                        <Stat label={t.chart.epoch} value={current ? `${Math.floor(current.epoch)} / ${values.epochs}` : "—"} />
                        <Stat tone="indigo" label={t.chart.cost} value={current === undefined ? "—" : blownUp ? `> ${number(current.cost)}` : fixed(current.cost, 4)} />
                    </div>
                </Card>
            </div>
            {status === "error" && (
                <Status kind="error" title={dict.wizard.trainError}>{dict.wizard.backendHint}</Status>
            )}
        </>
    );
};
