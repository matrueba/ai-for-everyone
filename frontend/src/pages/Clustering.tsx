import React from "react";
import { Page, PageHeader } from "../components/ui/Page";
import ComingSoon from "../components/ui/ComingSoon";
import NextStep from "../components/ui/NextStep";
import { useT } from "../i18n";

const Clustering: React.FC = () => {
  const t = useT("unsupervised").clustering;

  return (
    <Page width="content">
      <PageHeader page="clustering" title={t.title} />
      <ComingSoon icon="cluster" title={t.title} />
      <NextStep from="clustering" />
    </Page>
  );
};

export default Clustering;
