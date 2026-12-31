import React from "react";
import Button from "./Button";
import Icon from "./Icon";
import { useT } from "../../i18n";
import type { PageId } from "../../i18n/content-types";
import { NAV_GROUPS, PAGE_META, PATH_ORDER, formatStep, useNavigate } from "../../navigation";
import styles from "./NextStep.module.css";

interface NextStepProps {
    /** The current page; the link points to the following stop of the learning path. */
    from: PageId;
    /** Second option for readers who want to skip ahead; the following stop is then marked as recommended. */
    alternative?: Exclude<PageId, "home"> | undefined;
    /** Optional lead-in shown above the link (e.g. a page's closing remark). */
    children?: React.ReactNode;
    /** A single button instead of the full card, for pages that fit in one screen. */
    compact?: boolean | undefined;
}

/** Closing card of a page that leads to the next stop of the learning path. */
const NextStep: React.FC<NextStepProps> = ({ from, alternative, children, compact = false }) => {
    const common = useT("common");
    const home = useT("home");
    const navigate = useNavigate();

    const next = PATH_ORDER[PATH_ORDER.indexOf(from) + 1];
    if (!next || !navigate) return children ? <div className={styles.lead}>{children}</div> : null;

    if (compact) {
        return (
            <Button iconRight="arrowRight" onClick={() => navigate(next)}>
                {common.nav.next}: {common.menu[next]}
            </Button>
        );
    }

    const card = (page: PageId, isAlternative: boolean) => {
        const meta = PAGE_META[page];
        // A section with a single page has the same name as the page
        const group = NAV_GROUPS.find(({ id, pages }) => id === meta.group && pages.length > 1);
        return (
            <button
                type="button"
                className={styles.card}
                data-variant={isAlternative ? "alternative" : undefined}
                onClick={() => navigate(page)}
            >
                <span className={styles.icon}>
                    <Icon name={meta.icon} size={22} />
                </span>
                <span className={styles.text}>
                    <span className={styles.label}>
                        <span>
                            {isAlternative ? common.nav.skipTo : common.nav.next}
                            {meta.step !== undefined && <span className={styles.step}> {formatStep(meta.step)}</span>}
                            {group && ` - ${common.nav.groups[group.id]}`}
                        </span>
                        {alternative && !isAlternative && <span className={styles.chip}>{common.nav.recommended}</span>}
                    </span>
                    <span className={styles.title}>{common.menu[page]}</span>
                    <span className={styles.description}>{home.sections[page as Exclude<PageId, "home">]}</span>
                </span>
                <Icon name="arrowRight" size={20} className={styles.arrow} />
            </button>
        );
    };

    return (
        <div className={styles.wrapper}>
            {children && <div className={styles.lead}>{children}</div>}
            <div className={styles.options} data-split={alternative ? true : undefined}>
                {card(next, false)}
                {alternative && card(alternative, true)}
            </div>
        </div>
    );
};

export default NextStep;
