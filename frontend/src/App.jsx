import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from './pages/Login';
import Signin from './pages/Signin';
import Home from './user/Home';
import MovieDetails from "./user/MovieDetails";
import Theatre from "./user/TheatreList";
import SeatSelection from "./user/SeatSelection";
import MyBookings from "./user/MyBookings";
import AdminLogin from "./admin/AdminLogin";
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/admindashboard";
import Movies from "./admin/Movies";
import Theaters from "./admin/Theaters";
import Screens from "./admin/Screens";
import Showtimes from "./admin/Showtimes";
import Users from './admin/Users'
import Booking from './admin/Booking'
import Profile from "./pages/Profile";
import AdminProfile from "./admin/AdminProfile";

// Import your existing user pages here

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/profile" element={<Profile />} />
        {/* Admin Login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Common Admin Layout */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="movies" element={<Movies />} />
          <Route path="theatres" element={<Theaters />} />
          <Route path="screens" element={<Screens />} />
          <Route path="showtimes" element={<Showtimes />} />
          <Route path="users" element={<Users/>}/>
          <Route path="bookings" element={<Booking/>}/>
          <Route path="profile" element={<AdminProfile/>}></Route>
          {/* Add these when their components are ready */}
          {/* <Route path="bookings" element={<Bookings />} /> */}
          {/* <Route path="users" element={<Users />} /> */}
        </Route>
        
        {/* Keep your existing user routes here */}
{/* User pages */}
<Route path="/" element={<Home />} />
<Route path="/movie/:movieId" element={<MovieDetails />} />
<Route path="/theatres/:movieId" element={<Theatre />} />
<Route path="/seats/:showtimeId" element={<SeatSelection />} />
<Route path="/my-bookings" element={<MyBookings />} />

<Route path="/login" element={<Login />} />
<Route path="/signin" element={<Signin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;