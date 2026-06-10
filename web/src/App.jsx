import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import OceanBackground from "./components/OceanBackground.jsx";

import Home from "./pages/Home.jsx";
import FishTypes from "./pages/FishTypes.jsx";
import Marketplace from "./pages/Marketplace.jsx";
import AiDetection from "./pages/AiDetection.jsx";
import Forum from "./pages/Forum.jsx";
import Social from "./pages/Social.jsx";
import PostDetail from "./pages/PostDetail.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import TrophyRoom from "./pages/TrophyRoom.jsx";
import CareSchedule from "./pages/CareSchedule.jsx";
import Breeding from "./pages/Breeding.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Profile from "./pages/Profile.jsx";
import UserProfile from "./pages/UserProfile.jsx";
import UserSearch from "./pages/UserSearch.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <>
      {/* Background laut + ikan bergerak, selalu di belakang konten */}
      <OceanBackground />

      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jenis-ikan" element={<FishTypes />} />
          <Route path="/jual-beli" element={<Marketplace />} />
          <Route path="/deteksi-ai" element={<AiDetection />} />
          <Route path="/forum" element={<Forum />} />
          <Route path="/sosmed" element={<Social />} />
          <Route path="/post/:id" element={<PostDetail />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/trophy-room" element={<TrophyRoom />} />
          <Route path="/perawatan" element={<CareSchedule />} />
          <Route path="/breeding" element={<Breeding />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/u/:id" element={<UserProfile />} />
          <Route path="/cari" element={<UserSearch />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </>
  );
}
