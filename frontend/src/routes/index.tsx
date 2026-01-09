
import { Routes, Route, Navigate, BrowserRouter } from "react-router-dom";
import Layout from "../components/Layout";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import CreateBook from "../pages/CreateBook";
import BookDetails from "../pages/BookDetails";
import ReadBook from "../pages/ReadBook";
import ChapterEditor from "../pages/ChapterEditor";
import ProtectedRoute from "../components/ProtectedRoute";

function Router() {
  return (
    <BrowserRouter>
        <Routes>
        <Route element={<Layout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Public/Landing Route Placeholders */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/create-book" element={<CreateBook />} />
            <Route path="/book/:id" element={<BookDetails />} />
            <Route path="/book/:id/read" element={<ReadBook />} />
            <Route path="/book/:bookId/chapter/new" element={<ChapterEditor />} />
            <Route path="/book/:bookId/chapter/:chapterId" element={<ChapterEditor />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default Router;
