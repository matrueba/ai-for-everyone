import type { ClassificationMetrics, PartResult, RegressionMetrics, TrainingProblem } from "../../api";
import { useI18n } from "../../i18n";
import type { GoalMetric } from "../../i18n/content-types";
import { FEATURES, GOALS, isRegression } from "./config";

/** Texts and number formats shared by the steps of one problem. */
export function useFormat(problem: TrainingProblem) {
    const { t: dict, formatNumber, locale } = useI18n();
    const t = dict.modelTraining;

    const fixed = (value: number, decimals: number) =>
        formatNumber(value, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    const share = (value: number | null) =>
        value === null
            ? t.metrics.undefined
            : formatNumber(value, { style: "percent", maximumFractionDigits: 1 });

    const km = (value: number, decimals: number) => `${fixed(value, decimals)} km`;

    /** The limit of a goal, e.g. "40 km" or "0.90". */
    const goal = (metric: GoalMetric) => {
        const limit = GOALS[problem].find((item) => item.metric === metric)?.limit ?? 0;
        if (metric === "f1") return share(limit);
        return metric === "r2" ? fixed(limit, 2) : km(limit, 0);
    };

    const row = (id: GoalMetric | "accuracy" | "precision" | "recall", value: string) => {
        const type = GOALS[problem].find(({ metric }) => metric === id)?.type;
        return {
            id,
            label: t.metrics[id],
            value,
            /** Null for the metrics shown without a goal. */
            goal: type ? `${type === "max" ? "≤" : "≥"} ${goal(id as GoalMetric)}` : null,
        };
    };

    const metricRows = (metrics: RegressionMetrics | ClassificationMetrics) =>
        isRegression(metrics)
            ? [row("mae", km(metrics.mae, 1)), row("rmse", km(metrics.rmse, 1)), row("r2", fixed(metrics.r2, 2))]
            : [
                row("accuracy", share(metrics.accuracy)),
                row("precision", share(metrics.precision)),
                row("recall", share(metrics.recall)),
                row("f1", share(metrics.f1)),
            ];

    const { target } = t.problems[problem];
    const withUnit = ({ short, unit }: { short: string; unit: string }) => (unit ? `${short} (${unit})` : short);

    return {
        t,
        formatNumber,
        fixed,
        share,
        goal,
        /** "MAE, RMSE and R²" in the active language. */
        metricList: (metrics: GoalMetric[]) =>
            new Intl.ListFormat(locale, { type: "conjunction" }).format(metrics.map((id) => t.metrics[id])),
        metricRows,
        featureHeads: FEATURES[problem].map(({ id }) => withUnit(t.variables[id])),
        targetHead: withUnit(target),
        /** One cell per input variable of a record. */
        featureCells: (row: number[]) => FEATURES[problem].map(({ decimals }, i) => fixed(row[i] ?? 0, decimals)),
        targetCell: (value: number) =>
            problem === "regression" ? fixed(value, 0) : value >= 0.5 ? t.test.yes : t.test.no,
    };
}

/** A few records to show: for classification, some positive and some negative ones. */
export function sampleRows({ actual }: PartResult, problem: TrainingProblem, count = 3): number[] {
    const rows = actual.map((_, i) => i);
    if (problem === "regression") return rows.slice(0, count);
    const positives = Math.ceil(count / 2);
    return [
        ...rows.filter((i) => actual[i] === 1).slice(0, positives),
        ...rows.filter((i) => actual[i] === 0).slice(0, count - positives),
    ];
}
