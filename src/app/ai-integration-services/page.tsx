import { serviceMetadata, ServicePage } from "@/components/practice/service-page";
export const metadata = serviceMetadata("ai");
export default function Service() {
  return <ServicePage service="ai" />;
}
