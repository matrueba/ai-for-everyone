import React from "react";
import { Card } from "./Card";
import { Status } from "./Bits";
import type { IconName } from "./Icon";
import { useT } from "../../i18n";
import styles from "./ComingSoon.module.css";

/** Stand-in for a topic whose script is not written yet. */
const ComingSoon: React.FC<{ icon: IconName; title: string }> = ({ icon, title }) => {
    const t = useT("common").comingSoon;

    return (
        <Card padding="lg" className={styles.placeholder}>
            <Status kind="empty" icon={icon} title={title}>
                <p>{t.body}</p>
                <span className={styles.chip}>
                    <span className={styles.chipDot} aria-hidden />
                    {t.chip}
                </span>
            </Status>
        </Card>
    );
};

export default ComingSoon;
