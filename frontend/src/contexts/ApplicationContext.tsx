import React, { createContext, useContext, useState, useEffect } from 'react';
import { applicationAPI, type Application, type CreateApplicationInput } from '../services/applicationService';

interface ApplicationContextType {
  applications: Application[];
  loading: boolean;
  error: string | null;
  fetchApplications: () => Promise<void>;
  addApplication: (data: CreateApplicationInput) => Promise<void>;
  updateApplication: (id: string, data: Partial<CreateApplicationInput>) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
  updateStatus: (id: string, status: Application['status']) => Promise<void>;
}

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

export const useApplications = () => {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error('useApplications must be used within ApplicationProvider');
  }
  return context;
};

export const ApplicationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationAPI.getAll();
      setApplications(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const addApplication = async (data: CreateApplicationInput) => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationAPI.create(data);
      setApplications(prev => [response.data, ...prev]);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add application');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateApplication = async (id: string, data: Partial<CreateApplicationInput>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationAPI.update(id, data);
      setApplications(prev => prev.map(app => app._id === id ? response.data : app));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update application');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteApplication = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await applicationAPI.delete(id);
      setApplications(prev => prev.filter(app => app._id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete application');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: Application['status']) => {
    try {
      const response = await applicationAPI.updateStatus(id, status);
      setApplications(prev => prev.map(app => app._id === id ? response.data : app));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update status');
      throw err;
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  return (
    <ApplicationContext.Provider
      value={{
        applications,
        loading,
        error,
        fetchApplications,
        addApplication,
        updateApplication,
        deleteApplication,
        updateStatus,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
};