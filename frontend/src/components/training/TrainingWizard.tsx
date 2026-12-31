import React, { useCallback, useEffect, useRef, useState } from "react";
import { fetchTrainingDataset } from "../../api";
import type { TrainingDataset, TrainingProblem } from "../../api";
import Button from "../ui/Button";
import { Card } from "../ui/Card";
import { Status } from "../ui/Bits";
import { useT } from "../../i18n";
import { INITIAL_HYPERPARAMETERS, INITIAL_SPLIT, STEPS, partSizes } from "./config";
import type { Hyperparameters, Split, StepId } from "./config";
import { IntroStep, SplitStep, TrainStep } from "./SetupSteps";
import { MetricsStep, TestStep, ValidationStep, passesTest } from "./ResultSteps";
import { useTraining } from "./useTraining";
import styles from "./Training.module.css";

const TRAINING = STEPS.indexOf("training");

/** Guides the training of one model from the problem to the final test. */
const TrainingWizard: React.FC<{ problem: TrainingProblem }> = ({ problem }) => {
    const t = useT("modelTraining");
    const common = useT("common");
    const [dataset, setDataset] = useState<TrainingDataset | null>(null);
    const [failed, setFailed] = useState(false);
    const [step, setStep] = useState(0);
    /** Furthest step reached; the ones after it stay locked. */
    const [reached, setReached] = useState(0);
    const [split, setSplit] = useState<Split>(INITIAL_SPLIT);
    const [values, setValues] = useState<Hyperparameters>(INITIAL_HYPERPARAMETERS);
    const training = useTraining(problem);
    const card = useRef<HTMLDivElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);

    const load = useCallback(() => {
        setFailed(false);
        fetchTrainingDataset(problem).then(setDataset).catch(() => setFailed(true));
    }, [problem]);
    useEffect(load, [load]);

    const model = training.run?.model ?? null;
    const results = training.status === "done" ? training.run?.results ?? null : null;
    const canOpen = (index: number) => index <= reached && (index <= TRAINING || results !== null);
    const canAdvance = step < TRAINING || results !== null;

    const goTo = (index: number) => {
        setStep(index);
        setReached((current) => Math.max(current, index));
        // Read the new step from its start, also with a keyboard or a screen reader
        requestAnimationFrame(() => {
            heading.current?.focus({ preventScroll: true });
            if ((card.current?.getBoundingClientRect().top ?? 0) < 0) card.current?.scrollIntoView();
        });
    };

    /** The model no longer matches the choices, so the steps that describe it are locked again. */
    const discardModel = () => {
        training.reset();
        setReached((current) => Math.min(current, TRAINING));
    };

    const restart = () => {
        training.reset();
        setSplit(INITIAL_SPLIT);
        setValues(INITIAL_HYPERPARAMETERS);
        setReached(0);
        goTo(0);
    };

    if (failed) {
        return (
            <Card padding="lg">
                <Status
                    kind="error"
                    title={t.wizard.loadError}
                    action={<Button variant="secondary" icon="reset" onClick={load}>{common.actions.retry}</Button>}
                >
                    {t.wizard.backendHint}
                </Status>
            </Card>
        );
    }
    if (!dataset) {
        return (
            <Card padding="lg">
                <Status kind="loading" title={t.wizard.loading} />
            </Card>
        );
    }

    const current: StepId = STEPS[step] ?? "intro";
    const headings: Record<StepId, string> = {
        intro: t.problems[problem].heading,
        split: t.split.heading,
        training: t.training.heading,
        metrics: t.results.heading,
        validation: t.validation.heading,
        test: t.test.heading,
    };
    const offerRetrain = results && (current === "validation" || (current === "test" && !passesTest(problem, results)));

    return (
        <div ref={card} className={styles.wizard}>
            <Card padding="lg">
                <div className={styles.top}>
                    <ol className={styles.steps} aria-label={t.wizard.label}>
                        {STEPS.map((id, i) => (
                            <li key={id} data-state={i === step ? "current" : canOpen(i) ? "open" : "locked"}>
                                <button
                                    type="button"
                                    onClick={() => goTo(i)}
                                    disabled={!canOpen(i)}
                                    aria-label={`${i + 1}. ${t.wizard.steps[id]}`}
                                    aria-current={i === step ? "step" : undefined}
                                >
                                    <span className={styles.stepNumber}>{i + 1}</span>
                                    <span className={styles.stepName}>{t.wizard.steps[id]}</span>
                                </button>
                            </li>
                        ))}
                    </ol>
                    <Button variant="ghost" size="sm" icon="reset" onClick={restart} disabled={reached === 0}>
                        {t.wizard.restart}
                    </Button>
                </div>

                <div key={current} className={`${styles.step} animate-in`}>
                    <div>
                        <p className={styles.progress}>{t.wizard.progress(step + 1, STEPS.length)}</p>
                        <h2 ref={heading} tabIndex={-1} className={styles.heading}>{headings[current]}</h2>
                    </div>

                    {current === "intro" && <IntroStep problem={problem} dataset={dataset} />}
                    {current === "split" && (
                        <SplitStep
                            problem={problem}
                            records={dataset.records}
                            split={split}
                            trained={training.status !== "idle"}
                            onChange={(next) => {
                                setSplit(next);
                                discardModel();
                            }}
                        />
                    )}
                    {current === "training" && (
                        <TrainStep
                            problem={problem}
                            values={values}
                            onChange={(next) => {
                                setValues(next);
                                discardModel();
                            }}
                            training={{ ...training, reset: discardModel }}
                            onTrain={() =>
                                training.train(
                                    {
                                        train_percent: split.train,
                                        validation_percent: split.validation,
                                        learning_rate: values.learningRate,
                                        epochs: values.epochs,
                                        batch_size: values.batchSize,
                                        l2: values.l2,
                                    },
                                    (partSizes(split, dataset.records).train / values.batchSize) * values.epochs
                                )
                            }
                        />
                    )}
                    {results && current === "metrics" && <MetricsStep problem={problem} results={results} />}
                    {results && current === "validation" && <ValidationStep problem={problem} results={results} />}
                    {results && model && current === "test" && <TestStep problem={problem} results={results} model={model} />}
                </div>

                <div className={styles.footer}>
                    {step > 0 && (
                        <Button variant="secondary" icon="arrowLeft" onClick={() => goTo(step - 1)}>
                            {t.wizard.back}
                        </Button>
                    )}
                    <div className={styles.footerEnd}>
                        {!canAdvance && (
                            <span className={styles.note} role="status">
                                {training.status === "done" ? t.wizard.diverged : t.wizard.trainFirst}
                            </span>
                        )}
                        {offerRetrain && (
                            <Button variant={current === "test" ? "primary" : "secondary"} icon="reset" onClick={() => goTo(TRAINING)}>
                                {t.wizard.retrain}
                            </Button>
                        )}
                        {step < STEPS.length - 1 && (
                            <Button iconRight="arrowRight" onClick={() => goTo(step + 1)} disabled={!canAdvance}>
                                {current === "validation" ? t.validation.test : t.wizard.next}
                            </Button>
                        )}
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default TrainingWizard;
