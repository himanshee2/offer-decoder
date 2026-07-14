"use client";

import { useState } from "react";
import type { Offer, Flag } from "@prisma/client";
import { calculateInHand } from "@/lib/calculator";
import { formatINR } from "@/lib/format";

type OfferWithFlags = Offer & { flags: Flag[] };

const MAX_SELECTION = 3;

export function CompareView({ offers }: { offers: OfferWithFlags[] }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  function toggle(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_SELECTION) return prev; // cap at 3
      return [...prev, id];
    });
  }

  const selected = offers.filter((o) => selectedIds.includes(o.id));

  if (offers.length === 0) {
    return <p className="text-ink-soft">Add at least two offers to compare them.</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-8">
        {offers.map((offer) => {
          const isSelected = selectedIds.includes(offer.id);
          return (
            <button
              key={offer.id}
              onClick={() => toggle(offer.id)}
              aria-pressed={isSelected}
              className={`px-4 py-2 rounded-md border text-sm font-medium transition-colors ${
                isSelected
                  ? "border-seal bg-seal-soft text-ink"
                  : "border-paper-line text-ink-soft hover:border-seal"
              }`}
            >
              {offer.companyName} — {offer.roleTitle}
            </button>
          );
        })}
      </div>

      {selected.length < 2 ? (
        <p className="text-ink-soft text-sm">Select at least two offers above.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="text-left py-2 pr-4 text-ink-soft font-medium">Metric</th>
                {selected.map((o) => (
                  <th key={o.id} className="text-left py-2 pr-4 font-display font-semibold">
                    {o.companyName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-line">
              <Row label="Role" values={selected.map((o) => o.roleTitle)} />
              <Row
                label="Total CTC"
                values={selected.map((o) => formatINR(o.ctcAnnual))}
              />
              <Row
                label="In-hand / month"
                values={selected.map((o) => {
                  const b = o.fixedAnnual
                    ? calculateInHand(o.fixedAnnual, o.variableAnnual ?? 0)
                    : null;
                  return formatINR(b?.inHandMonthly ?? null);
                })}
                highlight
              />
              <Row
                label="Notice period"
                values={selected.map((o) =>
                  o.noticePeriodDays ? `${o.noticePeriodDays} days` : "—"
                )}
              />
              <Row
                label="Service bond"
                values={selected.map((o) =>
                  o.bondMonths ? `${o.bondMonths} months` : "None"
                )}
              />
              <Row
                label="Red flags"
                values={selected.map((o) => String(o.flags.length))}
              />
              <Row
                label="High-severity flags"
                values={selected.map((o) =>
                  String(o.flags.filter((f) => f.severity === "high").length)
                )}
              />
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  values,
  highlight,
}: {
  label: string;
  values: string[];
  highlight?: boolean;
}) {
  return (
    <tr>
      <td className="py-3 pr-4 text-ink-soft">{label}</td>
      {values.map((v, i) => (
        <td key={i} className={`py-3 pr-4 ${highlight ? "font-semibold text-seal" : ""}`}>
          {v}
        </td>
      ))}
    </tr>
  );
}
