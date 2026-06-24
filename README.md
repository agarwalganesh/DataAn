# Excel Analytics Platform

A production-ready full-stack MERN application for uploading, parsing, previewing, visual mapping, and analyzing Excel spreadsheets in 2D and 3D. Features user profiles with access levels, automated narrative insights powered by OpenAI, report capture utilities, and a centralized admin panel.

---

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS v4, Redux Toolkit, Axios, Chart.js (`react-chartjs-2`), Three.js (`@react-three/fiber` & `@react-three/drei`), html2canvas, jsPDF, React Hot Toast, Lucide Icons.
- **Backend**: Node.js, Express, MongoDB (Mongoose), Multer, SheetJS (`xlsx`), JWT (`jsonwebtoken`), bcryptjs, OpenAI Node client.

---

## Prerequisites
- **Node.js**: Version 18.x or higher
- **MongoDB**: Version 6.x or higher running locally (or connection string from MongoDB Atlas)
- **OpenAI API Key** (optional, fallback deterministic statistical analysis provided if missing)

---

## Setup & Running Guide

### 1. Ingest Packages & Install Dependencies
From the project root folder:
```bash
# Install backend dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment variables
Create a `.env` file in the `server/` directory and map parameters (see `server/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/excel_analytics
JWT_SECRET=supersecretjwtkeyforanalyticsplatform123456
OPENAI_API_KEY=your_openai_api_key_here
```

Create a `.env` file in the `client/` directory and map parameters (see `client/.env.example`):
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed Database Admin Profile
Execute the seed script inside the `server/` directory to create a default admin user:
```bash
cd server
node seed.js
```
- **Login Email**: `admin@demo.com`
- **Password**: `admin123`
- **Role**: `admin`

### 4. Running the Applications
Start the backend Express server:
```bash
cd server
npm run dev
```

Start the client Vite dev server:
```bash
cd client
npm run dev
```
Open browser and navigate to `http://localhost:3000/` (or port `3001` if port 3000 is occupied).

---

## API Documentation

### Authentication Routes (`/api/auth`)
- **POST `/register`**: Registers a new user. Accepts `{ name, email, password }` inside JSON request body.
- **POST `/login`**: Validates user credentials. Returns JWT. Accepts `{ email, password }`.
- **GET `/me`**: Returns profile statistics of current active user session. Requires Bearer JWT in headers.

### File Operations Routes (`/api/files`)
- **POST `/upload`**: Multi-part upload handler for Excel workbooks (`.xlsx`, `.xls`). Requires `excelFile` attachment field.
- **GET `/my-uploads`**: Retrieves file metadata list uploaded by the user.
- **GET `/:id`**: Returns parsed data rows (`parsedData` Mixed) and columns (`columns` array).
- **DELETE `/:id`**: Cascading remove of file metadata, physical files on server, and saved analyses.

### Analysis Configs Routes (`/api/analysis`)
- **POST `/save`**: Persists axis and chart format configurations. Accepts `{ uploadId, xAxis, yAxis, chartType, title, insights }`.
- **GET `/history`**: Returns the list of all analysis reports saved by the user.
- **GET `/:id`**: Returns single analysis report details populated with the spreadsheet data.
- **DELETE `/:id`**: Deletes a saved report.

### AI Insights Routes (`/api/ai`)
- **POST `/insights`**: Runs AI data parsing. Accepts `{ uploadId, xAxis, yAxis }`. Queries OpenAI Chat Completions or delivers deterministic statistical breakdown if OpenAI API Key is missing.

### Administration Routes (`/api/admin`)
*Requires Admin role clearance*
- **GET `/users`**: Lists all active platform profiles.
- **DELETE `/users/:id`**: Purges user account and cascading uploads/files on disk/analyses.
- **GET `/files`**: Lists all spreadsheet file uploads across all profiles.
- **GET `/stats`**: Platform overview stats (Users count, files count, disk storage sizes).

---

## Screenshots Placeholder
Below is the visual overview of the dashboard features.

### 1. Landing Page
*(Placeholder for landing screen mockups)*

### 2. Tabular Data Preview Grid
*(Placeholder for grid preview sheets)*

### 3. Interactive WebGL 3D Column Visualization
*(Placeholder for 3D canvas rotates)*

### 4. Admin Users & Storage Monitoring panel
*(Placeholder for administrator listings)*
