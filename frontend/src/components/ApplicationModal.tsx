import React, { useState, useEffect } from 'react';
import type { Application } from '../services/applicationService';
import { useApplications } from '../contexts/ApplicationContext';
import { format } from 'date-fns';
import AIParser from './AIParser';

// Define the status type
type ApplicationStatus = 'Applied' | 'Phone Screen' | 'Interview' | 'Offer' | 'Rejected';

// Define the form data interface
interface FormData {
  company: string;
  role: string;
  status: ApplicationStatus;
  dateApplied: string;
  jdLink: string;
  notes: string;
  salaryRange: string;
  location: string;
}

interface ApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  application?: Application;
  mode: 'view' | 'edit' | 'create';
}

const ApplicationModal: React.FC<ApplicationModalProps> = ({ 
  isOpen, 
  onClose, 
  application, 
  mode: initialMode 
}) => {
  const [mode, setMode] = useState(initialMode);
  const [showAIParser, setShowAIParser] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  
  // Initialize with proper typing
  const [formData, setFormData] = useState<FormData>({
    company: '',
    role: '',
    status: 'Applied',
    dateApplied: format(new Date(), 'yyyy-MM-dd'),
    jdLink: '',
    notes: '',
    salaryRange: '',
    location: '',
  });
  
  const { addApplication, updateApplication, deleteApplication } = useApplications();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (application && mode !== 'create') {
      setFormData({
        company: application.company,
        role: application.role,
        status: application.status as ApplicationStatus,
        dateApplied: format(new Date(application.dateApplied), 'yyyy-MM-dd'),
        jdLink: application.jdLink || '',
        notes: application.notes || '',
        salaryRange: application.salaryRange || '',
        location: application.location || '',
      });
    } else if (mode === 'create') {
      setFormData({
        company: '',
        role: '',
        status: 'Applied',
        dateApplied: format(new Date(), 'yyyy-MM-dd'),
        jdLink: '',
        notes: '',
        salaryRange: '',
        location: '',
      });
      // Reset AI parser when switching to create mode
      setShowAIParser(false);
      setAiSuggestions([]);
    }
  }, [application, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // If there are AI suggestions, add them to notes
      const finalFormData = { ...formData };
      if (aiSuggestions.length > 0 && mode === 'create') {
        const suggestionsText = aiSuggestions.map(s => `• ${s}`).join('\n');
        finalFormData.notes = finalFormData.notes 
          ? `${finalFormData.notes}\n\n--- AI Resume Suggestions ---\n${suggestionsText}`
          : `--- AI Resume Suggestions ---\n${suggestionsText}`;
      }
      
      if (mode === 'create') {
        await addApplication(finalFormData);
      } else if (mode === 'edit' && application) {
        await updateApplication(application._id, finalFormData);
      }
      onClose();
    } catch (error) {
      console.error('Failed to save application:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      setLoading(true);
      try {
        if (application) {
          await deleteApplication(application._id);
          onClose();
        }
      } catch (error) {
        console.error('Failed to delete application:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleParseComplete = (parsedData: any) => {
    setFormData({
      ...formData,
      company: parsedData.company,
      role: parsedData.role,
      location: parsedData.location || formData.location,
      salaryRange: parsedData.salary || formData.salaryRange,
      notes: formData.notes 
        ? `${formData.notes}\n\n--- Skills from JD ---\nRequired: ${parsedData.requiredSkills.join(', ')}\nNice-to-have: ${parsedData.niceToHaveSkills.join(', ')}`
        : `--- Skills from JD ---\nRequired: ${parsedData.requiredSkills.join(', ')}\nNice-to-have: ${parsedData.niceToHaveSkills.join(', ')}`,
    });
    setShowAIParser(false);
  };

  const handleSuggestionsGenerated = (suggestions: string[]) => {
    setAiSuggestions(suggestions);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">
            {mode === 'create' && 'Add Application'}
            {mode === 'edit' && 'Edit Application'}
            {mode === 'view' && 'Application Details'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        {mode === 'view' ? (
          // View Mode
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Company</label>
              <p className="mt-1 text-lg font-semibold">{application?.company}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Role</label>
              <p className="mt-1">{application?.role}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <p className="mt-1">
                <span className="inline-block px-2 py-1 rounded-full text-xs bg-gray-100">
                  {application?.status}
                </span>
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Date Applied</label>
              <p className="mt-1">{format(new Date(application?.dateApplied || ''), 'MMMM d, yyyy')}</p>
            </div>
            
            {application?.location && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Location</label>
                <p className="mt-1">{application.location}</p>
              </div>
            )}
            
            {application?.salaryRange && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Salary Range</label>
                <p className="mt-1">{application.salaryRange}</p>
              </div>
            )}
            
            {application?.jdLink && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Job Description Link</label>
                <a href={application.jdLink} target="_blank" rel="noopener noreferrer" 
                   className="mt-1 text-blue-600 hover:underline">
                  View JD
                </a>
              </div>
            )}
            
            {application?.notes && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Notes</label>
                <p className="mt-1 whitespace-pre-wrap text-sm">{application.notes}</p>
              </div>
            )}
            
            <div className="flex space-x-3 pt-4">
              <button
                onClick={() => setMode('edit')}
                className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
              >
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        ) : (
          // Create/Edit Mode
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* AI Parser Toggle Button */}
            {mode === 'create' && (
              <div className="mb-2">
                <button
                  type="button"
                  onClick={() => setShowAIParser(!showAIParser)}
                  className="w-full py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-md hover:from-purple-600 hover:to-blue-600 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <span>🤖</span>
                  {showAIParser ? 'Hide AI Parser' : 'Parse Job Description with AI'}
                </button>
              </div>
            )}

            {/* AI Parser Component */}
            {showAIParser && mode === 'create' && (
              <div className="mb-4 border border-purple-200 rounded-lg p-4 bg-purple-50">
                <AIParser
                  onParseComplete={handleParseComplete}
                  onSuggestionsGenerated={handleSuggestionsGenerated}
                />
              </div>
            )}

            {/* Show AI Suggestions Summary */}
            {aiSuggestions.length > 0 && mode === 'create' && (
              <div className="bg-green-50 border border-green-200 rounded-md p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-green-600">✨</span>
                  <span className="text-sm font-medium text-green-800">AI Resume Suggestions Ready</span>
                </div>
                <p className="text-xs text-green-700">
                  {aiSuggestions.length} tailored suggestions will be added to your notes
                </p>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company *
              </label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Google, Microsoft, Startup"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role *
              </label>
              <input
                type="text"
                required
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Senior Frontend Engineer"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as ApplicationStatus })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Applied">Applied</option>
                <option value="Phone Screen">Phone Screen</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date Applied
              </label>
              <input
                type="date"
                value={formData.dateApplied}
                onChange={(e) => setFormData({ ...formData, dateApplied: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., San Francisco, CA (Remote)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Salary Range
              </label>
              <input
                type="text"
                value={formData.salaryRange}
                onChange={(e) => setFormData({ ...formData, salaryRange: e.target.value })}
                placeholder="e.g., $100k - $120k"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job Description Link
              </label>
              <input
                type="url"
                value={formData.jdLink}
                onChange={(e) => setFormData({ ...formData, jdLink: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={4}
                placeholder="Add any notes about this application..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
              {mode === 'edit' && (
                <button
                  type="button"
                  onClick={() => setMode('view')}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
              )}
              {mode === 'create' && (
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ApplicationModal;