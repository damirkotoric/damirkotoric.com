import { PackageX, Unplug } from "lucide-react";

export function ClaimMessages({ decorative }: { decorative?: boolean }) {
  return (
    <span className="dk-claim-messages" aria-hidden={decorative || undefined}>
      <span>
        <Unplug aria-hidden="true" />
        <strong>Wallet disconnected</strong>
        <span>Reconnect your wallet to try again.</span>
      </span>
      <span>
        <PackageX aria-hidden="true" />
        <strong>All copies claimed</strong>
        <span>There are no more in this release.</span>
      </span>
      <small>Sample messages</small>
    </span>
  );
}
