import OpenAI from 'openai';
import dotenv from 'dotenv'

dotenv.config()

const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
   baseURL: "https://api.groq.com/openai/v1", 
});

export interface ParsedJobData {
  company: string;
  role: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  seniority: string;
  location: string;
  salary?: string;
}

export interface ResumeSuggestion {
  bulletPoints: string[];
}

// Parse job description using AI
export const parseJobDescription = async (jobDescription: string): Promise<ParsedJobData> => {
  try {
    const prompt = `
      Parse the following job description and extract key information.
      Return ONLY a JSON object with this exact structure:
      {
        "company": "company name",
        "role": "job title/role",
        "requiredSkills": ["skill1", "skill2", "skill3"],
        "niceToHaveSkills": ["skill1", "skill2"],
        "seniority": "entry/junior/mid/senior/lead",
        "location": "location (city, state, or remote)",
        "salary": "salary range if mentioned, otherwise empty string"
      }
      
      Job Description:
      ${jobDescription}
      
      Rules:
      - If company name is not found, use "Unknown Company"
      - Extract 3-5 most important required skills
      - Extract 2-3 nice-to-have skills if mentioned
      - Return ONLY valid JSON, no other text
    `;

    const completion = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are a job description parser. Extract information accurately and return only JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3, // Lower temperature for more consistent results
      response_format: { type: "json_object" }
    });

    const response = completion.choices[0].message.content;
    if (!response) {
      throw new Error("No response from OpenAI");
    }

    const parsedData = JSON.parse(response) as ParsedJobData;
    return parsedData;
  } catch (error) {
    console.error("AI Parse Error:", error);
    throw new Error("Failed to parse job description. Please try again.");
  }
};

// Generate resume suggestions based on job description
export const generateResumeSuggestions = async (
  jobDescription: string,
  role: string,
  company: string
): Promise<ResumeSuggestion> => {
  try {
    const prompt = `
      Based on this job description for ${role} at ${company}, 
      generate 3-5 specific, actionable resume bullet points tailored for this role.
      
      Job Description:
      ${jobDescription}
      
      Rules:
      - Each bullet point should be specific, measurable, and achievement-oriented
      - Focus on skills and technologies mentioned in the JD
      - Use action verbs (Developed, Implemented, Led, Optimized, etc.)
      - Include metrics or results where possible
      - Make them realistic for someone applying to this role
      - Return as JSON: { "bulletPoints": ["point1", "point2", ...] }
      
      Example format:
      {
        "bulletPoints": [
          "Developed React components serving 100K+ daily users",
          "Optimized database queries reducing load time by 40%"
        ]
      }
    `;

    const completion = await openai.chat.completions.create({
       model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are a career coach generating tailored resume bullet points. Return only JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7, // Higher temperature for creativity
      response_format: { type: "json_object" }
    });

    const response = completion.choices[0].message.content;
    if (!response) {
      throw new Error("No response from OpenAI");
    }

    const suggestions = JSON.parse(response) as ResumeSuggestion;
    return suggestions;
  } catch (error) {
    console.error("AI Suggestion Error:", error);
    throw new Error("Failed to generate resume suggestions. Please try again.");
  }
};