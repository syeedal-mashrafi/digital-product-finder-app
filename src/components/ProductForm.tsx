import type { FormEvent } from "react";
import { Loader2, RotateCcw } from "lucide-react";
import type { ProductFinderInput } from "../types";

interface ProductFormProps {
  values: ProductFinderInput;
  onChange: (next: ProductFinderInput) => void;
  onSubmit: () => void;
  onReset: () => void;
  loading: boolean;
  validationError: string | null;
  hasData: boolean;
}

export function ProductForm({
  values,
  onChange,
  onSubmit,
  onReset,
  loading,
  validationError,
  hasData,
}: ProductFormProps) {
  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!loading) {
      onSubmit();
    }
  };

  const updateField = <K extends keyof ProductFinderInput>(
    field: K,
    value: ProductFinderInput[K],
  ) => {
    onChange({ ...values, [field]: value });
  };

  const hasText =
    values.skills.trim().length > 0 ||
    values.interests.trim().length > 0 ||
    values.pastWork.trim().length > 0;

  return (
    <form
      onSubmit={handleFormSubmit}
      className="bg-white border border-[#D3E0EE] rounded-xl p-6 flex flex-col gap-5"
      noValidate
    >
      <div className="flex items-baseline justify-between gap-4 border-b border-[#D3E0EE] pb-4">
        <div>
          <h2 className="text-[18px] font-semibold tracking-tight text-[#0F1F38]">
            Your profile
          </h2>
          <p className="text-[13px] text-[#4A6584] mt-0.5 leading-snug">
            Tell us what you know, enjoy, and can commit.
          </p>
        </div>
        {(hasText || hasData) && (
          <button
            type="button"
            onClick={onReset}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#4A6584] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded px-1.5 py-1"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="skills"
            className="block text-[13px] font-medium text-[#0F1F38] mb-1.5"
          >
            Skills
          </label>
          <textarea
            id="skills"
            name="skills"
            rows={3}
            maxLength={1500}
            value={values.skills}
            onChange={(e) => updateField("skills", e.target.value)}
            placeholder="e.g., Excel modeling, Figma UI design, technical writing, Notion workflows, Python automation"
            className="w-full rounded-lg border border-[#B8CCE0] bg-white px-3 py-2.5 text-[14px] text-[#0F1F38] placeholder:text-[#6B84A3] leading-relaxed focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 transition-colors resize-y"
          />
        </div>

        <div>
          <label
            htmlFor="interests"
            className="block text-[13px] font-medium text-[#0F1F38] mb-1.5"
          >
            Interests
          </label>
          <textarea
            id="interests"
            name="interests"
            rows={2}
            maxLength={1500}
            value={values.interests}
            onChange={(e) => updateField("interests", e.target.value)}
            placeholder="e.g., personal finance, freelance systems, home cooking, indie software, interior planning"
            className="w-full rounded-lg border border-[#B8CCE0] bg-white px-3 py-2.5 text-[14px] text-[#0F1F38] placeholder:text-[#6B84A3] leading-relaxed focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 transition-colors resize-y"
          />
        </div>

        <div>
          <label
            htmlFor="pastWork"
            className="block text-[13px] font-medium text-[#0F1F38] mb-1.5"
          >
            Past work
          </label>
          <textarea
            id="pastWork"
            name="pastWork"
            rows={3}
            maxLength={1500}
            value={values.pastWork}
            onChange={(e) => updateField("pastWork", e.target.value)}
            placeholder="e.g., Built onboarding playbooks for SaaS clients, ran a small Etsy shop, managed project budgets for agencies"
            className="w-full rounded-lg border border-[#B8CCE0] bg-white px-3 py-2.5 text-[14px] text-[#0F1F38] placeholder:text-[#6B84A3] leading-relaxed focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 transition-colors resize-y"
          />
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="hoursPerWeek"
              className="block text-[13px] font-medium text-[#0F1F38] mb-1.5"
            >
              Hours per week
            </label>
            <input
              id="hoursPerWeek"
              name="hoursPerWeek"
              type="number"
              min={1}
              max={100}
              step={1}
              value={Number.isNaN(values.hoursPerWeek) ? "" : values.hoursPerWeek}
              onChange={(e) => {
                const val = e.target.value === "" ? Number.NaN : Number(e.target.value);
                updateField("hoursPerWeek", val);
              }}
              placeholder="8"
              className="w-full rounded-lg border border-[#B8CCE0] bg-white px-3 py-2 text-[14px] font-mono tabular-nums text-[#0F1F38] placeholder:text-[#6B84A3] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="budget"
              className="block text-[13px] font-medium text-[#0F1F38] mb-1.5"
            >
              Budget (USD)
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] font-mono text-[#4A6584]"
              >
                $
              </span>
              <input
                id="budget"
                name="budget"
                type="number"
                min={0}
                max={1000000}
                step={10}
                value={Number.isNaN(values.budget) ? "" : values.budget}
                onChange={(e) => {
                  const val = e.target.value === "" ? Number.NaN : Number(e.target.value);
                  updateField("budget", val);
                }}
                placeholder="100"
                className="w-full rounded-lg border border-[#B8CCE0] bg-white pl-7 pr-3 py-2 text-[14px] font-mono tabular-nums text-[#0F1F38] placeholder:text-[#6B84A3] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 transition-colors"
              />
            </div>
          </div>
        </div>
      </div>

      {validationError && (
        <p
          role="alert"
          className="text-[13px] text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2 leading-snug"
        >
          {validationError}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] active:bg-[#1E3A8A] text-white font-medium text-[14px] px-5 py-2.5 min-h-[44px] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Scoring 5 ideas…</span>
          </>
        ) : (
          <span>Find my products</span>
        )}
      </button>

      <p className="text-[12px] text-[#4A6584] leading-relaxed">
        Uses a free text model to suggest and score 5 ideas. No images are generated.
      </p>
    </form>
  );
}
