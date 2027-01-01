import { Fragment, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, ArrowUpDown, AlertCircle } from "lucide-react";
import type { ProductIdea } from "../types";

interface RankedTableProps {
  ideas: ProductIdea[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  generatedAt: string | null;
}

type SortKey =
  | "total"
  | "skillMatch"
  | "likelyDemand"
  | "competition"
  | "easeOfCreation";

function ScoreCell({ value }: { value: number }) {
  return (
    <div className="inline-flex items-center justify-end gap-2">
      <span
        className={`font-mono tabular-nums text-[14px] ${
          value >= 4 ? "font-semibold text-[#0F1F38]" : "font-normal text-[#2E4766]"
        }`}
      >
        {value}
      </span>
      <span
        className="hidden sm:inline-flex items-center gap-0.5"
        aria-hidden="true"
      >
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className={`w-1.5 h-3 rounded-[1px] ${
              step <= value ? "bg-[#1D4ED8]" : "bg-[#DCE8F4]"
            }`}
          />
        ))}
      </span>
    </div>
  );
}

export function RankedTable({
  ideas,
  loading,
  error,
  onRetry,
  generatedAt,
}: RankedTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("total");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");

  const sortedIdeas = useMemo(() => {
    const copy = [...ideas];
    copy.sort((a, b) => {
      const aVal = sortKey === "total" ? a.total : a.scores[sortKey];
      const bVal = sortKey === "total" ? b.total : b.scores[sortKey];
      if (aVal !== bVal) {
        return sortDir === "desc" ? bVal - aVal : aVal - bVal;
      }
      if (b.total !== a.total) return b.total - a.total;
      return a.rank - b.rank;
    });
    return copy;
  }, [ideas, sortKey, sortDir]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const formattedTime = useMemo(() => {
    if (!generatedAt) return null;
    try {
      return new Date(generatedAt).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      });
    } catch {
      return null;
    }
  }, [generatedAt]);

  return (
    <section
      aria-label="Ranked digital product ideas"
      className="bg-white border border-[#D3E0EE] rounded-xl overflow-hidden flex flex-col"
    >
      <div className="px-6 py-4 border-b border-[#D3E0EE] flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
        <div>
          <h2 className="text-[18px] font-semibold tracking-tight text-[#0F1F38]">
            Ranked product ideas
          </h2>
          <p className="text-[13px] text-[#4A6584] mt-0.5 leading-snug">
            Scored 1–5 per criterion and ranked out of 20. Competition 5 = low competition.
          </p>
        </div>
        {ideas.length > 0 && formattedTime && !loading && (
          <p className="text-[12px] text-[#4A6584] font-mono tabular-nums whitespace-nowrap shrink-0">
            5 ideas · Updated {formattedTime}
          </p>
        )}
      </div>

      <div className="px-6 py-2.5 bg-[#F4F8FC] border-b border-[#D3E0EE] text-[12px] text-[#2E4766] leading-snug">
        <strong className="font-semibold text-[#1E3A8A]">Verify market estimates:</strong>{" "}
        Likely Demand and Competition scores are AI estimates based on general patterns, not live market data. Verify them with real marketplace and community research before you build.
      </div>

      {error && !loading && (
        <div
          role="alert"
          className="px-6 py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#D3E0EE] bg-[#FEF2F2]/60"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-5 h-5 text-[#991B1B] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-[14px] font-medium text-[#7F1D1D]">
                Unable to generate ideas
              </p>
              <p className="text-[13px] text-[#991B1B] mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center rounded-lg border border-[#FCA5A5] bg-white px-4 py-2 text-[13px] font-medium text-[#7F1D1D] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#991B1B]"
          >
            Try again
          </button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[740px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#D3E0EE] bg-white text-[#2E4766]">
              <th
                scope="col"
                className="py-3 pl-6 pr-3 text-[12px] font-semibold w-[64px] align-bottom"
              >
                Rank
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-[12px] font-semibold align-bottom"
              >
                Product idea
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-[12px] font-semibold text-right align-bottom w-[112px]"
              >
                <button
                  type="button"
                  onClick={() => handleSort("skillMatch")}
                  className="inline-flex items-center justify-end gap-1 hover:text-[#1D4ED8] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded"
                >
                  <span>Skill match</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" aria-hidden="true" />
                </button>
                <div className="text-[11px] font-normal text-[#4A6584] mt-0.5">
                  1–5
                </div>
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-[12px] font-semibold text-right align-bottom w-[132px]"
              >
                <button
                  type="button"
                  onClick={() => handleSort("likelyDemand")}
                  className="inline-flex items-center justify-end gap-1 hover:text-[#1D4ED8] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded"
                >
                  <span>Likely demand</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" aria-hidden="true" />
                </button>
                <div className="text-[11px] font-normal text-[#1E40AF] mt-0.5 whitespace-nowrap">
                  AI est. · verify
                </div>
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-[12px] font-semibold text-right align-bottom w-[132px]"
              >
                <button
                  type="button"
                  onClick={() => handleSort("competition")}
                  className="inline-flex items-center justify-end gap-1 hover:text-[#1D4ED8] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded"
                >
                  <span>Competition</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" aria-hidden="true" />
                </button>
                <div className="text-[11px] font-normal text-[#1E40AF] mt-0.5 whitespace-nowrap">
                  5 = low · AI est. · verify
                </div>
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-[12px] font-semibold text-right align-bottom w-[124px]"
              >
                <button
                  type="button"
                  onClick={() => handleSort("easeOfCreation")}
                  className="inline-flex items-center justify-end gap-1 hover:text-[#1D4ED8] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded"
                >
                  <span>Ease of creation</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" aria-hidden="true" />
                </button>
                <div className="text-[11px] font-normal text-[#4A6584] mt-0.5">
                  1–5
                </div>
              </th>
              <th
                scope="col"
                className="py-3 pl-3 pr-6 text-[12px] font-semibold text-right align-bottom w-[112px]"
              >
                <button
                  type="button"
                  onClick={() => handleSort("total")}
                  className="inline-flex items-center justify-end gap-1 hover:text-[#1D4ED8] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded"
                >
                  <span>Total</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" aria-hidden="true" />
                </button>
                <div className="text-[11px] font-normal text-[#4A6584] mt-0.5">
                  Out of 20
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D3E0EE]">
            {loading &&
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={index} className="animate-pulse">
                  <td className="py-4 pl-6 pr-3">
                    <div className="h-4 w-6 rounded bg-[#E2ECF5]" />
                  </td>
                  <td className="py-4 px-3">
                    <div className="h-4 w-3/5 rounded bg-[#E2ECF5]" />
                    <div className="h-3 w-4/5 rounded bg-[#EFF5FB] mt-2" />
                    <div className="h-3 w-2/5 rounded bg-[#EFF5FB] mt-1.5" />
                  </td>
                  <td className="py-4 px-3 text-right">
                    <div className="h-4 w-12 rounded bg-[#E2ECF5] ml-auto" />
                  </td>
                  <td className="py-4 px-3 text-right">
                    <div className="h-4 w-12 rounded bg-[#E2ECF5] ml-auto" />
                  </td>
                  <td className="py-4 px-3 text-right">
                    <div className="h-4 w-12 rounded bg-[#E2ECF5] ml-auto" />
                  </td>
                  <td className="py-4 px-3 text-right">
                    <div className="h-4 w-12 rounded bg-[#E2ECF5] ml-auto" />
                  </td>
                  <td className="py-4 pl-3 pr-6 text-right">
                    <div className="h-4 w-14 rounded bg-[#E2ECF5] ml-auto" />
                    <div className="h-1.5 w-16 rounded bg-[#EFF5FB] ml-auto mt-2" />
                  </td>
                </tr>
              ))}

            {!loading && ideas.length === 0 && !error && (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center">
                  <p className="text-[15px] font-medium text-[#0F1F38]">
                    No product ideas yet
                  </p>
                  <p className="text-[13px] text-[#4A6584] mt-1.5 max-w-md mx-auto leading-relaxed">
                    Fill in your skills, interests, past work, weekly hours, and budget, then click{" "}
                    <span className="font-medium text-[#1E3A8A]">Find my products</span>{" "}
                    to compare 5 scored ideas here.
                  </p>
                </td>
              </tr>
            )}

            {!loading &&
              sortedIdeas.map((idea) => {
                const isExpanded = expandedId === idea.id;
                const isTopRank = idea.rank === 1;
                const percent = Math.round((idea.total / 20) * 100);

                return (
                  <Fragment key={idea.id}>
                    <tr
                      className={`group transition-colors ${
                        isTopRank ? "bg-[#EFF6FF]/75" : "bg-white"
                      } hover:bg-[#F4F8FC]`}
                    >
                      <td className="py-4 pl-6 pr-3 align-top">
                        <span
                          className={`font-mono tabular-nums text-[14px] ${
                            isTopRank
                              ? "font-semibold text-[#1D4ED8]"
                              : "font-medium text-[#2E4766]"
                          }`}
                        >
                          #{idea.rank}
                        </span>
                      </td>
                      <td className="py-4 px-3 align-top">
                        <button
                          type="button"
                          onClick={() => toggleExpand(idea.id)}
                          aria-expanded={isExpanded}
                          className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[14px] font-semibold text-[#0F1F38] leading-snug group-hover:text-[#1D4ED8] transition-colors">
                              {idea.name}
                            </span>
                            <span className="text-[#4A6584] mt-0.5 shrink-0">
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="w-4 h-4" aria-hidden="true" />
                              )}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#4A6584] mt-1">
                            <span>{idea.format}</span>
                            <span aria-hidden="true">·</span>
                            <span>{idea.targetAudience}</span>
                          </div>
                          <p className="text-[13px] text-[#2E4766] mt-1.5 leading-relaxed">
                            {idea.summary}
                          </p>
                        </button>
                      </td>
                      <td className="py-4 px-3 align-top text-right">
                        <ScoreCell value={idea.scores.skillMatch} />
                      </td>
                      <td className="py-4 px-3 align-top text-right">
                        <ScoreCell value={idea.scores.likelyDemand} />
                      </td>
                      <td className="py-4 px-3 align-top text-right">
                        <ScoreCell value={idea.scores.competition} />
                      </td>
                      <td className="py-4 px-3 align-top text-right">
                        <ScoreCell value={idea.scores.easeOfCreation} />
                      </td>
                      <td className="py-4 pl-3 pr-6 align-top text-right">
                        <div className="inline-flex flex-col items-end">
                          <span
                            className={`font-mono tabular-nums text-[15px] font-semibold ${
                              isTopRank ? "text-[#1D4ED8]" : "text-[#0F1F38]"
                            }`}
                          >
                            {idea.total}
                            <span className="text-[12px] font-normal text-[#4A6584]">
                              /20
                            </span>
                          </span>
                          <div
                            className="w-16 h-1.5 bg-[#DCE8F4] rounded-full overflow-hidden mt-1.5"
                            aria-hidden="true"
                          >
                            <div
                              className="h-full bg-[#1D4ED8] rounded-full"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#F4F8FC]">
                        <td colSpan={7} className="pl-6 pr-6 py-4 sm:pl-[88px]">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[13px] leading-relaxed">
                            <div>
                              <p className="font-semibold text-[#0F1F38] mb-1">
                                Why it fits your profile
                              </p>
                              <p className="text-[#2E4766]">{idea.whyItFits}</p>
                            </div>
                            <div>
                              <p className="font-semibold text-[#0F1F38] mb-1">
                                What to verify before building
                              </p>
                              <p className="text-[#2E4766]">{idea.whatToVerify}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
          </tbody>
        </table>
      </div>

      {!loading && ideas.length > 0 && (
        <div className="px-6 py-3 border-t border-[#D3E0EE] bg-[#F4F8FC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[12px] text-[#4A6584]">
          <span>Click any row to see why it fits and how to verify demand and competition.</span>
          <span className="font-mono tabular-nums whitespace-nowrap">
            Ranked highest to lowest · Total = sum of 4 scores
          </span>
        </div>
      )}
    </section>
  );
}
