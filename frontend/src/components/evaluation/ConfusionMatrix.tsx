import React from "react";
import { useT } from "../../i18n";
import type { Confusion } from "./metrics";
import styles from "./Evaluation.module.css";

interface ConfusionMatrixProps {
    counts?: Confusion | undefined;
    /** Outcomes the current metric uses; the rest are dimmed. */
    highlight?: (keyof Confusion)[] | undefined;
}

const ConfusionMatrix: React.FC<ConfusionMatrixProps> = ({ counts, highlight }) => {
    const { matrix, outcomes } = useT("evaluation").metrics.classification;

    const cell = (id: keyof Confusion) => (
        <td
            className={styles.cell}
            data-tone={id === "tp" || id === "tn" ? "green" : "red"}
            data-dimmed={(highlight && !highlight.includes(id)) || undefined}
        >
            {counts ? `${outcomes[id].short} = ${counts[id]}` : outcomes[id].short}
        </td>
    );

    return (
        <table className={styles.matrix} data-compact={counts ? true : undefined} aria-label={matrix.label}>
            <colgroup>
                <col className={styles.axisCol} />
                <col className={styles.labelCol} />
                <col span={2} />
            </colgroup>
            <thead>
                <tr>
                    <td colSpan={2} />
                    <th colSpan={2} scope="colgroup" className={styles.axis}>{matrix.predicted}</th>
                </tr>
                <tr>
                    <td colSpan={2} />
                    <th scope="col">{matrix.positive}</th>
                    <th scope="col">{matrix.negative}</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <th rowSpan={2} scope="rowgroup" className={styles.axis}>{matrix.actual}</th>
                    <th scope="row">{matrix.positive}</th>
                    {cell("tp")}
                    {cell("fn")}
                </tr>
                <tr>
                    <th scope="row">{matrix.negative}</th>
                    {cell("fp")}
                    {cell("tn")}
                </tr>
            </tbody>
        </table>
    );
};

export default ConfusionMatrix;
