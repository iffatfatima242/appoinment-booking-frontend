import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="container mt-4">
      <h1 className="mb-4">Welcome, {user?.fullName}!</h1>

      <div className="row">
        <div className="col-md-12">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Account Information</h5>
              <p className="card-text">
                <strong>Email:</strong> {user?.email}
              </p>
              <p className="card-text">
                <strong>Phone:</strong> {user?.phone}
              </p>
              <p className="card-text">
                <strong>Role:</strong> {user?.role}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="row mt-4">
        {user?.role === 'customer' ? (
          <>
            <div className="col-md-6 mb-3">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">Browse Services</h5>
                  <p className="card-text">
                    Find and book appointments with service providers.
                  </p>
                  <Link to="/services" className="btn btn-primary">
                    View Services
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-md-6 mb-3">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">My Bookings</h5>
                  <p className="card-text">
                    View, manage, and complete your bookings with reviews.
                  </p>
                  <Link to="/bookings" className="btn btn-primary">
                    View Bookings
                  </Link>
                </div>
              </div>
            </div>
          </>
        ) : user?.role === 'provider' ? (
          <>
            <div className="col-md-6 mb-3">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">My Services</h5>
                  <p className="card-text">
                    Manage your services and create new ones.
                  </p>
                  <Link to="/services" className="btn btn-primary">
                    Manage Services
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-md-6 mb-3">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">Appointments</h5>
                  <p className="card-text">
                    View customer appointments and booking details.
                  </p>
                  <Link to="/bookings" className="btn btn-primary">
                    View Appointments
                  </Link>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

export default Dashboard;
