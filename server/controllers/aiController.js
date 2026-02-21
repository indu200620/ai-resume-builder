const { GoogleGenerativeAI } = require('@google/generative-ai');

const getGenAI = () => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return null;
  }
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
};

// ── Local enhancement fallback (no AI needed) ──
function enhanceSummaryLocal(summary, jobTitle) {
  const title = jobTitle || 'professional';
  const sentences = summary.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
  if (sentences.length === 0) return `Results-driven ${title} with a proven track record of delivering high-quality outcomes. Passionate about leveraging cutting-edge technologies and best practices to drive innovation and business growth.`;

  // Strengthen weak openings
  let enhanced = sentences.map(s => {
    s = s.replace(/^I am/i, 'Accomplished ' + title);
    s = s.replace(/^I have/i, 'Brings');
    s = s.replace(/^I /i, 'Demonstrated ability to ');
    s = s.replace(/good at/i, 'proficient in');
    s = s.replace(/worked on/i, 'spearheaded');
    s = s.replace(/helped/i, 'drove');
    s = s.replace(/responsible for/i, 'led');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }).join('. ') + '.';

  if (!enhanced.toLowerCase().includes(title.toLowerCase())) {
    enhanced = `Results-driven ${title} — ${enhanced}`;
  }
  return enhanced;
}

function enhanceExperienceLocal(description, position, company) {
  if (!description || description.trim().length < 10) {
    return `• Led key initiatives as ${position || 'team member'} at ${company || 'the organization'}, driving measurable results\n• Collaborated with cross-functional teams to deliver projects on time and within budget\n• Implemented process improvements that enhanced team productivity and code quality`;
  }

  const lines = description.split(/[\n•\-\*]+/).map(s => s.trim()).filter(s => s.length > 5);
  const actionVerbs = ['Spearheaded', 'Engineered', 'Architected', 'Orchestrated', 'Optimized', 'Streamlined', 'Implemented', 'Drove', 'Delivered', 'Championed'];

  const enhanced = lines.map((line, i) => {
    line = line.replace(/^(I |We |My )/i, '');
    line = line.replace(/^(worked on|helped|was responsible for|did|made)\s/i, '');
    const verb = actionVerbs[i % actionVerbs.length];
    const first = line.charAt(0).toLowerCase() + line.slice(1);
    return `• ${verb} ${first}`;
  });

  return enhanced.join('\n');
}

// @desc    Enhance professional summary with AI
// @route   POST /api/ai/enhance-summary
const enhanceSummary = async (req, res) => {
  const { summary, jobTitle } = req.body;

  try {
    const genAI = getGenAI();
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const prompt = `You are an expert resume writer. Enhance the following professional summary to make it more compelling, ATS-friendly, and professional. Keep it concise (3-4 sentences max). The person's job title/role is: "${jobTitle || 'Professional'}".

Current summary: "${summary}"

Return ONLY the enhanced summary text, no quotes, no explanation, no formatting.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const enhanced = response.text().trim();
      return res.json({ enhanced });
    }
  } catch (error) {
    console.error('Gemini API failed, using local fallback:', error.message);
  }

  // Local fallback
  const enhanced = enhanceSummaryLocal(summary, jobTitle);
  res.json({ enhanced });
};

// @desc    Enhance experience description with AI
// @route   POST /api/ai/enhance-experience
const enhanceExperience = async (req, res) => {
  const { description, position, company } = req.body;

  try {
    const genAI = getGenAI();
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const prompt = `You are an expert resume writer. Enhance the following job description for a "${position}" role at "${company}". Make it more impactful with action verbs, quantified achievements where possible, and ATS-friendly keywords. Use bullet points (use • character). Keep it professional and concise.

Current description: "${description}"

Return ONLY the enhanced description, no quotes, no explanation. Use • for bullet points, one per line.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const enhanced = response.text().trim();
      return res.json({ enhanced });
    }
  } catch (error) {
    console.error('Gemini API failed, using local fallback:', error.message);
  }

  // Local fallback
  const enhanced = enhanceExperienceLocal(description, position, company);
  res.json({ enhanced });
};

// ── Regex-based fallback parser (no AI required) ──
function parseResumeWithRegex(text) {
  const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean);
  const result = {
    personalInfo: { fullName: '', email: '', phone: '', location: '', linkedin: '', portfolio: '', jobTitle: '' },
    summary: '',
    experience: [],
    education: [],
    projects: [],
    skills: [],
  };

  // Extract email
  const emailMatch = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  if (emailMatch) result.personalInfo.email = emailMatch[0];

  // Extract phone
  const phoneMatch = text.match(/(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}/);
  if (phoneMatch) result.personalInfo.phone = phoneMatch[0].trim();

  // Extract LinkedIn
  const linkedinMatch = text.match(/(?:linkedin\.com\/in\/[\w-]+|linkedin\.com\/[\w-]+)/i);
  if (linkedinMatch) result.personalInfo.linkedin = linkedinMatch[0];

  // Extract portfolio/website
  const urlMatch = text.match(/(?:https?:\/\/)?(?:www\.)?(?!linkedin)[\w-]+\.(?:com|dev|io|org|net|me)(?:\/[\w-]*)?/i);
  if (urlMatch && !urlMatch[0].includes('linkedin')) result.personalInfo.portfolio = urlMatch[0];

  // Extract name (usually one of the first non-empty lines, not an email/phone/url)
  for (const line of lines.slice(0, 5)) {
    if (line.match(/[@.\/]/) || line.match(/^\+?\d/) || line.length > 60 || line.length < 2) continue;
    if (line.match(/resume|curriculum|vitae|cv/i)) continue;
    // Likely a name: 2-4 words, capitalized
    if (line.split(/\s+/).length <= 5 && line.match(/^[A-Z]/)) {
      result.personalInfo.fullName = line;
      break;
    }
  }

  // Section detection
  const sectionHeaders = {
    summary: /^(?:summary|profile|about|objective|professional\s*summary|career\s*objective)/i,
    experience: /^(?:experience|work\s*experience|employment|professional\s*experience|work\s*history)/i,
    education: /^(?:education|academic|qualification|academics)/i,
    skills: /^(?:skills|technical\s*skills|core\s*skills|competencies|technologies|tools)/i,
    projects: /^(?:projects|personal\s*projects|key\s*projects|notable\s*projects)/i,
  };

  let currentSection = null;
  let sectionContent = {};

  for (const line of lines) {
    let foundHeader = false;
    for (const [section, regex] of Object.entries(sectionHeaders)) {
      if (regex.test(line) && line.length < 50) {
        currentSection = section;
        sectionContent[section] = sectionContent[section] || [];
        foundHeader = true;
        break;
      }
    }
    if (!foundHeader && currentSection) {
      sectionContent[currentSection] = sectionContent[currentSection] || [];
      sectionContent[currentSection].push(line);
    }
  }

  // Parse summary
  if (sectionContent.summary) {
    result.summary = sectionContent.summary.join(' ').substring(0, 1000);
  }

  // Parse skills
  if (sectionContent.skills) {
    const skillText = sectionContent.skills.join(' ');
    // Split by common delimiters
    const skills = skillText.split(/[,|•·\-;]/)
      .map(s => s.trim())
      .filter(s => s.length > 1 && s.length < 40 && !s.match(/^\d+$/));
    result.skills = [...new Set(skills)].slice(0, 30);
  }

  // Parse experience entries
  if (sectionContent.experience) {
    const expLines = sectionContent.experience;
    let currentExp = null;

    for (const line of expLines) {
      // Detect date patterns (e.g. "Jan 2022 - Present", "2020-2023")
      const datePattern = /(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{2,4}\s*[-–—to]+\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|present|current)[a-z]*\.?\s*\d{0,4}|\d{4}\s*[-–—to]+\s*(?:\d{4}|present|current)/i;
      const dateMatch = line.match(datePattern);

      if (dateMatch || (line.length < 60 && !line.startsWith('•') && !line.startsWith('-') && !line.startsWith('·'))) {
        // Could be a position/company line
        if (currentExp && (currentExp.position || currentExp.company)) {
          result.experience.push(currentExp);
        }
        if (!currentExp || (currentExp.position || currentExp.company)) {
          currentExp = { company: '', position: '', startDate: '', endDate: '', current: false, description: '' };
        }

        if (dateMatch) {
          const dateParts = dateMatch[0].split(/[-–—]|to/i).map(d => d.trim());
          currentExp.startDate = dateParts[0] || '';
          currentExp.endDate = dateParts[1] || '';
          if (/present|current/i.test(currentExp.endDate)) currentExp.current = true;
          // The rest of the line might be position or company
          const rest = line.replace(dateMatch[0], '').trim();
          if (rest) {
            if (!currentExp.position) currentExp.position = rest;
            else if (!currentExp.company) currentExp.company = rest;
          }
        } else {
          // Position or company line
          if (!currentExp.position) currentExp.position = line;
          else if (!currentExp.company) currentExp.company = line;
        }
      } else if (currentExp) {
        // Description line
        currentExp.description += (currentExp.description ? '\n' : '') + line;
      }
    }
    if (currentExp && (currentExp.position || currentExp.company)) {
      result.experience.push(currentExp);
    }
  }

  // Parse education entries
  if (sectionContent.education) {
    const eduLines = sectionContent.education;
    let currentEdu = null;

    for (const line of eduLines) {
      const degreeMatch = line.match(/(?:bachelor|master|b\.?s\.?c?|m\.?s\.?c?|b\.?tech|m\.?tech|b\.?e\.?|m\.?e\.?|ph\.?d|diploma|associate|mba|bba|bca|mca)/i);
      const yearMatch = line.match(/\d{4}/);

      if (degreeMatch || (line.length < 80 && !line.startsWith('•') && !line.startsWith('-'))) {
        if (currentEdu && (currentEdu.institution || currentEdu.degree)) {
          result.education.push(currentEdu);
        }
        currentEdu = { institution: '', degree: '', field: '', startDate: '', endDate: '', description: '' };

        if (degreeMatch) {
          currentEdu.degree = line;
        } else {
          currentEdu.institution = line;
        }

        if (yearMatch) {
          const years = line.match(/\d{4}/g);
          if (years && years.length >= 2) {
            currentEdu.startDate = years[0];
            currentEdu.endDate = years[1];
          } else if (years) {
            currentEdu.endDate = years[0];
          }
        }
      } else if (currentEdu) {
        if (!currentEdu.field && line.length < 60) {
          currentEdu.field = line;
        }
      }
    }
    if (currentEdu && (currentEdu.institution || currentEdu.degree)) {
      result.education.push(currentEdu);
    }
  }

  // Parse projects
  if (sectionContent.projects) {
    const projLines = sectionContent.projects;
    let currentProj = null;

    for (const line of projLines) {
      if (line.length < 60 && !line.startsWith('•') && !line.startsWith('-') && !line.startsWith('·')) {
        if (currentProj && currentProj.name) {
          result.projects.push(currentProj);
        }
        currentProj = { name: line, description: '', technologies: '', link: '' };

        const linkMatch = line.match(/https?:\/\/\S+/);
        if (linkMatch) {
          currentProj.link = linkMatch[0];
          currentProj.name = line.replace(linkMatch[0], '').trim();
        }
      } else if (currentProj) {
        currentProj.description += (currentProj.description ? '\n' : '') + line;
      }
    }
    if (currentProj && currentProj.name) {
      result.projects.push(currentProj);
    }
  }

  return result;
}

// @desc    Parse uploaded PDF resume with AI (with regex fallback)
// @route   POST /api/ai/parse-resume
const parseResume = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ message: 'No text to parse' });
    }

    const genAI = getGenAI();

    // Try AI parsing first
    if (genAI) {
      try {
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
        // Replace markdown code blocks like ```json ... ``` or just ``` ... ```
        parsed = parsed.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');

        const resumeData = JSON.parse(parsed);
        return res.json(resumeData);
      } catch (aiError) {
        console.error('AI parsing failed, falling back to regex:', aiError.message);
        // Fall through to regex parsing
      }
    }

    // Regex fallback parsing (works without AI)
    console.log('Using regex fallback parser');
    const resumeData = parseResumeWithRegex(text);
    res.json(resumeData);
  } catch (error) {
    console.error('Parse Error:', error);
    res.status(500).json({ message: 'Resume parsing failed' });
  }
};

module.exports = { enhanceSummary, enhanceExperience, parseResume };
