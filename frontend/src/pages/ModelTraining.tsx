import React, { useState } from "react";
import type { TrainingProblem } from "../api";
import { Page, PageHeader } from "../components/ui/Page";
import NextStep from "../components/ui/NextStep";
import Tabs from "../components/ui/Tabs";
import TrainingWizard from "../components/training/TrainingWizard";
import { useT } from "../i18n";

const PROBLEMS: TrainingProblem[] = ["regression", "classification"];

const ModelTraining: React.FC = () => {
  const [active, setActive] = useState<TrainingProblem>("regression");
  const t = useT("modelTraining");

  return (
    <Page width="content">
      <PageHeader
        page="model-training"
        title={t.title}
        subtitle={t.subtitle}
        tabs={
          <Tabs<TrainingProblem>
            label={t.title}
            value={active}
            onChange={setActive}
            items={PROBLEMS.map((id) => ({ id, label: t.tabs[id] }))}
          />
        }
      />

      {/* Both stay mounted, so switching tabs does not lose the progress. */}
      {PROBLEMS.map((id) => (
        <div key={id} hidden={id !== active}>
          <TrainingWizard problem={id} />
        </div>
      ))}

      <NextStep from="model-training" alternative="neural-network" />
    </Page>
  );
};

export default ModelTraining;
