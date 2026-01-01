import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-lg-8 mx-auto text-center">
          <h1 className="display-4 mb-4">Welcome to Appointment Booking System</h1>
          <p className="lead mb-4">
            Book appointments with service providers or manage your services efficiently.
          </p>

          {!isAuthenticated ? (
            <div className="d-grid gap-2 d-sm-flex justify-content-sm-center mb-5">
              <Link to="/register" className="btn btn-primary btn-lg px-4 gap-3">
                Get Started
              </Link>
              <Link to="/login" className="btn btn-outline-secondary btn-lg px-4">
                Login
              </Link>
            </div>
          ) : (
            <div className="d-grid gap-2 d-sm-flex justify-content-sm-center mb-5">
              <Link to="/dashboard" className="btn btn-primary btn-lg px-4 gap-3">
                Go to Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;
