import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { ServicesAct } from "@/components/home/ServicesAct";
import { ObraAct } from "@/components/home/ObraAct";
import { SequenceAct } from "@/components/home/SequenceAct";
import { FleetAct } from "@/components/home/FleetAct";
import { ProcessAct } from "@/components/home/ProcessAct";
import { WorkPreview } from "@/components/home/WorkPreview";
import { OrangeCta } from "@/components/home/OrangeCta";
import { JsonLd } from "@/components/site/JsonLd";
import { sequenceActs } from "@/content/sequences";
import { organizationJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <ServicesAct />
      <ObraAct act={sequenceActs["seq-a"]} />
      <FleetAct />
      <SequenceAct act={sequenceActs["seq-b"]} />
      <ProcessAct />
      <WorkPreview />
      <OrangeCta />
      <JsonLd data={organizationJsonLd()} />
    </>
  );
}
