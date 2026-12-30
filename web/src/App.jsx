import { Navigate, Route, Routes } from "react-router";
import { ToastContainer } from "react-toastify";

import ProtectedRoute from "./components/common/protectedRoute";
import CustomerForm from "./components/customerForm";
import Customers from "./components/customers";
import LoginForm from "./components/loginForm";
import MovieForm from "./components/movieForm";
import Movies from "./components/movies";
import NavBar from "./components/navBar";
import NotFound from "./components/notFound";
import Profile from "./components/profile";
import RegisterForm from "./components/registerForm";
import RentalForm from "./components/rentalForm";
import Rentals from "./components/rentals";

const App = () => {
  return (
    <>
      <ToastContainer />
      <NavBar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/movies" replace />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/movies" element={<Movies />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/movies/:id" element={<MovieForm />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/:id" element={<CustomerForm />} />
            <Route path="/rentals" element={<Rentals />} />
            <Route path="/rentals/new" element={<RentalForm />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
};

export default App;
