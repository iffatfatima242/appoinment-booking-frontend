import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookingAPI, serviceAPI } from '../services/api';
import { useSearchParams, useNavigate } from 'react-router-dom';

function Bookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState(searchParams.get('serviceId') || '');
  const [bookingFormData, setBookingFormData] = useState({
    appointmentDate: '',
    startTime: '',
    endTime: '',
  });
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [completeFormData, setCompleteFormData] = useState({
    rating: 5,
    review: '',
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
    if (user?.role === 'customer') {
      fetchServices();
    }
  }, [user]);

  useEffect(() => {
    const serviceId = searchParams.get('serviceId');
    if (serviceId && user?.role === 'customer') {
      setSelectedServiceId(serviceId);
      setShowBookingForm(true);
    }
  }, [searchParams, user]);

  const fetchBookings = async () => {
    try {
      const response = await bookingAPI.getBookings();
      setBookings(response.data.bookings);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await serviceAPI.getAllServices();
      setServices(response.data.services);
    } catch (err) {
      console.error('Failed to fetch services', err);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await bookingAPI.cancelBooking(bookingId);
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const handleCompleteBooking = async (e) => {
    e.preventDefault();
    try {
      await bookingAPI.completeBooking(selectedBooking._id, completeFormData);
      setShowCompleteModal(false);
      setSelectedBooking(null);
      setCompleteFormData({ rating: 5, review: '' });
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete booking');
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    try {
      await bookingAPI.createBooking({
        serviceId: selectedServiceId,
        ...bookingFormData,
      });
      setShowBookingForm(false);
      setBookingFormData({ appointmentDate: '', startTime: '', endTime: '' });
      setSelectedServiceId('');
      navigate('/bookings');
      fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create booking');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'warning',
      confirmed: 'info',
      completed: 'success',
      cancelled: 'danger',
      'no-show': 'secondary',
    };
    return badges[status] || 'secondary';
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

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>{user?.role === 'provider' ? 'Appointments' : 'My Bookings'}</h2>
        {user?.role === 'customer' && (
          <button
            className="btn btn-primary"
            onClick={() => setShowBookingForm(!showBookingForm)}
          >
            {showBookingForm ? 'Cancel' : 'New Booking'}
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {showBookingForm && user?.role === 'customer' && (
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="card-title">Create New Booking</h5>
            <form onSubmit={handleCreateBooking}>
              <div className="mb-3">
                <label htmlFor="service" className="form-label">
                  Service
                </label>
                <select
                  className="form-select"
                  id="service"
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  required
                >
                  <option value="">Select a service</option>
                  {services.map((service) => (
                    <option key={service._id} value={service._id}>
                      {service.name} - {service.provider?.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label htmlFor="appointmentDate" className="form-label">
                  Appointment Date
                </label>
                <input
                  type="date"
                  className="form-control"
                  id="appointmentDate"
                  value={bookingFormData.appointmentDate}
                  onChange={(e) =>
                    setBookingFormData({ ...bookingFormData, appointmentDate: e.target.value })
                  }
                  required
                />
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="startTime" className="form-label">
                    Start Time
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    id="startTime"
                    value={bookingFormData.startTime}
                    onChange={(e) =>
                      setBookingFormData({ ...bookingFormData, startTime: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label htmlFor="endTime" className="form-label">
                    End Time
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    id="endTime"
                    value={bookingFormData.endTime}
                    onChange={(e) =>
                      setBookingFormData({ ...bookingFormData, endTime: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Create Booking
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="row">
        {bookings.length === 0 ? (
          <div className="col-12">
            <div className="alert alert-info">
              {user?.role === 'provider'
                ? "You don't have any appointments yet."
                : "You don't have any bookings yet."}
            </div>
          </div>
        ) : (
          bookings.map((booking) => (
            <div key={booking._id} className="col-12 mb-3">
              <div className="card booking-card">
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-8">
                      <h5 className="card-title">
                        {booking.service?.name}
                        <span className={`badge bg-${getStatusBadge(booking.status)} ms-2`}>
                          {booking.status}
                        </span>
                      </h5>
                      <p className="card-text">{booking.service?.description}</p>
                      {user?.role === 'customer' && booking.provider && (
                        <p className="mb-1">
                          <strong>Provider:</strong> {booking.provider.fullName}
                        </p>
                      )}
                      {user?.role === 'provider' && booking.customer && (
                        <div>
                          <p className="mb-1">
                            <strong>Customer:</strong> {booking.customer.fullName}
                          </p>
                          <p className="mb-1">
                            <strong>Email:</strong> {booking.customer.email}
                          </p>
                          <p className="mb-1">
                            <strong>Phone:</strong> {booking.customer.phone}
                          </p>
                        </div>
                      )}
                      <p className="mb-1">
                        <strong>Date:</strong>{' '}
                        {new Date(booking.appointmentDate).toLocaleDateString()}
                      </p>
                      <p className="mb-1">
                        <strong>Time:</strong> {booking.startTime} - {booking.endTime}
                      </p>
                      {booking.rating && (
                        <div className="mt-2">
                          <div className="rating-stars">
                            {'★'.repeat(booking.rating)}
                            {'☆'.repeat(5 - booking.rating)}
                          </div>
                          {booking.review && <p className="mt-1">{booking.review}</p>}
                        </div>
                      )}
                    </div>
                    <div className="col-md-4 d-flex flex-column justify-content-center align-items-end gap-2">
                      {user?.role === 'customer' &&
                        (booking.status === 'pending' || booking.status === 'confirmed') && (
                          <>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setShowCompleteModal(true);
                              }}
                            >
                              Complete & Review
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleCancelBooking(booking._id)}
                            >
                              Cancel Booking
                            </button>
                          </>
                        )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showCompleteModal && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Complete Booking & Review Service</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowCompleteModal(false);
                    setSelectedBooking(null);
                  }}
                ></button>
              </div>
              <form onSubmit={handleCompleteBooking}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label htmlFor="rating" className="form-label">
                      Rate the Service
                    </label>
                    <select
                      className="form-select"
                      id="rating"
                      value={completeFormData.rating}
                      onChange={(e) =>
                        setCompleteFormData({
                          ...completeFormData,
                          rating: parseInt(e.target.value),
                        })
                      }
                      required
                    >
                      <option value="5">5 - Excellent</option>
                      <option value="4">4 - Good</option>
                      <option value="3">3 - Average</option>
                      <option value="2">2 - Poor</option>
                      <option value="1">1 - Very Poor</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="review" className="form-label">
                      Your Review
                    </label>
                    <textarea
                      className="form-control"
                      id="review"
                      rows="3"
                      placeholder="Share your experience with this service..."
                      value={completeFormData.review}
                      onChange={(e) =>
                        setCompleteFormData({ ...completeFormData, review: e.target.value })
                      }
                      maxLength="500"
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowCompleteModal(false);
                      setSelectedBooking(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Complete
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Bookings;
