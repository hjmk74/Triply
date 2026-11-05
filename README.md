# Triply 🌍

Triply is a travel discovery and trip planning web application that helps users explore destinations, discover places to stay and things to do, save favorite destinations, and organize a personal travel itinerary.

The project is built with a React frontend, an Express REST API, and a MySQL database.

## Features

- **Explore Destinations** – Browse destinations and discover places by country and destination type.
- **Search & Filters** – Search destinations and narrow results using available filters and sorting.
- **Destination Details** – View destination information, ratings, travel details, activities, hotels, and map location.
- **Favorites** – Save destinations and manage a personal favorites list.
- **Trip Planning** – Create and organize a trip itinerary with travel dates, daily activities, notes, and destination selections.
- **Interactive Maps** – Display destination locations and trip-related map views.
- **Profile Dashboard** – View and update profile details, saved destinations, and trip activity.
- **REST API** – Retrieve countries, destinations, hotels, and activities through Express API endpoints.

## Tech Stack

**Frontend**
- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Leaflet & React Leaflet
- Lucide React

**Backend**
- Node.js
- Express.js
- REST API
- MySQL2
- CORS
- dotenv

**Database**
- MySQL

## Project Structure

```text
Triply/
├── frontend/
│   └── src/
│       ├── Components/
│       ├── Layout/
│       ├── Pages/
│       └── config/
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   ├── db.js
│   └── server.js
└── database/
    ├── triply_countries.sql
    ├── triply_destinations.sql
    ├── triply_activities.sql
    └── triply_hotels.sql
```

## API Endpoints

The backend exposes REST endpoints for:
- `/api/health`
- `/api/countries`
- `/api/destinations`
- `/api/hotels`
- `/api/activities`

Destination-specific routes also provide related activities and hotels.

## Getting Started

### Prerequisites
- Node.js and npm
- MySQL

### 1. Set Up the Database

Create a MySQL database and import the SQL files from the `database/` directory.

### 2. Configure the Backend

Create a `.env` file in the `backend/` directory and configure the database connection and server settings required by `backend/db.js`.

Install backend dependencies:

```bash
cd backend
npm install
```

Start the backend:

```bash
node server.js
```

The API uses port `5000` by default.

### 3. Configure the Frontend

Create a `.env` file in the `frontend/` directory using `.env.example` as a reference, then set the API base URL.

Install dependencies and start the development server:

```bash
cd frontend
npm install
npm run dev
```

Vite will display the local development URL in the terminal.

## Data & Storage

Destination, country, hotel, and activity data are served by the backend API and stored in MySQL. User-specific profile details, favorites, and trip planning data are stored in the browser using localStorage.

## Project Purpose

Triply was developed as a full-stack portfolio project to practice building a complete web application, connecting a React interface to REST APIs, working with relational data in MySQL, and implementing interactive travel-planning features.
