import React from "react";
import * as d3 from "d3";
import type { PartResult } from "../../api";
import { useI18n } from "../../i18n";
import type { Tone } from "../ui/Bits";
import { useWidth } from "../evaluation/PlaygroundParts";
import styles from "./Training.module.css";

const HEIGHT = 300;
const MARGIN = { top: 12, right: 16, bottom: 46, left: 58 };

/** Actual against predicted value of every record; a perfect model puts them all on the diagonal. */
const PredictionPlot: React.FC<{ result: PartResult; tone: Tone }> = ({ result, tone }) => {
    const { t: dict, formatNumber } = useI18n();
    const t = dict.modelTraining.plot;
    const [ref, width] = useWidth();

    const [min = 0, max = 1] = d3.extent([...result.actual, ...result.predicted]);
    const domain = [Math.floor(min / 50) * 50, Math.ceil(max / 50) * 50];
    const x = d3.scaleLinear().domain(domain).range([MARGIN.left, Math.max(MARGIN.left, width - MARGIN.right)]);
    const y = d3.scaleLinear().domain(domain).range([HEIGHT - MARGIN.bottom, MARGIN.top]);
    const [low = 0, high = 1] = domain;

    return (
        <figure className={styles.figure}>
            <div ref={ref} className={styles.chart} data-tone={tone}>
                {width > 0 && (
                    <svg width={width} height={HEIGHT} role="img" aria-label={t.title}>
                        {y.ticks(5).map((tick) => (
                            <g key={tick}>
                                <line className={styles.gridLine} x1={x(low)} x2={x(high)} y1={y(tick)} y2={y(tick)} />
                                <text className={styles.tick} x={MARGIN.left - 8} y={y(tick) + 4} textAnchor="end">
                                    {formatNumber(tick)}
                                </text>
                            </g>
                        ))}
                        {x.ticks(Math.min(6, width / 70)).map((tick) => (
                            <text key={tick} className={styles.tick} x={x(tick)} y={HEIGHT - MARGIN.bottom + 18} textAnchor="middle">
                                {formatNumber(tick)}
                            </text>
                        ))}
                        <line className={styles.diagonal} x1={x(low)} y1={y(low)} x2={x(high)} y2={y(high)} />
                        {result.actual.map((actual, i) => (
                            <circle key={i} className={styles.record} cx={x(actual)} cy={y(result.predicted[i] ?? 0)} r={3.5} />
                        ))}
                        <text className={styles.axisLabel} x={(x(low) + x(high)) / 2} y={HEIGHT - 8} textAnchor="middle">
                            {t.actual}
                        </text>
                        <text
                            className={styles.axisLabel}
                            transform={`translate(14 ${(y(low) + y(high)) / 2}) rotate(-90)`}
                            textAnchor="middle"
                        >
                            {t.predicted}
                        </text>
                    </svg>
                )}
            </div>
            <figcaption className={styles.note}>{t.note(formatNumber(result.actual.length))}</figcaption>
        </figure>
    );
};

export default PredictionPlot;
