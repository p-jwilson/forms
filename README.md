# Controlled Form Full-Stack Application

## Overview
This project is a full-stack web application that demonstrates controlled form input, real-time validation, API integration, and persistence using AWS DynamoDB.

The frontend is built with React (Vite), while the backend is an Express API connected to DynamoDB. The application allows users to submit and filter signup data by category.

---

## Technologies Used

- React (Vite) for frontend UI
- Express.js for backend API
- AWS DynamoDB for data persistence
- Docker & Docker Compose for containerization
- Vitest & Supertest for API unit testing
- GitHub for version control

---

## Application Features

### Frontend (React)
- Controlled form inputs (name, email, phone, category)
- Real-time field validation
- Form-level validation
- Submit button disabled until valid
- API integration with loading states (READY, SAVING, SUCCESS, ERROR)
- Category-based filtering of saved data

### Backend (Express + DynamoDB)
- POST /signups → create new submission
- GET /signups → retrieve all submissions
- GET /signups/category/:category → filter by category
- 5-second artificial delay on POST requests
- Input validation on all fields

### Database (DynamoDB)
Table: FormSubmissions

| Attribute | Type | Description |
|----------|------|------------|
| id       | String (PK) | Unique identifier |
| name     | String | User name |
| email    | String | User email |
| phone    | String | 10-digit phone |
| category | String | Submission category |
| createdAt| String | Timestamp |

Global Secondary Index:
- category-index (for filtering)

---

## Project Structure

form-app/
├── server/              # Backend API
├── src/                 # React frontend
├── docker-compose.yml   # Container orchestration
├── Dockerfile           # Frontend container
└── package.json

---

## Setup Instructions

### 1. Install dependencies
npm install

### 2. Configure AWS
aws configure

### 3. Run locally
Backend:
cd server
npm start

Frontend:
npm run dev

Visit:
http://localhost:5173

---

## Running with Docker

docker compose up --build

Frontend:
http://localhost:5173

Backend:
http://localhost:3001

---

## Testing

cd server
npm test

Tests cover:
- API endpoints
- validation logic
- database mocking

---

## Summary

This project demonstrates:

- Controlled React forms
- Real-time validation
- REST API design
- Cloud database integration
- Containerized deployment
- Unit testing with mocks
