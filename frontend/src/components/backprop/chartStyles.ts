import styles from './chartStyles.module.css';

/** Class for d3-appended axis titles (SVG text can't use the component's CSS module directly). */
export const AXIS_LABEL = styles.axisLabel ?? '';

/** Fitted-equation readout in plot footers. */
export const EQUATION = styles.equation ?? '';

/** Formula inside an EQUATION: moves to its own line before breaking in the middle. */
export const EQUATION_PART = styles.equationPart ?? '';
