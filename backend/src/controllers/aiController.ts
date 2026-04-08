import { Request, Response } from 'express';
import { parseJobDescription, generateResumeSuggestions } from '../services/aiService';

export const parseJob = async (req: Request, res: Response) => {
  try {
    const { jobDescription } = req.body;
    
    if (!jobDescription || jobDescription.trim().length < 50) {
      return res.status(400).json({ 
        message: 'Please provide a valid job description (minimum 50 characters)' 
      });
    }

    console.log('Parsing job description...');
    const parsedData = await parseJobDescription(jobDescription);
    
    res.json({
      success: true,
      data: parsedData
    });
  } catch (error) {
    console.error('Parse job error:', error);
    res.status(500).json({ 
      message: error instanceof Error ? error.message : 'Failed to parse job description' 
    });
  }
};

export const generateSuggestions = async (req: Request, res: Response) => {
  try {
    const { jobDescription, role, company } = req.body;
    
    if (!jobDescription || jobDescription.trim().length < 50) {
      return res.status(400).json({ 
        message: 'Please provide a valid job description' 
      });
    }

    console.log('Generating resume suggestions...');
    const suggestions = await generateResumeSuggestions(jobDescription, role, company);
    
    res.json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    console.error('Generate suggestions error:', error);
    res.status(500).json({ 
      message: error instanceof Error ? error.message : 'Failed to generate suggestions' 
    });
  }
};