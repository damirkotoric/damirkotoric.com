import { serviceMetadata, ServicePage } from "@/components/practice/service-page";
export const metadata = serviceMetadata("data");
export default function Service() {
  return <ServicePage service="data" />;
}
