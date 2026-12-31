import React, { useState } from "react";
import { Page, PageHeader } from "../components/ui/Page";
import SplitContent from "../components/evaluation/SplitContent";
import MetricsContent from "../components/evaluation/MetricsContent";
import HyperparametersContent from "../components/evaluation/HyperparametersContent";
import RegularizationContent from "../components/evaluation/RegularizationContent";
import NextStep from "../components/ui/NextStep";
import Tabs from "../components/ui/Tabs";
import { useT } from "../i18n";

type Tab = "split" | "metrics" | "hyperparameters" | "regularization";

/** Topics in teaching order; their position is the number shown on the tab. */
const TOPICS: { id: Tab; Content: React.FC }[] = [
  { id: "split", Content: SplitContent },
  { id: "metrics", Content: MetricsContent },
  { id: "hyperparameters", Content: HyperparametersContent },
  { id: "regularization", Content: RegularizationContent },
];

const Evaluation: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>("split");
  const t = useT("evaluation");
  const topic = TOPICS.find(({ id }) => id === activeTab) ?? TOPICS[0]!;

  return (
    <Page width="content">
      <PageHeader
        page="evaluation"
        title={t.title}
        subtitle={t.subtitle}
        tabs={
          <Tabs<Tab>
            label={t.title}
            value={activeTab}
            onChange={setActiveTab}
            items={TOPICS.map(({ id }, i) => ({ id, label: `${i + 1}. ${t.tabs[id]}` }))}
          />
        }
      />

      <topic.Content />

      <NextStep from="evaluation" />
    </Page>
  );
};

export default Evaluation;
