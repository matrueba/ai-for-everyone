/** Metric formulas behind the Evaluation playgrounds. A result is `null` when the metric is undefined (division by zero). */

const sum = (values: number[]) => values.reduce((total, v) => total + v, 0);
export const mean = (values: number[]) => sum(values) / values.length;

export const meanAbsolute = (errors: number[]) => mean(errors.map(Math.abs));
export const rootMeanSquare = (errors: number[]) => Math.sqrt(mean(errors.map((e) => e * e)));
export const sumOfSquares = (errors: number[]) => sum(errors.map((e) => e * e));

export const rSquared = (modelError: number, meanError: number) => (meanError > 0 ? 1 - modelError / meanError : null);

/** Least-squares line, rounded so the numbers shown on screen add up exactly. */
export function bestLine(x: number[], y: number[]) {
    const mx = mean(x);
    const my = mean(y);
    const w = sum(x.map((v, i) => (v - mx) * ((y[i] ?? 0) - my))) / sum(x.map((v) => (v - mx) ** 2));
    const weight = Math.round(w * 100) / 100;
    return { w: weight, b: Math.round((my - weight * mx) * 10) / 10 };
}

export interface Confusion {
    tp: number;
    tn: number;
    fp: number;
    fn: number;
}

export function confusionAt(cases: { p: number; positive: boolean }[], threshold: number): Confusion {
    const counts: Confusion = { tp: 0, tn: 0, fp: 0, fn: 0 };
    for (const { p, positive } of cases) {
        const predicted = p >= threshold;
        counts[predicted ? (positive ? "tp" : "fp") : positive ? "fn" : "tn"] += 1;
    }
    return counts;
}

const ratio = (part: number, total: number) => (total > 0 ? part / total : null);
export const precision = ({ tp, fp }: Confusion) => ratio(tp, tp + fp);
export const recall = ({ tp, fn }: Confusion) => ratio(tp, tp + fn);
export const f1Score = (p: number, r: number) => (2 * p * r) / (p + r);
