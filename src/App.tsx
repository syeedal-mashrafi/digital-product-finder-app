import { useEffect, useState } from "react";
import { ProductForm } from "./components/ProductForm";
import { RankedTable } from "./components/RankedTable";
import { TopPick } from "./components/TopPick";
import type {
  FindProductsResponse,
  ProductFinderInput,
  ProductIdea,
} from "./types";

const STORAGE_KEY = "digital_product_finder_v1";

const DEFAULT_FORM: ProductFinderInput = {
  skills: "",
  interests: "",
  pastWork: "",
  hoursPerWeek: 8,
  budget: 100,
};

interface SavedState {
  form: ProductFinderInput;
  ideas: ProductIdea[];
  generatedAt: string | null;
}

function loadSavedState(): SavedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    if (!parsed || typeof parsed !== "object") return null;

    const form = parsed.form
      ? {
          skills: typeof parsed.form.skills === "string" ? parsed.form.skills : "",
          interests:
            typeof parsed.form.interests === "string" ? parsed.form.interests : "",
          pastWork:
            typeof parsed.form.pastWork === "string" ? parsed.form.pastWork : "",
          hoursPerWeek:
            typeof parsed.form.hoursPerWeek === "number" &&
            Number.isFinite(parsed.form.hoursPerWeek)
              ? parsed.form.hoursPerWeek
              : 8,
          budget:
            typeof parsed.form.budget === "number" &&
            Number.isFinite(parsed.form.budget)
              ? parsed.form.budget
              : 100,
        }
      : DEFAULT_FORM;

    const ideas = Array.isArray(parsed.ideas) ? parsed.ideas : [];
    const generatedAt =
      typeof parsed.generatedAt === "string" ? parsed.generatedAt : null;

    return { form, ideas, generatedAt };
  } catch {
    return null;
  }
}

export default function App() {
  const [formValues, setFormValues] = useState<ProductFinderInput>(() => {
    return loadSavedState()?.form ?? DEFAULT_FORM;
  });
  const [ideas, setIdeas] = useState<ProductIdea[]>(() => {
    return loadSavedState()?.ideas ?? [];
  });
  const [generatedAt, setGeneratedAt] = useState<string | null>(() => {
    return loadSavedState()?.generatedAt ?? null;
  });
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: SavedState = {
        form: formValues,
        ideas,
        generatedAt,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }, [formValues, ideas, generatedAt]);

  const validateInputs = (values: ProductFinderInput): string | null => {
    if (
      !values.skills.trim() &&
      !values.interests.trim() &&
      !values.pastWork.trim()
    ) {
      return "Enter at least one skill, interest, or past work item to get tailored ideas.";
    }
    if (
      !Number.isFinite(values.hoursPerWeek) ||
      values.hoursPerWeek < 1 ||
      values.hoursPerWeek > 100
    ) {
      return "Hours per week must be between 1 and 100.";
    }
    if (
      !Number.isFinite(values.budget) ||
      values.budget < 0 ||
      values.budget > 1_000_000
    ) {
      return "Budget must be between $0 and $1,000,000.";
    }
    return null;
  };

  const handleFindProducts = async () => {
    const errorMsg = validateInputs(formValues);
    if (errorMsg) {
      setValidationError(errorMsg);
      return;
    }

    setValidationError(null);
    setApiError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/find-products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skills: formValues.skills.trim(),
          interests: formValues.interests.trim(),
          pastWork: formValues.pastWork.trim(),
          hoursPerWeek: Math.round(formValues.hoursPerWeek),
          budget: Math.round(formValues.budget),
        }),
      });

      const data = (await response.json()) as Partial<FindProductsResponse> & {
        error?: string;
      };

      if (!response.ok) {
        setApiError(
          data.error ||
            "Could not generate digital product ideas right now. Please try again.",
        );
        return;
      }

      if (!Array.isArray(data.ideas) || data.ideas.length === 0) {
        setApiError("No ideas were returned. Please try again.");
        return;
      }

      const verified = data.ideas
        .map((idea) => {
          const total =
            idea.scores.skillMatch +
            idea.scores.likelyDemand +
            idea.scores.competition +
            idea.scores.easeOfCreation;
          return { ...idea, total };
        })
        .sort((a, b) => {
          if (b.total !== a.total) return b.total - a.total;
          if (b.scores.skillMatch !== a.scores.skillMatch) {
            return b.scores.skillMatch - a.scores.skillMatch;
          }
          return b.scores.easeOfCreation - a.scores.easeOfCreation;
        })
        .map((idea, idx) => ({ ...idea, rank: idx + 1 }));

      setIdeas(verified);
      setGeneratedAt(data.generatedAt ?? new Date().toISOString());
    } catch {
      setApiError(
        "Unable to reach the server. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormValues(DEFAULT_FORM);
    setIdeas([]);
    setGeneratedAt(null);
    setValidationError(null);
    setApiError(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0F1F38] flex flex-col">
      <header className="bg-white border-b border-[#D3E0EE]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          <h1 className="text-[19px] font-bold tracking-tight text-[#1E3A8A] whitespace-nowrap shrink-0">
            Digital Product Finder
          </h1>
        </div>
      </header>

      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
          <ProductForm
            values={formValues}
            onChange={(next) => {
              setFormValues(next);
              if (validationError) setValidationError(null);
            }}
            onSubmit={handleFindProducts}
            onReset={handleReset}
            loading={loading}
            validationError={validationError}
            hasData={ideas.length > 0}
          />

          <div className="flex flex-col gap-6 min-w-0">
            <RankedTable
              ideas={ideas}
              loading={loading}
              error={apiError}
              onRetry={handleFindProducts}
              generatedAt={generatedAt}
            />
            <TopPick ideas={ideas} loading={loading} />
          </div>
        </div>
      </main>
    </div>
  );
}
