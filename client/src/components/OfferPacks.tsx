import { Check, PackageOpen } from "lucide-react";
import { formatPackPrice, type OfferPack } from "@/lib/offerPacks";
type OfferPacksProps = {
  packs: OfferPack[];
  variant: "owner" | "customer";
  selectedIndex?: number | null;
  onSelect?: (index: number | null) => void;
};
export default function OfferPacks({ packs, variant, selectedIndex = null, onSelect }: OfferPacksProps) {
  const selectable = variant === "customer" && Boolean(onSelect);
  return <div className={`offer-packs offer-packs-${variant}`} role={selectable ? "radiogroup" : undefined} aria-label={selectable ? "Choose a pack" : undefined}>
    {packs.map((pack, index) => {
      const selected = selectable && selectedIndex === index;
      const price = formatPackPrice(pack.price);
      const body = <>
        <div className="offer-pack-icon"><PackageOpen size={18} /></div>
        <div className="offer-pack-copy"><span className="eyebrow">PACK {index + 1}</span><h3>{pack.name}</h3><p>{pack.details}</p>{price && <strong className="offer-pack-price">{price}</strong>}</div>
        {variant === "owner" ? <span className="offer-pack-status">DRAFT CONCEPT</span> : <span className={`offer-pack-check${selected ? " is-on" : ""}`}><Check size={14} /></span>}
      </>;
      return selectable
        ? <button type="button" role="radio" aria-checked={selected} className={`offer-pack-card offer-pack-selectable${selected ? " is-selected" : ""}`} key={`${pack.name}-${index}`} onClick={() => onSelect?.(selected ? null : index)}>{body}</button>
        : <article className="offer-pack-card" key={`${pack.name}-${index}`}>{body}</article>;
    })}
  </div>;
}
