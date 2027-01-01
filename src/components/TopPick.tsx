import type { ProductIdea } from "../types";

interface TopPickProps {
  ideas: ProductIdea[];
  loading: boolean;
}

function selectTopPick(ideas: ProductIdea[]): ProductIdea | null {
  if (ideas.length === 0) return null;

  return [...ideas].sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    if (b.scores.skillMatch !== a.scores.skillMatch) {
      return b.scores.skillMatch - a.scores.skillMatch;
    }
    return a.rank - b.rank;
  })[0];
}

export function TopPick({ ideas, loading }: TopPickProps) {
  if (loading) {
    return (
      <section
        aria-label="Top pick"
        aria-busy="true"
        className="bg-white border border-[#D3E0EE] rounded-xl p-6 animate-pulse"
      >
        <div className="flex items-baseline justify-between gap-4 border-b border-[#D3E0EE] pb-4">
          <div className="h-5 w-24 rounded bg-[#E2ECF5]" />
          <div className="h-4 w-16 rounded bg-[#E2ECF5]" />
        </div>
        <div className="mt-4 h-6 w-2/5 rounded bg-[#E2ECF5]" />
        <div className="mt-2 h-4 w-1/3 rounded bg-[#EFF5FB]" />
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="h-4 w-28 rounded bg-[#E2ECF5]" />
            <div className="h-4 w-full rounded bg-[#EFF5FB]" />
            <div className="h-4 w-4/5 rounded bg-[#EFF5FB]" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-28 rounded bg-[#E2ECF5]" />
            <div className="h-4 w-full rounded bg-[#EFF5FB]" />
            <div className="h-4 w-3/4 rounded bg-[#EFF5FB]" />
            <div className="h-4 w-5/6 rounded bg-[#EFF5FB]" />
          </div>
        </div>
      </section>
    );
  }

  const pick = selectTopPick(ideas);
  if (!pick) {
    return null;
  }

  const tiedOnTotal = ideas.filter((idea) => idea.total === pick.total);
  const brokenBySkillMatch =
    tiedOnTotal.length > 1 &&
    tiedOnTotal.some((idea) => idea.scores.skillMatch < pick.scores.skillMatch);
  const firstSteps = Array.isArray(pick.firstSteps)
    ? pick.firstSteps.filter((step) => step.trim().length > 0).slice(0, 3)
    : [];

  return (
    <section
      aria-label="Top pick"
      className="bg-white border border-[#D3E0EE] rounded-xl overflow-hidden"
    >
      <div className="px-6 py-4 bg-[#EFF6FF] border-b border-[#D3E0EE] flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-semibold tracking-tight text-[#1E3A8A]">
            Top pick
          </h2>
          {brokenBySkillMatch && (
            <p className="text-[12px] text-[#2E4766] mt-0.5">
              Tie broken by highest skill match ({pick.scores.skillMatch}/5).
            </p>
          )}
        </div>
        <div className="flex items-baseline gap-3 text-[13px] text-[#2E4766]">
          <span className="font-mono tabular-nums text-[16px] font-semibold text-[#1D4ED8]">
            {pick.total}
            <span className="text-[12px] font-normal text-[#4A6584]">/20</span>
          </span>
          <span aria-hidden="true" className="text-[#B8CCE0]">
            ·
          </span>
          <span className="font-mono tabular-nums text-[12px] text-[#2E4766]">
            Skill match {pick.scores.skillMatch}/5
          </span>
        </div>
      </div>

      <div className="p-6 flex flex-col gap-6">
        <div>
          <h3 className="text-[22px] font-semibold tracking-tight text-[#0F1F38] leading-snug">
            {pick.name}
          </h3>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#4A6584] mt-1">
            <span>{pick.format}</span>
            <span aria-hidden="true">·</span>
            <span>
              Target audience:{" "}
              <span className="text-[#0F1F38] font-medium">
                {pick.targetAudience}
              </span>
            </span>
          </div>
          <p className="text-[14px] text-[#2E4766] mt-2.5 leading-relaxed max-w-[70ch]">
            {pick.summary}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-[#D3E0EE]">
          <div>
            <h4 className="text-[13px] font-semibold text-[#0F1F38] mb-2">
              Why it fits you
            </h4>
            <p className="text-[14px] text-[#2E4766] leading-relaxed">
              {pick.whyItFits}
            </p>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-[#0F1F38] mb-2">
              3 first steps
            </h4>
            {firstSteps.length > 0 ? (
              <ol className="space-y-2.5">
                {firstSteps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 text-[14px] text-[#2E4766] leading-relaxed"
                  >
                    <span className="font-mono tabular-nums text-[12px] font-semibold text-[#1D4ED8] mt-0.5 shrink-0">
                      0{index + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-[13px] text-[#4A6584] leading-relaxed">
                Click Find my products again to generate 3 tailored first steps for this top pick.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
