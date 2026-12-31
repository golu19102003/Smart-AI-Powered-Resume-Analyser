# Smart Resume Analyser

Smart Resume Analyser is a web platform designed to help students, freshers, and professionals improve their resumes using AI-driven insights. The platform focuses on ATS optimization, formatting accuracy, grammar correction, keyword relevance, and industry-specific enhancement. It enables users to build strong, job-ready resumes using intelligent guidance, analytics, and interactive tools.

**Live demo:** https://smartresumeanalyse.netlify.app/

<img width="1918" height="1016" alt="Screenshot 2026-01-06 130136" src="https://github.com/user-attachments/assets/eb6dd484-225f-4ca2-8d4c-8eac301b34ab" />


## What is this project?
A website that reads your resume, scores it with AI and tells you what to improve.

## The Problem
Many students and freshers apply without knowing how strong their resume is or what is missing from it.

## The Solution
| Problem | How this project helps |
|---|---|
| No feedback on the resume | Gives a score in five categories, with a reason for each |
| Not sure what to fix | Lists strengths and concrete improvements |
| Not sure which role fits | Suggests 3 matching job roles |

## How a User Uses It
1. Upload a PDF or Word resume.
2. Watch the scores appear.
3. Read the suggestions, edit the resume and upload it again.

**Who it is for:** Students, freshers and job seekers.

## Features
- Upload PDF or Word (.docx) resumes, up to 10 MB
- Text extraction in the browser
- Scores that stream in as they are generated, weighted as: experience (30%), skills (25%), ATS keywords (15%), structure (15%), writing (15%)
- Strengths, suggested improvements and 3 job recommendations
- Email and password sign-up and login (Supabase Auth)
- Rate-limited analysis endpoint (10 requests per minute)

## Tech Stack
- **Frontend:** React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Netlify Functions
- **AI:** OpenAI API
- **File parsing:** PDF.js

## Technical Flow
1. The browser extracts text from the resume.
2. The text is sent to the `/api/analyze-resume` function.
3. The function asks the model for structured output (validated with Zod) and streams the scores back.

## Run Locally
```bash
git clone https://github.com/golu19102003/Smart-AI-Powered-Resume-Analyser.git
cd Smart-AI-Powered-Resume-Analyser
npm install
npx netlify-cli dev
```
Create a `.env` file:
```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_SUPABASE_PROJECT_ID=
OPENAI_API_KEY=   # not needed if you use Netlify AI Gateway
```

## Privacy
Resume text is sent to an AI service for analysis. The function does not log it.

## Author
Pranjal Khandelwal: [LinkedIn](https://www.linkedin.com/in/pranjal-khandelwal-1a46682a4/) · [GitHub](https://github.com/golu19102003)


## Example Screenshots

Dashboard Resume Upload
<img width="1917" height="1078" alt="image" src="https://github.com/user-attachments/assets/c3058362-2ba9-49cb-9919-38a961bf5d45" />

ATS Score Report
<img width="1904" height="1069" alt="Screenshot 2026-01-06 130239" src="https://github.com/user-attachments/assets/3d9512de-7c2b-4c21-a772-dc9d399ca568" />

AI Suggestions Panel
<img width="1895" height="1079" alt="Screenshot 2026-01-06 130248" src="https://github.com/user-attachments/assets/60680d83-00ef-4998-80d8-755a7321292e" />

---
