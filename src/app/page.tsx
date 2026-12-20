import { ServiceList } from "@/components/practice/engagement";
import { Endorsement } from "@/components/practice/quotes";
import { HomeDecisions } from "@/components/practice/decisions";
import { Frame } from "@/components/practice/frame";
import { SelectedWork } from "@/components/practice/work";
import { Outcomes } from "@/components/practice/outcomes";
import { Hero } from "@/components/practice/hero";
import { homepageSchema, StructuredData } from "@/lib/practice-schema";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <Frame className="dk-home">
      <StructuredData data={homepageSchema} />
      <Hero />
      <SelectedWork />
      <HomeDecisions />
      <ServiceList home />
      <Outcomes />
      <Endorsement name="Craig Vaughan" />
    </Frame>
  );
}
