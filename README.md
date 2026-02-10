# BFHL API - Chitkara Qualifier 1

REST API built with Node.js and Express for Chitkara placement qualifier.

## Features
- Fibonacci sequence generation
- Prime number filtering
- LCM calculation
- HCF/GCD calculation
- AI-powered Q&A using Google Gemini

## Endpoints

### GET /health
Health check endpoint
```json
{
  "is_success": true,
  "official_email": "your.email@chitkara.edu.in"
}
```

### POST /bfhl
Main processing endpoint that accepts one of:
- `fibonacci`: Generate Fibonacci sequence
- `prime`: Filter prime numbers from array
- `lcm`: Calculate LCM of numbers
- `hcf`: Calculate HCF/GCD of numbers
- `AI`: Get AI-powered answer

## Installation

```bash
npm install
```

## Running Locally

```bash
# Set environment variable
export GEMINI_API_KEY=your_api_key_here

# Start server
npm start
```

Server will run on http://localhost:3000

## Tech Stack
- Node.js
- Express.js
- Google Gemini AI
- CORS enabled

## Deployment
Deployed on: [YOUR_DEPLOYMENT_URL]

## GitHub Repository
[YOUR_GITHUB_REPO_URL]