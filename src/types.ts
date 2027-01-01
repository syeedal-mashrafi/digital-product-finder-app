export interface ProductFinderInput {
  skills: string;
  interests: string;
  pastWork: string;
  hoursPerWeek: number;
  budget: number;
}

export interface ProductIdea {
  id: string;
  rank: number;
  name: string;
  format: string;
  targetAudience: string;
  summary: string;
  whyItFits: string;
  whatToVerify: string;
  firstSteps?: string[];
  scores: {
    skillMatch: number;
    likelyDemand: number;
    competition: number;
    easeOfCreation: number;
  };
  total: number;
}

export interface FindProductsResponse {
  ideas: ProductIdea[];
  generatedAt: string;
}
