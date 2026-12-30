import React from "react";
import { Page, PageHeader } from "../components/ui/Page";
import ComingSoon from "../components/ui/ComingSoon";
import NextStep from "../components/ui/NextStep";
import { useT } from "../i18n";

const DimensionalityReduction: React.FC = () => {
  const t = useT("unsupervised").reduction;

  return (
    <Page width="content">
      <PageHeader page="dimensionality-reduction" title={t.title} />
      <ComingSoon icon="compress" title={t.title} />
      <NextStep from="dimensionality-reduction" />
    </Page>
  );
};

export default DimensionalityReduction;
