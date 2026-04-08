import React, { useState } from 'react';
import type { ParsedJobData } from '../services/aiService';
import { aiAPI} from '../services/aiService';

interface AIParserProps {
  onParseComplete: (data: ParsedJobData) => void;
  onSuggestionsGenerated: (suggestions: string[]) => void;
}

const AIParser: React.FC<AIParserProps> = ({ onParseComplete, onSuggestionsGenerated }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<ParsedJobData | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleParse = async () => {
    if (!jobDescription.trim()) {
      setError('Please paste a job description');
      return;
    }

    if (jobDescription.length < 50) {
      setError('Job description is too short. Please paste the full description.');
      return;
    }

    setIsParsing(true);
    setError(null);
    
    try {
      const response = await aiAPI.parseJobDescription(jobDescription);
      const data = response.data.data;
      setParsedData(data);
      onParseComplete(data);
      
      // Auto-generate suggestions after parsing
      await handleGenerateSuggestions(data.role, data.company);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to parse job description');
    } finally {
      setIsParsing(false);
    }
  };

  const handleGenerateSuggestions = async (role?: string, company?: string) => {
    if (!jobDescription.trim()) {
      setError('Please provide a job description first');
      return;
    }

    setIsGeneratingSuggestions(true);
    setError(null);
    
    try {
      const response = await aiAPI.generateResumeSuggestions(
        jobDescription,
        role || parsedData?.role || '',
        company || parsedData?.company || ''
      );
      const bulletPoints = response.data.data.bulletPoints;
      setSuggestions(bulletPoints);
      onSuggestionsGenerated(bulletPoints);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate suggestions');
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      {/* Job Description Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Paste Job Description
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          rows={8}
          placeholder="Paste the full job description here..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
        />
        <p className="mt-1 text-xs text-gray-500">
          Minimum 50 characters for best results
        </p>
      </div>

      {/* Parse Button */}
      <button
        onClick={handleParse}
        disabled={isParsing}
        className="w-full py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-md hover:from-purple-600 hover:to-blue-600 disabled:opacity-50 transition-all"
      >
        {isParsing ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
            </svg>
            🤖 AI is parsing...
          </span>
        ) : (
          '🤖 Parse with AI'
        )}
      </button>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Parsed Results */}
      {parsedData && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4">
          <h4 className="font-semibold text-green-900 mb-3">✅ AI Extracted Information</h4>
          <div className="space-y-2 text-sm">
            <div><span className="font-medium">Company:</span> {parsedData.company}</div>
            <div><span className="font-medium">Role:</span> {parsedData.role}</div>
            <div><span className="font-medium">Seniority:</span> {parsedData.seniority}</div>
            <div><span className="font-medium">Location:</span> {parsedData.location}</div>
            {parsedData.salary && <div><span className="font-medium">Salary:</span> {parsedData.salary}</div>}
            <div>
              <span className="font-medium">Required Skills:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {parsedData.requiredSkills.map((skill, i) => (
                  <span key={i} className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            {parsedData.niceToHaveSkills.length > 0 && (
              <div>
                <span className="font-medium">Nice-to-have Skills:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {parsedData.niceToHaveSkills.map((skill, i) => (
                    <span key={i} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Resume Suggestions */}
      {(suggestions.length > 0 || isGeneratingSuggestions) && (
        <div className="bg-purple-50 border border-purple-200 rounded-md p-4">
          <h4 className="font-semibold text-purple-900 mb-3">📝 AI Resume Suggestions</h4>
          
          {isGeneratingSuggestions ? (
            <div className="text-center py-4">
              <div className="animate-spin text-3xl mb-2">🤖</div>
              <p className="text-purple-700">Generating tailored suggestions...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {suggestions.map((suggestion, index) => (
                <div key={index} className="bg-white rounded p-3 border border-purple-200">
                  <p className="text-sm text-gray-800 mb-2">• {suggestion}</p>
                  <button
                    onClick={() => copyToClipboard(suggestion)}
                    className="text-xs text-purple-600 hover:text-purple-700 font-medium"
                  >
                    📋 Copy to clipboard
                  </button>
                </div>
              ))}
              <p className="text-xs text-purple-600 mt-2">
                ✨ These suggestions are tailored specifically for this role
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AIParser;