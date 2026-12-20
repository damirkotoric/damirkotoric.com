// Private by default. The proposal must never send mail, enqueue broadcasts
// or count the owner's review as production traffic.
export const isPreview = process.env.NEXT_PUBLIC_EFFECTIVE_SITE_MODE !== "live";
