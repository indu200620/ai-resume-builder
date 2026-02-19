const { GoogleGenerativeAI } = require('@google/generative-ai');

const getGenAI = () => {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
        return null;
    }
    return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
};

// @desc    Enhance professional summary with AI
// @route   POST /api/ai/enhance-summary
const enhanceSummary = async (req, res) => {
    try {
        const genAI = getGenAI();
        if (!genAI) {
            return res.status(400).json({ message: 'Gemini API key not configured' });
        }

        const { summary, jobTitle } = req.body;
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = `You are an expert resume writer. Enhance the following professional summary to make it more compelling, ATS-friendly, and professional. Keep it concise (3-4 sentences max). The person's job title/role is: "${jobTitle || 'Professional'}".

Current summary: "${summary}"

Return ONLY the enhanced summary text, no quotes, no explanation, no formatting.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const enhanced = response.text().trim();

        res.json({ enhanced });
    } catch (error) {
        console.error('AI Summary Error:', error);
        res.status(500).json({ message: 'AI enhancement failed' });
    }
};

// @desc    Enhance experience description with AI
// @route   POST /api/ai/enhance-experience
const enhanceExperience = async (req, res) => {
    try {
        const genAI = getGenAI();
        if (!genAI) {
            return res.status(400).json({ message: 'Gemini API key not configured' });
        }

        const { description, position, company } = req.body;
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = `You are an expert resume writer. Enhance the following job description for a "${position}" role at "${company}". Make it more impactful with action verbs, quantified achievements where possible, and ATS-friendly keywords. Use bullet points (use • character). Keep it professional and concise.

Current description: "${description}"

Return ONLY the enhanced description, no quotes, no explanation. Use • for bullet points, one per line.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const enhanced = response.text().trim();

        res.json({ enhanced });
    } catch (error) {
        console.error('AI Experience Error:', error);
        res.status(500).json({ message: 'AI enhancement failed' });
    }
};

// @desc    Parse uploaded PDF resume with AI
// @route   POST /api/ai/parse-resume
const parseResume = async (req, res) => {
    try {
        const genAI = getGenAI();
        if (!genAI) {
            return res.status(400).json({ message: 'Gemini API key not configured' });
        }

        const { text } = req.body;
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = `You are a resume parser. Parse the following resume text and extract the information into a structured JSON format. Return ONLY valid JSON, no markdown formatting, no code blocks, no explanation.

The JSON structure should be:
{
  "personalInfo": {
    "fullName": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "portfolio": "",
    "jobTitle": ""
  },
  "summary": "",
  "experience": [
    {
      "company": "",
      "position": "",
      "startDate": "",
      "endDate": "",
      "current": false,
      "description": ""
    }
  ],
  "education": [
    {
      "institution": "",
      "degree": "",
      "field": "",
      "startDate": "",
      "endDate": "",
      "description": ""
    }
  ],
  "projects": [
    {
      "name": "",
      "description": "",
      "technologies": "",
      "link": ""
    }
  ],
  "skills": []
}

Resume text:
${text}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let parsed = response.text().trim();

        // Clean potential markdown code block wrapping
        parsed = parsed.replace(/```json\n?/g, '').replace(/```\n?/g, '');

        const resumeData = JSON.parse(parsed);
        res.json(resumeData);
    } catch (error) {
        console.error('AI Parse Error:', error);
        res.status(500).json({ message: 'AI resume parsing failed' });
    }
};

module.exports = { enhanceSummary, enhanceExperience, parseResume };
