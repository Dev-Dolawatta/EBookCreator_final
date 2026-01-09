# Smart eBook Creator (MERN + AI)

A robust eBook creator application built with the MERN stack (MongoDB, Express, React, Node.js) and TypeScript. It features AI-powered content generation using Google Gemini, image management with Cloudinary, and a rich text editor for writing chapters.

## Features

- **User Authentication**: Secure Login/Register with JWT (Access + Refresh Tokens).
- **Role-Based Access**: Roles for Admin, Author, and Reader.
- **eBook Management**: Create, Update, Delete books with cover images.
- **Chapter Editor**: Markdown-supported editor with live preview.
- **AI Integration**:
    - **Generate Outline**: Automatically suggest chapter titles based on book description.
    - **Generate Content**: AI writes content for you based on context.
- **Responsive Design**: Built with Tailwind CSS v4.

## Tech Stack

- **Frontend**: React, Vite, TypeScript, Tailwind CSS, Axios, React Router.
- **Backend**: Node.js, Express, TypeScript, MongoDB (Mongoose).
- **External Services**:
    - **Cloudinary**: Image storage.
    - **Google Gemini API**: AI content generation.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas URI)
- Cloudinary Account
- Google Gemini API Key

### 1. Clone & Install Dependencies

**Root**
```bash
npm install
```

**Backend**
```bash
cd backend
npm install
```

**Frontend**
```bash
cd frontend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in `backend/` based on `.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/smart_ebook_db
JWT_SECRET=your_super_secret_key
REFRESH_SECRET=your_refresh_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GEMINI_API_KEY=your_gemini_key
```

### 3. Run the Application

**Backend** (Terminal 1)
```bash
cd backend
npm run dev
```

**Frontend** (Terminal 2)
```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173` to start creating eBooks!
