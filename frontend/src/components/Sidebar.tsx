import React, { useEffect, useRef, useState } from "react";
import Icon from "./ui/Icon";
import Tabs from "./ui/Tabs";
import { LANGS, useI18n, useT } from "../i18n";
import { THEMES, useTheme } from "../theme";
import type { Theme } from "../theme";
import type { PageId } from "../i18n/content-types";
import { NAV_GROUPS, PAGE_META, formatStep } from "../navigation";
import type { NavGroup, NavGroupId } from "../navigation";
import { fetchHealth } from "../api";
import styles from "./Sidebar.module.css";

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  /** Off-canvas state on narrow screens; ignored on desktop where the sidebar is always shown. */
  open: boolean;
  onClose: () => void;
}

type BackendStatus = "checking" | "online" | "offline";

const HEALTH_INTERVAL_MS = 30_000;
const REPO_URL = "https://github.com";

/** Lets the pointer cross other sections on its way to the subbar without switching it. */
const HOVER_DELAY_MS = 120;

const THEME_ICONS = { light: "sun", dark: "moon" } as const;

/** Polls `/api/health` so the status dot reflects the real backend, not a hardcoded "online". */
function useBackendStatus(): BackendStatus {
  const [status, setStatus] = useState<BackendStatus>("checking");

  useEffect(() => {
    let cancelled = false;
    const check = () =>
      fetchHealth()
        .then(() => !cancelled && setStatus("online"))
        .catch(() => !cancelled && setStatus("offline"));
    check();
    const timer = window.setInterval(check, HEALTH_INTERVAL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  return status;
}

/** Sections with several pages list them in the subbar; the rest are direct links. */
const hasSubbar = (group: NavGroup) => group.pages.length > 1;

const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate, open, onClose }) => {
  const t = useT("common");
  const { lang, setLang } = useI18n();
  const { theme, setTheme } = useTheme();
  const status = useBackendStatus();

  // The subbar floats over the page and shows the section under the pointer or,
  // failing that, the one opened by click. Choosing a page hides it.
  const activeGroup = PAGE_META[activePage].group;
  const [pinnedGroup, setPinnedGroup] = useState<NavGroupId | null>(null);
  const [hoveredGroup, setHoveredGroup] = useState<NavGroupId | null>(null);
  const shownId = hoveredGroup ?? pinnedGroup;
  const shownGroup = NAV_GROUPS.find((g) => g.id === shownId);

  const subbarRef = useRef<HTMLElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  const hoverGroup = (id: NavGroupId | null) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHoveredGroup(id), HOVER_DELAY_MS);
  };

  const closeSubbar = () => {
    window.clearTimeout(hoverTimer.current);
    setPinnedGroup(null);
    setHoveredGroup(null);
  };

  const toggleGroup = (id: NavGroupId, fromKeyboard: boolean) => {
    if (pinnedGroup === id) {
      closeSubbar();
      return;
    }
    window.clearTimeout(hoverTimer.current);
    setHoveredGroup(null);
    setPinnedGroup(id);
    if (fromKeyboard) {
      requestAnimationFrame(() => subbarRef.current?.querySelector<HTMLButtonElement>("li button")?.focus());
    }
  };

  const goTo = (page: PageId) => {
    closeSubbar();
    onNavigate(page);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Escape" || !shownId) return;
    e.stopPropagation();
    document.getElementById(`nav-group-${shownId}`)?.focus();
    closeSubbar();
  };

  const statusLabel = {
    checking: t.sidebar.backendChecking,
    online: t.sidebar.backendOnline,
    offline: t.sidebar.backendOffline,
  }[status];

  const renderItem = (id: PageId) => {
    const meta = PAGE_META[id];
    const active = id === activePage;
    return (
      <li key={id}>
        <button
          type="button"
          className={styles.item}
          aria-current={active ? "page" : undefined}
          onClick={() => goTo(id)}
        >
          <span className={styles.itemIcon}>
            <Icon name={meta.icon} size={17} />
          </span>
          <span className={styles.itemLabel}>{t.menu[id]}</span>
          {meta.step !== undefined && <span className={styles.itemStep}>{formatStep(meta.step)}</span>}
        </button>
      </li>
    );
  };

  const renderGroup = (group: NavGroup) => {
    const expanded = shownId === group.id;
    return (
      <li
        key={group.id}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") hoverGroup(group.id);
        }}
      >
        <button
          id={`nav-group-${group.id}`}
          type="button"
          className={styles.item}
          data-within={activeGroup === group.id || undefined}
          aria-expanded={expanded}
          aria-controls={expanded ? "app-subbar" : undefined}
          onClick={(e) => toggleGroup(group.id, e.detail === 0)}
        >
          <span className={styles.itemIcon}>
            <Icon name={group.icon ?? "layers"} size={17} />
          </span>
          <span className={styles.itemLabel}>{t.nav.groups[group.id]}</span>
          <Icon name="chevronDown" size={16} className={styles.chevron} />
        </button>
      </li>
    );
  };

  return (
    <div
      id="app-sidebar"
      className={styles.root}
      data-open={open || undefined}
      onPointerLeave={() => hoverGroup(null)}
      onKeyDown={onKeyDown}
    >
      <aside className={styles.sidebar}>
        <div className={styles.brandRow}>
          <button type="button" className={styles.brand} onClick={() => goTo("home")}>
            <span className={styles.logo}>
              <Icon name="sparkles" size={18} />
            </span>
            <span className={styles.brandName}>{t.appName}</span>
          </button>
          <button type="button" className={styles.closeButton} onClick={onClose} aria-label={t.nav.closeMenu}>
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav className={styles.nav} aria-label={t.nav.label}>
          <ul className={styles.list}>
            {renderItem("home")}
            {NAV_GROUPS.map((group) => (hasSubbar(group) ? renderGroup(group) : group.pages.map(renderItem)))}
          </ul>
        </nav>

        <div className={styles.footer}>
          <div className={styles.setting}>
            <p className={styles.settingLabel}>{t.language.label}</p>
            <Tabs
              label={t.language.label}
              size="sm"
              block
              value={lang}
              onChange={setLang}
              items={LANGS.map((code) => ({ id: code, label: t.language[code] }))}
            />
          </div>

          <div className={styles.setting}>
            <p className={styles.settingLabel}>{t.theme.label}</p>
            <Tabs<Theme>
              label={t.theme.label}
              size="sm"
              block
              value={theme}
              onChange={setTheme}
              items={THEMES.map((id) => ({ id, icon: THEME_ICONS[id], label: t.theme[id] }))}
            />
          </div>

          <div className={styles.meta}>
            <span className={styles.status} data-status={status} role="status">
              <span className={styles.statusDot} aria-hidden />
              {statusLabel}
            </span>
            <a className={styles.repo} href={REPO_URL} target="_blank" rel="noreferrer" aria-label={t.footer.github}>
              <Icon name="github" size={16} />
            </a>
          </div>
          <p className={styles.copyright}>{t.footer.copyright}</p>
        </div>
      </aside>

      {shownGroup && (
        <>
          {pinnedGroup && <div className={styles.dismiss} onClick={closeSubbar} aria-hidden />}
          <nav
            id="app-subbar"
            ref={subbarRef}
            className={styles.subbar}
            aria-label={t.nav.groups[shownGroup.id]}
            onPointerEnter={() => window.clearTimeout(hoverTimer.current)}
          >
            <div className={styles.subbarHeader}>
              <p className={styles.subbarTitle}>{t.nav.groups[shownGroup.id]}</p>
              <button type="button" className={styles.subbarClose} onClick={closeSubbar} aria-label={t.nav.closeSubmenu}>
                <Icon name="arrowLeft" size={16} />
              </button>
            </div>
            <ul className={styles.list}>{shownGroup.pages.map(renderItem)}</ul>
          </nav>
        </>
      )}
    </div>
  );
};

export default Sidebar;
