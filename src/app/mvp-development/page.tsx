import { serviceMetadata, ServicePage } from "@/components/practice/service-page";
export const metadata = serviceMetadata("mvp");
export default function Service() {
  return <ServicePage service="mvp" />;
}
