# AI Resume Builder

A full-stack AI-powered Resume Builder application.

## Features
-   **AI Enhancements**: Uses Google Gemini to improve professional summaries and experience descriptions.
-   **Resume Parsing**: Upload an existing PDF resume to auto-fill the form.
-   **Image Upload**: Upload profile pictures with AI-powered background removal (via ImageKit).
-   **Skins & Themes**: Choose from multiple templates (Professional, Modern, Minimal) and custom theme colors.
-   **Live Preview**: Real-time preview of your resume as you edit.
-   **PDF Export**: Download your resume as a high-quality PDF.

## Tech Stack
-   **Frontend**: React (Vite), Redux Toolkit, Tailwind CSS.
-   **Backend**: Node.js, Express, MongoDB.
-   **Services**: Google Gemini AI, ImageKit, MongoDB Atlas.

## Setup Instructions

### 1. Prerequisites
-   Node.js (v14+)
-   MongoDB (Local or Atlas URI)

### 2. Environment Variables
Ensure you have a `.env` file in the `server` directory with the following keys:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_google_gemini_api_key
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint
```

### 3. Installation
Open a terminal in the root directory and run:

**Server:**
```bash
cd server
npm install
```

**Client:**
```bash
cd ../client
npm install
```

## Running the Application (Unified)

The application is configured to run on a single URL (http://localhost:5000) serving both frontend and backend.

1.  **Install All Dependencies**:
    ```bash
    npm run install-all
    ```

2.  **Build the Frontend**:
    ```bash
    npm run build
    ```

3.  **Start the Application**:
    ```bash
    npm start
    # Access the app at http://localhost:5000
    ```

### Development Mode
If you want to run frontend and backend separately for development:
```bash
# Terminal 1: Backend
npm start --prefix server

# Terminal 2: Frontend
npm run dev --prefix client
```

## Verification Scripts
You can run these scripts in the `server` directory to verify your API keys:
-   `node test_gemini.js`: Verifies Google Gemini integration.
-   `node test_imagekit.js`: Verifies ImageKit configuration.

## Troubleshooting

### "Frontend build directory NOT FOUND"
If you see this error in your terminal:
1.  Stop the server (`Ctrl+C`).
2.  Run `npm run build` in the root directory.
3.  Start the server again: `npm start`.

### "API Connection Issues"
If the frontend cannot connect to the backend:
1.  Check that the server is running on port 5000.
2.  Check the browser console (F12) for network errors.
