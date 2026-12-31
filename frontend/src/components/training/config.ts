/** Options and goals of the "Train the models" page. */
import type { ClassificationMetrics, DatasetPart, PartResult, RegressionMetrics, TrainingProblem } from "../../api";
import type { GoalMetric } from "../../i18n/content-types";
import type { Tone } from "../ui/Bits";

export const STEPS = ["intro", "split", "training", "metrics", "validation", "test"] as const;
export type StepId = (typeof STEPS)[number];

/**
 * Input variables in dataset order (X₁, X₂, X₃), with the decimals each one is shown with.
 * `min` and `max` are those of the dataset: outside them a prediction would mean little.
 */
export const FEATURES = {
    regression: [
        { id: "battery", decimals: 1, min: 25, max: 110, step: 1, start: 60 },
        { id: "weight", decimals: 0, min: 900, max: 2500, step: 10, start: 1600 },
        { id: "drag", decimals: 3, min: 0.19, max: 0.42, step: 0.005, start: 0.29 },
    ],
    classification: [
        { id: "toxicity", decimals: 0, min: 1, max: 5, step: 1, start: 3 },
        { id: "exposure", decimals: 1, min: 0.5, max: 14, step: 0.5, start: 6 },
        { id: "age", decimals: 0, min: 18, max: 85, step: 1, start: 50 },
    ],
} as const;

interface Goal {
    metric: GoalMetric;
    limit: number;
    /** `max` for errors, `min` for scores. */
    type: "max" | "min";
}

/** What a model has to reach. The regression ones match each other: with these data, an R² of 0.70 is an RMSE of about 75 km. A long training without L2 misses them on validation. */
export const GOALS: Record<TrainingProblem, Goal[]> = {
    regression: [
        { metric: "mae", limit: 60, type: "max" },
        { metric: "rmse", limit: 75, type: "max" },
        { metric: "r2", limit: 0.7, type: "min" },
    ],
    classification: [{ metric: "f1", limit: 0.8, type: "min" }],
};

/** Same colours as the split explained in the Evaluation page. */
export const PARTS: { id: DatasetPart; tone: Tone }[] = [
    { id: "train", tone: "indigo" },
    { id: "validation", tone: "orange" },
    { id: "test", tone: "green" },
];

export const SPLIT_STEP = 5;
export const MIN_TRAIN = 10;
/** Smallest share of validation and test, in percent. */
export const MIN_CHECK = 5;

export const LEARNING_RATES = [0.0001, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1];
export const BATCH_SIZES = [8, 16, 32, 64, 128];
export const L2_VALUES = [0, 0.001, 0.01, 0.03, 0.1, 0.3, 1];
export const EPOCHS = { min: 5, max: 100, step: 5 };

export interface Split {
    train: number;
    validation: number;
}

export interface Hyperparameters {
    learningRate: number;
    epochs: number;
    batchSize: number;
    l2: number;
}

/** Deliberately improvable, so the first run leaves something to decide. */
export const INITIAL_SPLIT: Split = { train: 50, validation: 25 };
export const INITIAL_HYPERPARAMETERS: Hyperparameters = { learningRate: 0.0001, epochs: 10, batchSize: 32, l2: 0 };

/** Shares in percent; same rounding as `split_dataset` in the backend. */
export const partSizes = ({ train, validation }: Split, records: number): Record<DatasetPart, number> => {
    const trainCount = Math.round((records * train) / 100);
    const validationCount = Math.round((records * validation) / 100);
    return { train: trainCount, validation: validationCount, test: records - trainCount - validationCount };
};

export const isRegression = (metrics: RegressionMetrics | ClassificationMetrics): metrics is RegressionMetrics =>
    "r2" in metrics;

/** Goals the model misses on one set. An undefined F1 means nobody was detected, so it misses. */
export const missedGoals = (problem: TrainingProblem, { metrics }: PartResult): GoalMetric[] =>
    GOALS[problem]
        .filter(({ metric, limit, type }) => {
            const value = (metrics as unknown as Partial<Record<GoalMetric, number | null>>)[metric] ?? null;
            return value === null || (type === "max" ? value > limit : value < limit);
        })
        .map(({ metric }) => metric);

/** Clearly worse on validation than on training: 20% more error, or 10 points less F1. */
export const overfits = (train: PartResult, validation: PartResult) => {
    const [a, b] = [train.metrics, validation.metrics];
    return isRegression(a) && isRegression(b)
        ? b.rmse > a.rmse * 1.2
        : !isRegression(a) && !isRegression(b) && (a.f1 ?? 0) - (b.f1 ?? 0) > 0.1;
};
