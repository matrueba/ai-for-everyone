import { useCallback, useEffect, useRef, useState } from "react";
import { trainModel } from "../../api";
import type { TrainingProblem, TrainingRequest, TrainingResponse } from "../../api";

/**
 * The real training takes less than a second, so it is replayed slower: the more
 * updates (more epochs or smaller batches), the longer it takes, as in a real one.
 */
const PLAY_MS = { min: 3000, max: 10000, diverged: 1500 };
/** Updates of the heaviest run the page allows: 9,000 records in batches of 8, 100 epochs. */
const MAX_UPDATES = 112500;
const playTime = (updates: number) =>
    PLAY_MS.min + (PLAY_MS.max - PLAY_MS.min) * Math.sqrt(Math.min(1, updates / MAX_UPDATES));

export interface TrainingRun {
    status: "idle" | "loading" | "playing" | "done" | "error";
    run: TrainingResponse | null;
    /** Last point of the cost history shown on the chart. */
    point: number;
    /** `updates` is the number of batches in the run. */
    train: (request: TrainingRequest, updates: number) => void;
    reset: () => void;
}

/** Trains in the backend and then plays the cost history back. */
export function useTraining(problem: TrainingProblem): TrainingRun {
    const [status, setStatus] = useState<TrainingRun["status"]>("idle");
    const [run, setRun] = useState<TrainingResponse | null>(null);
    const [point, setPoint] = useState(0);
    const duration = useRef(0);
    /** Identifies the latest request, so the answer to a cancelled one is ignored. */
    const request = useRef(0);

    const reset = useCallback(() => {
        request.current += 1;
        setStatus("idle");
        setRun(null);
        setPoint(0);
    }, []);

    const train = useCallback(
        (body: TrainingRequest, updates: number) => {
            const id = ++request.current;
            setStatus("loading");
            setRun(null);
            setPoint(0);
            trainModel(problem, body)
                .then((response) => {
                    if (id !== request.current) return;
                    duration.current = response.diverged ? PLAY_MS.diverged : playTime(updates);
                    setRun(response);
                    setStatus("playing");
                })
                .catch(() => {
                    if (id === request.current) setStatus("error");
                });
        },
        [problem]
    );

    useEffect(() => {
        if (status !== "playing" || !run) return;
        const last = run.history.length - 1;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const total = still ? 0 : duration.current;
        let frame = 0;
        let start: number | null = null;

        const tick = (now: number) => {
            start ??= now;
            const progress = total > 0 ? Math.min(1, (now - start) / total) : 1;
            setPoint(Math.floor(progress * last));
            if (progress < 1) frame = requestAnimationFrame(tick);
            else setStatus("done");
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [status, run]);

    return { status, run, point, train, reset };
}
