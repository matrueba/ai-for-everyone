import React from "react";
import Button from "../components/ui/Button";
import { Page } from "../components/ui/Page";
import { useT } from "../i18n";
import { PATH_ORDER, useNavigate } from "../navigation";
import styles from "./Home.module.css";

const Home: React.FC = () => {
  const t = useT("home");
  const navigate = useNavigate();
  const first = PATH_ORDER[0];

  return (
    <Page width="content" fill>
      <section className={styles.hero}>
        <h1 className={styles.title}>{t.title}</h1>
        <p className={styles.subtitle}>{t.subtitle}</p>
        <Button size="lg" iconRight="arrowRight" onClick={() => first && navigate?.(first)}>
          {t.actions.start}
        </Button>
      </section>
    </Page>
  );
};

export default Home;
