import React, { useState } from "react";
import * as d3 from "d3";
import { Card, CardHeader } from "../ui/Card";
import { Formula, Slider, Stat } from "../ui/Bits";
import Tabs from "../ui/Tabs";
import { useI18n } from "../../i18n";
import ConfusionMatrix from "./ConfusionMatrix";
import { Bars, Lab, Legend, useWidth } from "./PlaygroundParts";
import { confusionAt, f1Score, precision, recall } from "./metrics";
import styles from "./Playground.module.css";

type Metric = "accuracy" | "precision" | "recall" | "f1";
const METRICS: Metric[] = ["accuracy", "precision", "recall", "f1"];

/* ── Accuracy: a model that always answers "healthy" ── */

const PATIENTS = 1000;
const PER_TILE = 10;

const AccuracyLab: React.FC = () => {
    const { t: dict, formatNumber } = useI18n();
    const t = dict.evaluation.playground.classification;
    const [ill, setIll] = useState(10);
    const healthy = PATIENTS - ill;
    const accuracy = formatNumber(healthy / PATIENTS, { style: "percent" });

    return (
        <Lab
            copy={t.accuracy}
            figure={
                <>
                    {/* The readings beside it give the same figures in text. */}
                    <div className={styles.waffle} aria-hidden>
                        {Array.from({ length: PATIENTS / PER_TILE }, (_, i) => (
                            <span key={i} data-tone={i < ill / PER_TILE ? "red" : "green"} />
                        ))}
                    </div>
                    <Legend
                        items={[
                            { label: t.accuracy.healthyTile, tone: "green" },
                            { label: t.accuracy.illTile, tone: "red" },
                        ]}
                    />
                    <p className={styles.note}>{t.accuracy.tileNote(PER_TILE)}</p>
                </>
            }
        >
            <div className={styles.stats}>
                <Stat size="md" tone="indigo" label={t.accuracy.tab} value={accuracy} />
                <Stat size="md" tone="red" label={t.accuracy.missed} value={ill} />
            </div>
            <Formula size="sm">{`(0 + ${healthy}) / ${PATIENTS} = ${accuracy}`}</Formula>
            <Slider label={t.accuracy.ill} valueLabel={ill} value={ill} min={10} max={500} step={10} onChange={setIll} />
        </Lab>
    );
};

/* ── Precision and recall: moving the threshold ── */

/* No probability falls on a slider step, so it is always clear which side a patient is on. */
const CASES = [
    ...[0.93, 0.87, 0.82, 0.74, 0.66, 0.57, 0.43, 0.28].map((p) => ({ p, positive: true })),
    ...[0.04, 0.08, 0.12, 0.17, 0.22, 0.26, 0.33, 0.38, 0.47, 0.53, 0.62, 0.78].map((p) => ({ p, positive: false })),
];
const STEP = 0.05;
const PLOT = { height: 190, pad: 14, ill: 52, healthy: 108, axis: 138 };

const ThresholdPlot: React.FC<{ threshold: number; onChange: (value: number) => void }> = ({ threshold, onChange }) => {
    const { t: dict, formatNumber } = useI18n();
    const t = dict.evaluation.playground.classification.threshold;
    const [ref, width] = useWidth();
    const x = d3.scaleLinear().domain([0, 1]).range([PLOT.pad, Math.max(PLOT.pad, width - PLOT.pad)]).clamp(true);

    const move = (e: React.PointerEvent<SVGSVGElement>) => {
        const value = x.invert(e.clientX - e.currentTarget.getBoundingClientRect().left);
        onChange(Math.round(Math.round(value / STEP) * STEP * 100) / 100);
    };

    return (
        <div ref={ref}>
            {/* The slider below is the keyboard and screen reader control. */}
            {width > 0 && (
                <svg
                    width={width}
                    height={PLOT.height}
                    className={`${styles.plot} ${styles.thresholdPlot}`}
                    aria-hidden
                    onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        move(e);
                    }}
                    onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
                >
                    <rect
                        className={styles.positiveZone}
                        x={x(threshold)}
                        y={0}
                        width={x(1) + PLOT.pad - x(threshold)}
                        height={PLOT.axis}
                    />
                    <text className={styles.rowLabel} x={2} y={PLOT.ill - 20}>{t.illRow}</text>
                    <text className={styles.rowLabel} x={2} y={PLOT.healthy - 20}>{t.healthyRow}</text>

                    <line className={styles.gridLine} x1={x(0)} x2={x(1)} y1={PLOT.axis} y2={PLOT.axis} />
                    {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
                        <text key={tick} className={styles.tick} x={x(tick)} y={PLOT.axis + 16} textAnchor="middle">
                            {formatNumber(tick)}
                        </text>
                    ))}
                    <text className={styles.axisLabel} x={width / 2} y={PLOT.height - 6} textAnchor="middle">{t.axis}</text>

                    {/* Only the patients the model flags get a hit or miss colour; the rest stay grey. */}
                    {CASES.map(({ p, positive }) => (
                        <circle
                            key={p}
                            className={styles.patient}
                            data-tone={p < threshold ? "neutral" : positive ? "green" : "red"}
                            cx={x(p)}
                            cy={positive ? PLOT.ill : PLOT.healthy}
                            r={7}
                        />
                    ))}

                    <line className={styles.threshold} x1={x(threshold)} x2={x(threshold)} y1={0} y2={PLOT.axis} />
                </svg>
            )}
        </div>
    );
};

const ThresholdLab: React.FC<{ metric: "precision" | "recall" }> = ({ metric }) => {
    const { t: dict, formatNumber } = useI18n();
    const t = dict.evaluation.playground.classification;
    const [threshold, setThreshold] = useState(0.5);

    const counts = confusionAt(CASES, threshold);
    const percent = (value: number | null) =>
        value === null ? t.threshold.undefined : formatNumber(value, { style: "percent" });
    const values = { precision: percent(precision(counts)), recall: percent(recall(counts)) };
    const missed = metric === "precision" ? counts.fp : counts.fn;

    return (
        <Lab
            copy={t[metric]}
            figure={
                <>
                    <ThresholdPlot threshold={threshold} onChange={setThreshold} />
                    <Slider
                        label={t.threshold.label}
                        valueLabel={formatNumber(threshold, { minimumFractionDigits: 2 })}
                        value={threshold}
                        min={0}
                        max={1}
                        step={STEP}
                        onChange={setThreshold}
                    />
                    <Legend
                        items={[
                            { label: t.threshold.hit, tone: "green" },
                            { label: t.threshold.falseAlarm, tone: "red" },
                            { label: t.threshold.notFlagged, tone: "neutral" },
                        ]}
                    />
                </>
            }
        >
            <div className={styles.stats}>
                {(["precision", "recall"] as const).map((id) => (
                    <Stat key={id} size="md" tone={id === metric ? "indigo" : "neutral"} label={t[id].tab} value={values[id]} />
                ))}
            </div>
            <Formula size="sm">{`${counts.tp} / (${counts.tp} + ${missed}) = ${values[metric]}`}</Formula>
            <ConfusionMatrix counts={counts} highlight={metric === "precision" ? ["tp", "fp"] : ["tp", "fn"]} />
        </Lab>
    );
};

/* ── F1: harmonic against plain mean ── */

const F1Lab: React.FC = () => {
    const { t: dict, formatNumber } = useI18n();
    const t = dict.evaluation.playground.classification;
    const [p, setP] = useState(1);
    const [r, setR] = useState(0.1);

    const f1 = f1Score(p, r);
    const average = (p + r) / 2;
    const percent = (value: number) => formatNumber(value, { style: "percent" });
    const num = (value: number) => formatNumber(value, { maximumFractionDigits: 2 });

    return (
        <Lab
            copy={t.f1}
            figure={
                <Bars
                    items={[
                        { label: t.precision.tab, value: percent(p), share: p, tone: "neutral" },
                        { label: t.recall.tab, value: percent(r), share: r, tone: "neutral" },
                        { label: t.f1.average, value: percent(average), share: average, tone: "orange" },
                        { label: t.f1.tab, value: percent(f1), share: f1, tone: "indigo" },
                    ]}
                />
            }
        >
            <Slider label={t.precision.tab} valueLabel={percent(p)} value={p} min={0.05} max={1} step={0.05} onChange={setP} />
            <Slider label={t.recall.tab} valueLabel={percent(r)} value={r} min={0.05} max={1} step={0.05} onChange={setR} />
            <Formula size="sm">{`2 · (${num(p)} · ${num(r)})\n/ (${num(p)} + ${num(r)}) = ${num(f1)}`}</Formula>
        </Lab>
    );
};

const ClassificationPlayground: React.FC = () => {
    const { t: dict } = useI18n();
    const t = dict.evaluation.playground.classification;
    const [metric, setMetric] = useState<Metric>("accuracy");

    return (
        <Card as="section" padding="lg">
            <CardHeader
                icon="sliders"
                title={t.title}
                subtitle={t.subtitle}
            />
            <div className={styles.tabs}>
                <Tabs<Metric>
                    label={t.title}
                    size="sm"
                    value={metric}
                    onChange={setMetric}
                    items={METRICS.map((id) => ({ id, label: t[id].tab }))}
                />
            </div>
            {metric === "accuracy" ? <AccuracyLab /> : metric === "f1" ? <F1Lab /> : <ThresholdLab metric={metric} />}
        </Card>
    );
};

export default ClassificationPlayground;
