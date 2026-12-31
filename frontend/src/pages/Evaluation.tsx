import React, { useState } from "react";
import { Page, PageHeader } from "../components/ui/Page";
import ComingSoon from "../components/ui/ComingSoon";
import SplitContent from "../components/evaluation/SplitContent";
import MetricsContent from "../components/evaluation/MetricsContent";
import HyperparametersContent from "../components/evaluation/HyperparametersContent";
import NextStep from "../components/ui/NextStep";
import Tabs from "../components/ui/Tabs";
import type { IconName } from "../components/ui/Icon";
import { useT } from "../i18n";

type Tab = "split" | "metrics" | "hyperparameters" | "regularization";

/** Topics in teaching order; their position is the number shown on the tab. The ones without content show a placeholder. */
const TOPICS: { id: Tab; icon: IconName; Content?: React.FC }[] = [
  { id: "split", icon: "layers", Content: SplitContent },
  { id: "metrics", icon: "target", Content: MetricsContent },
  { id: "hyperparameters", icon: "sliders", Content: HyperparametersContent },
  { id: "regularization", icon: "scale" },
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

      {topic.Content ? (
        <topic.Content />
      ) : (
        <ComingSoon key={topic.id} icon={topic.icon} title={t.tabs[topic.id]} />
      )}

      <NextStep from="evaluation" />
    </Page>
  );
};

export default Evaluation;
