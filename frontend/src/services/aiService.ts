import api from './api';

export interface ParsedJobData {
  company: string;
  role: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  seniority: string;
  location: string;
  salary?: string;
}

export interface ResumeSuggestions {
  bulletPoints: string[];
}

export const aiAPI = {
  parseJobDescription: (jobDescription: string) => 
    api.post<{ success: boolean; data: ParsedJobData }>('/ai/parse', { jobDescription }),
  
  generateResumeSuggestions: (jobDescription: string, role: string, company: string) =>
    api.post<{ success: boolean; data: ResumeSuggestions }>('/ai/suggestions', { 
      jobDescription, 
      role, 
      company 
    }),
};