Live Link: trackly-8qdfxnur7-preethikas-projects-749b9ea0.vercel.app

## Trackly – AI-Powered Job Tracker
Trackly is an AI-powered job application tracker built to help users manage and optimize their job search process through a clean, responsive dashboard and intelligent insights.

## Screenshort
<img width="1672" height="941" alt="image" src="https://github.com/user-attachments/assets/2529f58d-bff9-4bc9-a630-afed45676edc" />

## Tech Stack

- React
- TypeScript
- SCSS / SASS
- Shadcn UI
- Firebase (Auth + Firestore)
- LLM API integration

##  Features

-  Responsive dashboard to track job applications
-  Secure authentication using Firebase
-  Real-time database with Firestore
-  AI-powered features using LLMs to improve productivity and insights
-  Fast and modern UI with Shadcn UI components

 ## Installation Guide

1.Clone Project Folder

```bash
git clone https://github.com/your-username/cdr-shopHub.git
```
2. Redirect to the folder
```bash
cd cdr-analytics-dashboard
```

3.Install npm liabrary
```bash
npm install
```

4.npm project
```bash
npm run dev
```

## Local AI setup

> **Security warning:** `VITE_OPENROUTER_API_KEY` is bundled into the browser and
> is not secure. This frontend-only implementation is intended for local/private
> testing. Before deploying publicly, move the OpenRouter request to a secure
> backend.

Create or update the ignored root `.env` file:

```env
VITE_OPENROUTER_API_KEY=your_existing_openrouter_key
VITE_OPENROUTER_MODEL=openrouter/free
```

Then start Trackly:

```bash
npm run dev
```

The AI CV & Job Match feature accepts pasted CV text or a text-based PDF/DOCX
file (maximum 5 MB), then compares that CV directly with a required job
description. Uploaded files are processed in the browser and are not stored.
When the user explicitly selects **Save Analysis**, Trackly saves the analysis,
CV file name, and job description to `aiHistory`; it does not save the full CV
text or uploaded file.
  
## Contact
Feel free to reach out for feedback or collaboration
LinkedIn: https://www.linkedin.com/in/preethika-subramani/
