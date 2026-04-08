import api from './api';

export interface Application {
  _id: string;
  company: string;
  role: string;
  status: 'Applied' | 'Phone Screen' | 'Interview' | 'Offer' | 'Rejected';
  dateApplied: string;
  jdLink?: string;
  notes?: string;
  salaryRange?: string;
  location?: string;
  skills?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateApplicationInput {
  company: string;
  role: string;
  status?: string;
  dateApplied?: string;
  jdLink?: string;
  notes?: string;
  salaryRange?: string;
  location?: string;
  skills?: string[];
}

export const applicationAPI = {
  getAll: () => api.get<Application[]>('/applications'),
  getById: (id: string) => api.get<Application>(`/applications/${id}`),
  create: (data: CreateApplicationInput) => api.post<Application>('/applications', data),
  update: (id: string, data: Partial<CreateApplicationInput>) => 
    api.put<Application>(`/applications/${id}`, data),
  delete: (id: string) => api.delete(`/applications/${id}`),
  updateStatus: (id: string, status: string) => 
    api.patch<Application>(`/applications/${id}/status`, { status }),
};