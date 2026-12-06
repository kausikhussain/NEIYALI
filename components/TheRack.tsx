"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { rack, rackFilters } from "@/lib/data";
import { useBag } from "./store";
import { ArrowL, ArrowR, Close, Heart } from "./Icons";

const SilkRack3D = dynamic(() => import("./three/SilkRack3D"), {
  ssr: false,
  loading: () => <div className="rack3d" aria-hidden="true" />,
});
const SilkDetail3D = dynamic(() => import("./three/SilkDetail3D"), {
  ssr: false,
  loading: () => <div className="detail3d" aria-hidden="true" />,
});

export default function TheRack() {
  const { add, liked, toggleLike, formatPrice, openCart } = useBag();
  const [filter, setFilter] = useState("silk");
  const [hover, setHover] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [side, setSide] = useState<"front" | "back">("front");
  const [tailoringOption, setTailoringOption] = useState<string | null>("Unstitched");
  const [force2D, setForce2D] = useState(false);

  const test = rackFilters.find((f) => f.id === filter)!.test;
  const visible = useMemo(
    () => rack.map((r, i) => (test(r) ? i : -1)).filter((i) => i >= 0),
    [test]
  );
  const captionIdx =
    hover ?? (visible.includes(0) ? 0 : visible[Math.floor(visible.length / 2)]);

  const openAt = (i: number) => {
    setOpen(i);
    setSide("front");
    setTailoringOption("Unstitched");
  };

  const step = (d: number) => {
    if (open === null) return;
    const p = visible.indexOf(open);
    openAt(visible[(p + d + visible.length) % visible.length]);
  };

  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const item = open !== null ? rack[open] : null;
  const handle = item ? item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") : "";

  return (
    <section id="rack" className="section rack" aria-labelledby="rack-heading">
      <div className="rack-head" data-reveal>
        <span className="eyebrow center">Interactive 3D Silk Atelier</span>
        <h2 id="rack-heading">
          Touch the drape, <span className="grad-text rev">on the rail.</span>
        </h2>
        <div className="chips" role="tablist" aria-label="Filter 3D silk specimens">
          {rackFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`chip ${filter === f.id ? "on" : ""}`}
              onClick={() => {
                setFilter(f.id);
                setOpen(null);
                setHover(null);
              }}
            >
              {f.label} <i>{rack.filter(f.test).length}</i>
            </button>
          ))}
        </div>
      </div>

      <div className={`rack-stage ${open !== null ? "detail" : ""}`}>
        <div className="rail-wrap">
          <SilkRack3D
            items={rack}
            visible={visible}
            hot={hover}
            lifted={open}
            onHover={setHover}
            onOpen={openAt}
          />
          <div className="rail-caption">
            {captionIdx !== undefined && rack[captionIdx] && (
              <>
                {rack[captionIdx].name.toUpperCase()} <span>·</span>{" "}
                {formatPrice(rack[captionIdx].price)}
              </>
            )}
          </div>
        </div>

        {item && open !== null && (
          <div className="rack-detail" key={open} role="dialog" aria-label={item.name}>
            <div className="detail-top-actions">
              <button
                type="button"
                className="detail-mode-btn"
                onClick={() => setForce2D((v) => !v)}
              >
                {force2D ? "Switch to 3D Silk" : "Static 2D View"}
              </button>
              <button
                type="button"
                className="detail-close"
                onClick={() => setOpen(null)}
                aria-label="Close specimen detail"
              >
                CLOSE <Close size={13} />
              </button>
            </div>

            <button
              type="button"
              className="detail-arrow l"
              onClick={() => step(-1)}
              aria-label="Previous specimen"
            >
              <ArrowL size={16} />
            </button>
            <button
              type="button"
              className="detail-arrow r"
              onClick={() => step(1)}
              aria-label="Next specimen"
            >
              <ArrowR size={16} />
            </button>

            <div className="detail-img">
              <SilkDetail3D item={item} side={side} force2D={force2D} />
            </div>

            <span className="detail-hint">
              {force2D
                ? "2D textile diagram view"
                : "Drag to rotate · sweep cursor across folds to feel silk motion"}
            </span>
            <h3 className="detail-name">{item.name.toUpperCase()}</h3>
            <span className="detail-price">{formatPrice(item.price)}</span>

            <div className="seg" role="group" aria-label="Drape side">
              {(["front", "back"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={side === s ? "on" : ""}
                  onClick={() => setSide(s)}
                >
                  {s.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="sizes" role="group" aria-label="Tailoring specification">
              {["Unstitched", "36", "38", "40", "42"].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={tailoringOption === s ? "on" : ""}
                  onClick={() => setTailoringOption(s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="detail-actions">
              <button
                type="button"
                className={`select-size ${tailoringOption ? "ready" : ""}`}
                disabled={!tailoringOption}
                onClick={async () => {
                  if (!tailoringOption) return;
                  await add(item.name, item.price, 1, {
                    id: handle,
                    handle,
                    color: item.colors[0],
                    size:
                      tailoringOption === "Unstitched"
                        ? "Unstitched"
                        : `Blouse Size ${tailoringOption}`,
                    isSpecimen: true,
                  });
                  openCart();
                }}
              >
                ADD TO BAG
              </button>
              <button
                type="button"
                className={`circle-btn sm ${liked.has(handle) ? "on" : ""}`}
                onClick={() => toggleLike(handle)}
                aria-label="Save to wishlist"
              >
                <Heart size={14} filled={liked.has(handle)} />
              </button>
            </div>

            <Link href={`/product/${handle}`} className="see-avail">
              VIEW FULL SPECIFICATIONS →
            </Link>
          </div>
        )}
      </div>

      <div className="rack-foot">
        <span>INTERACTIVE WEBGL DRAPE SIMULATION · {visible.length} SPECIMENS</span>
        <span>AUTOMATIC REDUCED-MOTION &amp; 2D FALLBACK ENABLED</span>
      </div>
    </section>
  );
}
