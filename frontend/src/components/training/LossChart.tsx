import React, { useId } from "react";
import * as d3 from "d3";
import type { TrainingResponse } from "../../api";
import { useI18n } from "../../i18n";
import { useWidth } from "../evaluation/PlaygroundParts";
import styles from "./Training.module.css";

const HEIGHT = 320;
const MARGIN = { top: 16, right: 16, bottom: 46, left: 58 };

interface LossChartProps {
    /** Whole run; null before training. */
    history: TrainingResponse["history"] | null;
    /** Last point drawn, which grows while training plays. */
    point: number;
    /** Epochs chosen: the length of the axis. */
    epochs: number;
    label: string;
}

/** Cost against epoch, drawn as training advances. */
const LossChart: React.FC<LossChartProps> = ({ history, point, epochs, label }) => {
    const { t: dict, formatNumber } = useI18n();
    const t = dict.modelTraining.training.chart;
    const [ref, width] = useWidth();
    const clip = useId();

    const costs = history?.map(({ cost }) => cost) ?? [1];
    const first = costs[0] ?? 1;
    // A run that blows up leaves the chart through the top instead of flattening the axis
    const top = Math.min(d3.max(costs) ?? first, first * 3) * 1.08;
    const x = d3
        .scaleLinear()
        .domain([0, epochs])
        .range([MARGIN.left, Math.max(MARGIN.left, width - MARGIN.right)]);
    const y = d3.scaleLinear().domain([0, top]).range([HEIGHT - MARGIN.bottom, MARGIN.top]);
    const shown = history?.slice(0, point + 1) ?? [];
    const current = shown[shown.length - 1];
    const line = d3.line<{ epoch: number; cost: number }>((d) => x(d.epoch), (d) => y(d.cost));

    return (
        <div ref={ref} className={styles.chart}>
            {width > 0 && (
                <svg width={width} height={HEIGHT} role="img" aria-label={label}>
                    <clipPath id={clip}>
                        <rect x={MARGIN.left - 6} y={0} width={width - MARGIN.left} height={HEIGHT - MARGIN.bottom + 6} />
                    </clipPath>
                    {y.ticks(5).map((tick) => (
                        <g key={tick}>
                            <line className={styles.gridLine} x1={x.range()[0]} x2={x.range()[1]} y1={y(tick)} y2={y(tick)} />
                            <text className={styles.tick} x={MARGIN.left - 8} y={y(tick) + 4} textAnchor="end">
                                {formatNumber(tick)}
                            </text>
                        </g>
                    ))}
                    {x.ticks(Math.min(6, width / 70)).filter(Number.isInteger).map((tick) => (
                        <text key={tick} className={styles.tick} x={x(tick)} y={HEIGHT - MARGIN.bottom + 18} textAnchor="middle">
                            {formatNumber(tick)}
                        </text>
                    ))}
                    <text className={styles.axisLabel} x={(MARGIN.left + width - MARGIN.right) / 2} y={HEIGHT - 8} textAnchor="middle">
                        {t.epoch}
                    </text>
                    <text
                        className={styles.axisLabel}
                        transform={`translate(14 ${(HEIGHT - MARGIN.bottom + MARGIN.top) / 2}) rotate(-90)`}
                        textAnchor="middle"
                    >
                        {t.cost}
                    </text>

                    {current === undefined ? (
                        <text className={styles.empty} x={(MARGIN.left + width - MARGIN.right) / 2} y={HEIGHT / 2 - 16} textAnchor="middle">
                            {t.empty}
                        </text>
                    ) : (
                        <g clipPath={`url(#${clip})`}>
                            <path className={styles.lossLine} d={line(shown) ?? ""} />
                            <circle className={styles.lossPoint} cx={x(current.epoch)} cy={y(current.cost)} r={5} />
                        </g>
                    )}
                </svg>
            )}
        </div>
    );
};

export default LossChart;
