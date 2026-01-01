import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { serviceAPI } from '../services/api';

function Services() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Healthcare',
    location: '',
  });

  const categories = [
    'Healthcare',
    'Beauty & Salon',
    'Consulting',
    'Fitness & Wellness',
    'Education',
    'Home Services',
    'Professional Services',
    'Other',
  ];

  useEffect(() => {
    fetchServices();
  }, [user]);

  const fetchServices = async () => {
    try {
      const response = await serviceAPI.getAllServices();
      setServices(response.data.services);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch services');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await serviceAPI.createService(formData);
      setFormData({
        name: '',
        description: '',
        category: 'Healthcare',
        location: '',
      });
      setShowForm(false);
      fetchServices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create service');
    }
  };

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (user?.role === 'customer') {
    return (
      <div className="container mt-4">
        <h2>Browse Services</h2>

        {error && (
          <div className="alert alert-danger mt-3" role="alert">
            {error}
          </div>
        )}

        <div className="row mt-3">
          {services.length === 0 ? (
            <div className="col-12">
              <div className="alert alert-info">
                No services available at the moment.
              </div>
            </div>
          ) : (
            services.map((service) => (
              <div key={service._id} className="col-md-6 col-lg-4 mb-3">
                <div className="card service-card h-100">
                  <div className="card-body">
                    <h5 className="card-title">{service.name}</h5>
                    <p className="card-text">{service.description}</p>
                    <div className="mb-2">
                      <span className="badge bg-primary">{service.category}</span>
                    </div>
                    {service.location && (
                      <p className="card-text">
                        <small className="text-muted">
                          Location: {service.location}
                        </small>
                      </p>
                    )}
                    {service.provider && (
                      <p className="card-text">
                        <small className="text-muted">
                          Provider: {service.provider.fullName}
                        </small>
                      </p>
                    )}
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="rating-stars">
                        {'★'.repeat(Math.round(service.rating))}
                        {'☆'.repeat(5 - Math.round(service.rating))}
                        <span className="ms-1">({service.rating.toFixed(1)})</span>
                      </div>
                      <small className="text-muted">
                        {service.totalBookings} bookings
                      </small>
                    </div>
                    <button
                      className="btn btn-primary btn-sm w-100"
                      onClick={() => {
                        window.location.href = `/bookings?serviceId=${service._id}`;
                      }}
                    >
                      Book Appointment
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Services</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : 'Add New Service'}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="card-title">Create New Service</h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">
                  Service Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  minLength="3"
                />
              </div>
              <div className="mb-3">
                <label htmlFor="description" className="form-label">
                  Description
                </label>
                <textarea
                  className="form-control"
                  id="description"
                  name="description"
                  rows="3"
                  value={formData.description}
                  onChange={handleChange}
                  maxLength="500"
                />
              </div>
              <div className="mb-3">
                <label htmlFor="category" className="form-label">
                  Category
                </label>
                <select
                  className="form-select"
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label htmlFor="location" className="form-label">
                  Location
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Create Service
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="row">
        {services.length === 0 ? (
          <div className="col-12">
            <div className="alert alert-info">
              You haven't created any services yet. Click "Add New Service" to get started.
            </div>
          </div>
        ) : (
          services.map((service) => (
            <div key={service._id} className="col-md-6 col-lg-4 mb-3">
              <div className="card service-card h-100">
                <div className="card-body">
                  <h5 className="card-title">{service.name}</h5>
                  <p className="card-text">{service.description}</p>
                  <div className="mb-2">
                    <span className="badge bg-primary">{service.category}</span>
                  </div>
                  {service.location && (
                    <p className="card-text">
                      <small className="text-muted">
                        Location: {service.location}
                      </small>
                    </p>
                  )}
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="rating-stars">
                      {'★'.repeat(Math.round(service.rating))}
                      {'☆'.repeat(5 - Math.round(service.rating))}
                      <span className="ms-1">({service.rating.toFixed(1)})</span>
                    </div>
                    <small className="text-muted">
                      {service.totalBookings} bookings
                    </small>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Services;
