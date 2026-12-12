// Published, anonymised requirement briefs (guide §3.3). Renders nothing when there are none.
import Link from "next/link";
import { getRequirementBriefs } from "@/src/lib/site";
import { budgetText, conditionLabel, keysText, modelLabels, REQUIREMENT_TYPE_LABEL, timelineLabel, type RequirementType } from "@/src/lib/requirements";

export default async function RequirementBriefs({ heading, type }: { heading: string; type?: RequirementType }) {
  const briefs = await getRequirementBriefs(type);
  if (!briefs.length) return null;
  return (
    <section className="mt-14">
      <h2 className="font-display text-2xl font-semibold text-slate-900">{heading}</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {briefs.map((b) => {
          const what = [keysText(b), b.property_type_labels.join(" / ") || "hospitality property"].filter(Boolean).join(" ");
          const facts = [
            ["Commercial model", modelLabels(b.commercial_models).join(", ")],
            ["Budget", budgetText(b)],
            ["Condition", conditionLabel(b.property_condition)],
            ["Timeline", timelineLabel(b.timeline)],
          ].filter(([, v]) => v);
          return (
            <article key={b.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A028]">{REQUIREMENT_TYPE_LABEL[b.type]} requirement</p>
              <h3 className="mt-2 font-semibold leading-snug text-slate-900">Seeking {what} in {b.locations}</h3>
              <dl className="mt-3 space-y-1.5 text-sm">
                {facts.map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <dt className="shrink-0 text-slate-500">{k}:</dt>
                    <dd className="text-slate-800">{v}</dd>
                  </div>
                ))}
              </dl>
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-slate-500">
        Published with each requester&rsquo;s consent. Their identity is shared only with their agreement, after our qualification
        process. Have a matching property? <Link href="/post-property" className="font-semibold text-blue-700 hover:underline">List it</Link> or{" "}
        <Link href="/contact" className="font-semibold text-blue-700 hover:underline">contact us</Link>.
      </p>
    </section>
  );
}
