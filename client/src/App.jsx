// ============================================================
// App.jsx — Root Component with Routing
// ============================================================

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Discover from "./pages/Discover";
import MatchSuccess from "./pages/MatchSuccess";
import PlanDate from "./pages/PlanDate";
import MyMatches from "./pages/MyMatches";
import LikesYou from "./pages/LikesYou";
import ProfilePrompts from "./pages/ProfilePrompts";
import Home from "./pages/Home";
import Standouts from "./pages/Standouts";
import Chat from "./pages/Chat";

// --- API Base URL ---
const API = "https://whysparkle.vercel.app/api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);

  // Persist token in localStorage
  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }, [token]);

  // Load user profile when token changes
  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }
    fetch(`${API}/users/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setUser(data.user))
      .catch(() => {
        setToken("");
        setUser(null);
      });
  }, [token]);

  const handleLogout = () => {
    setToken("");
    setUser(null);
  };

  const isLoggedIn = !!token;

  const [dateSuggestionsCache, setDateSuggestionsCache] = useState({});

  return (
    <BrowserRouter>
      {/* Background blobs (always visible) */}
      <div className="bg-blob bg-blob--pink" />
      <div className="bg-blob bg-blob--blue" />
      <div className="bg-blob bg-blob--small" />

      {/* Navbar */}
      <Navbar isLoggedIn={isLoggedIn} user={user} onLogout={handleLogout} />

      {/* Routes */}
      <Routes>
        <Route
          path="/"
          element={
            isLoggedIn ? <Navigate to="/discover" /> : <Home />
          }
        />
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to="/discover" />
            ) : (
              <Login api={API} setToken={setToken} />
            )
          }
        />
        <Route
          path="/signup"
          element={
            isLoggedIn ? (
              <Navigate to="/discover" />
            ) : (
              <Signup api={API} setToken={setToken} />
            )
          }
        />
        <Route
          path="/discover"
          element={
            isLoggedIn ? (
              <Discover api={API} token={token} user={user} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/profile-prompts"
          element={
            isLoggedIn ? (
              <ProfilePrompts api={API} token={token} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/match-success"
          element={
            isLoggedIn ? (
              <MatchSuccess user={user} api={API} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/plan-date"
          element={
            isLoggedIn ? (
              <PlanDate
                api={API}
                cache={dateSuggestionsCache}
                setCache={setDateSuggestionsCache}
              />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/matches"
          element={
            isLoggedIn ? (
              <MyMatches api={API} token={token} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/chat/:userId"
          element={
            isLoggedIn ? (
              <Chat api={API} token={token} user={user} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/likes-you"
          element={
            isLoggedIn ? (
              <LikesYou api={API} token={token} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/standouts"
          element={
            isLoggedIn ? (
              <Standouts api={API} token={token} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
