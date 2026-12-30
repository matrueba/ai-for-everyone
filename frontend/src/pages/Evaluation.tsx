import React, { useState } from "react";
import { Page, PageHeader } from "../components/ui/Page";
import ComingSoon from "../components/ui/ComingSoon";
import NextStep from "../components/ui/NextStep";
import Tabs from "../components/ui/Tabs";
import type { IconName } from "../components/ui/Icon";
import { useT } from "../i18n";

type Tab = "split" | "metrics" | "hyperparameters" | "regularization";

/** Topics in teaching order; their position is the number shown on the tab. */
const TOPICS: { id: Tab; icon: IconName }[] = [
  { id: "split", icon: "layers" },
  { id: "metrics", icon: "target" },
  { id: "hyperparameters", icon: "sliders" },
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

      <ComingSoon key={topic.id} icon={topic.icon} title={t.tabs[topic.id]} />

      <NextStep from="evaluation" />
    </Page>
  );
};

export default Evaluation;
