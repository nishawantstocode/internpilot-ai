# InternPilot AI

InternPilot AI is a polished frontend demo for students managing internship applications. It combines an application tracker, mock AI-style coaching, resume keyword matching, and interview prep in one responsive dashboard.

This version does not require paid API keys. The AI features are smart mock suggestions written in React so the project is easy to demo, deploy, and improve later.

## Tech Stack

- React
- Vite
- Tailwind CSS
- localStorage
- Vercel-ready project structure

## Features

- Dashboard homepage with internship search stats
- Add internship application form with company, role, status, deadline, job link, and notes
- Application tracker table with Saved, Applied, Interview, Rejected, and Offer statuses
- Mock AI-style suggestion panel based on the latest application status
- Resume keyword matcher with suggested keywords and match score
- Interview prep section that generates mock questions based on role title
- localStorage persistence so data stays after refresh
- Clear/reset data button
- Responsive dark-mode SaaS design with cyan and pink accents

## What I Learned

- How to organize a React dashboard with multiple interactive sections
- How to persist user data with localStorage
- How to create helpful mock AI behavior before connecting a real API
- How to design recruiter-friendly project interfaces with clear user flows
- How to build responsive layouts with Tailwind CSS

## Future Improvements

- Real AI API integration for stronger personalized recommendations
- Authentication so each student has their own private dashboard
- Backend database for saved applications, notes, and resume history
- Calendar reminders for deadlines and follow-ups
- Exportable internship search reports
