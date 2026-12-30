import React from "react";
import { Page, PageHeader } from "../components/ui/Page";
import ComingSoon from "../components/ui/ComingSoon";
import NextStep from "../components/ui/NextStep";
import { useT } from "../i18n";

const UnsupervisedIntro: React.FC = () => {
  const t = useT("unsupervised").intro;

  return (
    <Page width="content">
      <PageHeader page="unsupervised-intro" title={t.title} />
      <ComingSoon icon="compass" title={t.title} />
      <NextStep from="unsupervised-intro" />
    </Page>
  );
};

export default UnsupervisedIntro;
