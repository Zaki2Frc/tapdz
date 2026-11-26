import { PhoneCall } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { formatPackPrice } from "@/lib/offerPacks";
import { formatAlgerianMobile, toDialableAlgerian } from "@shared/phone";

export type PackRequestRow = { id: number; packIndex: number; packName: string; packDetails: string; packPrice: string | null; customerName: string; customerPhone: string; status: "new" | "confirmed" | "cancelled"; createdAt: Date | string };

export function PackRequestsList({ rows, onStatus }: { rows: PackRequestRow[]; onStatus?: (id: number, status: PackRequestRow["status"]) => void }) {
  if (!rows.length) return <p className="request-empty">No pack requests yet. When a customer picks a pack and leaves a mobile number, it appears here with a Call button.</p>;
  return <div>{rows.map(row => <div className="request-row" key={row.id}>
    <div>
      <span className={`request-status ${row.status}`}>{row.status === "new" ? "Needs a call" : row.status === "confirmed" ? "Confirmed" : "Cancelled"}</span>
      <strong>{row.customerName} · <bdi dir="ltr">{formatAlgerianMobile(row.customerPhone)}</bdi></strong>
      <p>{row.packName} — {row.packDetails}{row.packPrice ? ` · ${formatPackPrice(row.packPrice)}` : ""}</p>
      <p>{new Date(row.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
    </div>
    <div className="request-actions">
      <a className="call" href={`tel:${toDialableAlgerian(row.customerPhone)}`}><PhoneCall size={13} /> Call</a>
      {row.status !== "confirmed" && <button type="button" onClick={() => onStatus?.(row.id, "confirmed")}>Mark confirmed</button>}
      {row.status !== "cancelled" && <button type="button" onClick={() => onStatus?.(row.id, "cancelled")}>Cancel</button>}
    </div>
  </div>)}</div>;
}

export default function PackRequestsPanel() {
  const utils = trpc.useUtils();
  const requests = trpc.packRequests.mine.useQuery(undefined, { refetchInterval: 30000 });
  const setStatus = trpc.packRequests.setStatus.useMutation({ onSuccess: () => void utils.packRequests.mine.invalidate() });
  return <section className="shop-panel requests-panel">
    <div className="panel-heading"><div><span className="eyebrow">PACK REQUESTS</span><h2>Call to confirm.</h2></div><PhoneCall size={20} /></div>
    <PackRequestsList rows={(requests.data ?? []) as PackRequestRow[]} onStatus={(id, status) => setStatus.mutate({ id, status })} />
  </section>;
}
