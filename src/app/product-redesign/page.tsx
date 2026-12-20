import { serviceMetadata, ServicePage } from "@/components/practice/service-page";
export const metadata = serviceMetadata("product");
export default function Service() {
  return <ServicePage service="product" />;
}
