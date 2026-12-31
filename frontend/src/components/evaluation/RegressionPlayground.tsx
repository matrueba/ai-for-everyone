import React, { useRef, useState } from "react";
import * as d3 from "d3";
import { Card, CardHeader } from "../ui/Card";
import { Formula, Slider, Stat } from "../ui/Bits";
import Button from "../ui/Button";
import Tabs from "../ui/Tabs";
import { useI18n } from "../../i18n";
import { Bars, Lab, useWidth } from "./PlaygroundParts";
import { bestLine, mean, meanAbsolute, rSquared, rootMeanSquare, sumOfSquares } from "./metrics";
import styles from "./Playground.module.css";

type Metric = "mae" | "rmse" | "r2";
const METRICS: Metric[] = ["mae", "rmse", "r2"];

interface Line {
    w: number;
    b: number;
}

const AREAS = [50, 70, 90, 110, 130];
const PRICE_RANGE = { min: 100, max: 320 };
const START_LINE: Line = { w: 1.5, b: 75 };
const predict = (line: Line, area: number) => line.w * area + line.b;

/** Prices that leave exactly these errors around the starting line. */
const pricesWith = (errors: number[]) => AREAS.map((area, i) => predict(START_LINE, area) + (errors[i] ?? 0));
const START_PRICES = pricesWith([20, -10, 15, -25, 10]);
/* Same MAE (10) in both, very different RMSE. */
const SPREAD_PRICES = pricesWith([10, -10, 10, -10, 10]);
const OUTLIER_PRICES = pricesWith([0, 0, 50, 0, 0]);

const HEIGHT = 320;
const MARGIN = { top: 12, right: 12, bottom: 44, left: 52 };

interface PlotProps {
    metric: Metric;
    line: Line;
    prices: number[];
    onPrice: (index: number, price: number) => void;
}

const HousePlot: React.FC<PlotProps> = ({ metric, line, prices, onPrice }) => {
    const { t: dict, formatNumber } = useI18n();
    const t = dict.evaluation.playground.regression;
    const [ref, width] = useWidth();
    const svgRef = useRef<SVGSVGElement>(null);
    const clipId = React.useId();

    const x = d3.scaleLinear().domain([40, 140]).range([MARGIN.left, Math.max(MARGIN.left, width - MARGIN.right)]);
    const y = d3.scaleLinear().domain([PRICE_RANGE.min, PRICE_RANGE.max]).range([HEIGHT - MARGIN.bottom, MARGIN.top]);
    const [left, right] = x.range() as [number, number];
    const bottom = HEIGHT - MARGIN.bottom;
    const average = mean(prices);

    const setPrice = (index: number, price: number) =>
        onPrice(index, Math.min(PRICE_RANGE.max, Math.max(PRICE_RANGE.min, Math.round(price))));

    const onDrag = (e: React.PointerEvent, index: number) => {
        const box = svgRef.current?.getBoundingClientRect();
        if (box && e.currentTarget.hasPointerCapture(e.pointerId)) setPrice(index, y.invert(e.clientY - box.top));
    };

    const onKeyDown = (e: React.KeyboardEvent, index: number) => {
        const delta = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }[e.key];
        if (!delta) return;
        e.preventDefault();
        setPrice(index, (prices[index] ?? 0) + delta);
    };

    return (
        <div ref={ref}>
            {width > 0 && (
                <svg ref={svgRef} width={width} height={HEIGHT} className={styles.plot} role="group" aria-label={t.plotLabel}>
                    <clipPath id={clipId}>
                        <rect x={left} y={MARGIN.top} width={right - left} height={bottom - MARGIN.top} />
                    </clipPath>

                    {y.ticks(5).map((tick) => (
                        <g key={tick}>
                            <line className={styles.gridLine} x1={left} x2={right} y1={y(tick)} y2={y(tick)} />
                            <text className={styles.tick} x={left - 8} y={y(tick)} dy="0.32em" textAnchor="end">{tick}</text>
                        </g>
                    ))}
                    {AREAS.map((area) => (
                        <text key={area} className={styles.tick} x={x(area)} y={bottom + 16} textAnchor="middle">{area}</text>
                    ))}
                    <text className={styles.axisLabel} x={(left + right) / 2} y={HEIGHT - 6} textAnchor="middle">{t.xLabel}</text>
                    <text
                        className={styles.axisLabel}
                        transform={`translate(12 ${(MARGIN.top + bottom) / 2}) rotate(-90)`}
                        textAnchor="middle"
                    >
                        {t.yLabel}
                    </text>

                    <g clipPath={`url(#${CSS.escape(clipId)})`}>
                        {metric === "r2" && (
                            <line className={styles.meanLine} x1={left} x2={right} y1={y(average)} y2={y(average)} />
                        )}
                        <line className={styles.modelLine} x1={left} x2={right} y1={y(predict(line, 40))} y2={y(predict(line, 140))} />

                        {AREAS.map((area, i) => {
                            const price = prices[i] ?? 0;
                            const guess = predict(line, area);
                            const side = Math.abs(y(price) - y(guess));
                            const cx = x(area);
                            /* Squares open towards the middle of the plot, labels go on the other side. */
                            const inward = i < AREAS.length / 2 ? 1 : -1;
                            const shift = metric === "r2" ? -4 : 0;
                            return (
                                <g key={area}>
                                    {metric === "rmse" && (
                                        <rect
                                            className={styles.square}
                                            x={inward > 0 ? cx : cx - side}
                                            y={Math.min(y(price), y(guess))}
                                            width={side}
                                            height={side}
                                        />
                                    )}
                                    {metric === "r2" && (
                                        <line className={styles.meanError} x1={cx + 4} x2={cx + 4} y1={y(price)} y2={y(average)} />
                                    )}
                                    <line className={styles.error} x1={cx + shift} x2={cx + shift} y1={y(price)} y2={y(guess)} />
                                    {metric !== "r2" && price !== guess && (
                                        <text
                                            className={styles.errorLabel}
                                            x={cx - inward * 12}
                                            y={(y(price) + y(guess)) / 2}
                                            dy="0.32em"
                                            textAnchor={inward > 0 ? "end" : "start"}
                                        >
                                            {formatNumber(Math.abs(price - guess), { maximumFractionDigits: 1 })}
                                        </text>
                                    )}
                                </g>
                            );
                        })}
                    </g>

                    {AREAS.map((area, i) => (
                        <circle
                            key={area}
                            className={styles.point}
                            cx={x(area)}
                            cy={y(prices[i] ?? 0)}
                            r={8}
                            tabIndex={0}
                            role="slider"
                            aria-orientation="vertical"
                            aria-label={t.pointLabel(area)}
                            aria-valuemin={PRICE_RANGE.min}
                            aria-valuemax={PRICE_RANGE.max}
                            aria-valuenow={prices[i]}
                            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                            onPointerMove={(e) => onDrag(e, i)}
                            onKeyDown={(e) => onKeyDown(e, i)}
                        />
                    ))}
                </svg>
            )}
        </div>
    );
};

const RegressionPlayground: React.FC = () => {
    const { t: dict, formatNumber } = useI18n();
    const t = dict.evaluation.playground.regression;
    const [metric, setMetric] = useState<Metric>("mae");
    const [prices, setPrices] = useState(START_PRICES);
    const [line, setLine] = useState(START_LINE);

    const load = (next: number[]) => {
        setPrices(next);
        setLine(START_LINE);
    };

    const num = (value: number, digits = 1) => formatNumber(value, { maximumFractionDigits: digits });
    const average = mean(prices);
    const errors = prices.map((price, i) => price - predict(line, AREAS[i] ?? 0));
    const sizes = errors.map((e) => num(Math.abs(e)));
    const mae = meanAbsolute(errors);
    const rmse = rootMeanSquare(errors);
    const modelError = sumOfSquares(errors);
    const meanError = sumOfSquares(prices.map((price) => price - average));
    const exact = rSquared(modelError, meanError);
    /* Rounded once, so the value and the sentence about it always agree ("+ 0" turns -0 into 0). */
    const r2 = exact === null ? null : Math.round(exact * 100) / 100 + 0;
    const r2Text = r2 === null ? t.r2.undefined : formatNumber(r2, { maximumFractionDigits: 2 });
    const largest = Math.max(modelError, meanError, 1);

    const reset = (
        <Button variant="ghost" size="sm" icon="reset" onClick={() => load(START_PRICES)}>
            {dict.evaluation.playground.reset}
        </Button>
    );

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

            <Lab
                copy={t[metric]}
                figure={
                    <HousePlot
                        metric={metric}
                        line={line}
                        prices={prices}
                        onPrice={(index, price) => setPrices((prev) => prev.map((p, i) => (i === index ? price : p)))}
                    />
                }
            >
                {metric === "mae" && (
                    <>
                        <Stat size="lg" tone="indigo" label="MAE" value={t.price(num(mae))} />
                        <Formula size="sm">{`(${sizes.join(" + ")}) / ${prices.length} = ${num(mae)}`}</Formula>
                        <div className={styles.actions}>{reset}</div>
                    </>
                )}

                {metric === "rmse" && (
                    <>
                        <div className={styles.stats}>
                            <Stat size="md" tone="indigo" label="RMSE" value={t.price(num(rmse))} />
                            <Stat size="md" label="MAE" value={t.price(num(mae))} />
                        </div>
                        <Formula size="sm">{`√((${sizes.map((s) => `${s}²`).join(" + ")}) / ${prices.length}) = ${num(rmse)}`}</Formula>
                        <div className={styles.actions}>
                            <Button variant="secondary" size="sm" onClick={() => load(SPREAD_PRICES)}>{t.rmse.spread}</Button>
                            <Button variant="secondary" size="sm" onClick={() => load(OUTLIER_PRICES)}>{t.rmse.outlier}</Button>
                            {reset}
                        </div>
                    </>
                )}

                {metric === "r2" && (
                    <>
                        <Stat size="lg" tone={r2 !== null && r2 < 0 ? "red" : "indigo"} label="R²" value={r2Text} />
                        <p className={styles.note} aria-live="polite">
                            {r2 === null
                                ? t.r2.undefinedNote
                                : r2 > 0
                                  ? t.r2.positive(formatNumber(r2, { style: "percent" }))
                                  : r2 < 0
                                    ? t.r2.negative
                                    : t.r2.zero}
                        </p>
                        <Bars
                            items={[
                                { label: t.r2.modelError, value: num(modelError, 0), share: modelError / largest, tone: "red" },
                                { label: t.r2.meanError, value: num(meanError, 0), share: meanError / largest, tone: "green" },
                            ]}
                        />
                        <Formula size="sm">{`1 - ${num(modelError, 0)} / ${num(meanError, 0)} = ${r2Text}`}</Formula>
                        <Slider
                            label={t.r2.weight}
                            valueLabel={num(line.w, 2)}
                            value={line.w}
                            min={-4}
                            max={4}
                            step={0.1}
                            onChange={(w) => setLine((prev) => ({ ...prev, w }))}
                        />
                        <Slider
                            label={t.r2.bias}
                            valueLabel={num(line.b)}
                            value={line.b}
                            min={-100}
                            max={520}
                            step={5}
                            onChange={(b) => setLine((prev) => ({ ...prev, b }))}
                        />
                        <div className={styles.actions}>
                            <Button variant="secondary" size="sm" onClick={() => setLine({ w: 0, b: average })}>{t.r2.useMean}</Button>
                            <Button variant="secondary" size="sm" onClick={() => setLine(bestLine(AREAS, prices))}>{t.r2.useBest}</Button>
                            {reset}
                        </div>
                    </>
                )}
            </Lab>
        </Card>
    );
};

export default RegressionPlayground;
