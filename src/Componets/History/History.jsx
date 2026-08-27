import { useState, useEffect } from "react";
import { getCurrentUser, updateHistoryInCurrentUser } from "../Forms/Storage";
import styles from "./History.module.css";
import toast from "react-hot-toast";

const History = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser && Array.isArray(currentUser.history)) {
      setHistory(currentUser.history);
    } else {
      setHistory([]);
    }
  }, []);

  const handleCancelBooking = (bookingId, price) => {
    const confirmCancel = window.confirm(
      `Are you sure you want to cancel this booking and request a refund? The amount of ${price || "your payment"} will be refunded to your card.`
    );

    if (confirmCancel) {
      const updated = history.map((item) => {
        // Find by unique id, or fallback to timestamp if id doesn't exist for old entries
        const targetId = item.id || item.timestamp;
        if (targetId === bookingId) {
          return { ...item, status: "Cancelled" };
        }
        return item;
      });

      updateHistoryInCurrentUser(updated);
      setHistory(updated);
      toast.success(`Booking cancelled. ${price || "Your payment"} has been refunded to your card!`, {
        position: "bottom-center",
        duration: 3000
      });
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>My History</h2>

      {history.length === 0 && <p>No history found.</p>}

      {history.map((item, index) => {
        const itemId = item.id || item.timestamp;
        const isCancelled = item.status === "Cancelled";

        return (
          <div key={index} className={styles.tripCard} style={{ opacity: isCancelled ? 0.75 : 1 }}>
            <img
              src={item.image || "/images/default.png"}
              alt={item.name || "Trip"}
              className={styles.tripImage}
            />
            <div className={styles.tripDetails}>
              <div className={styles.tripInfo}>
                <div className="d-flex justify-content-between align-items-start flex-wrap w-100 mb-2">
                  <h3 className={styles.tripTitle} style={{ textDecoration: isCancelled ? "line-through" : "none" }}>
                    {item.name || "Trip"}
                  </h3>
                  <span
                    className={`badge ${isCancelled ? "bg-danger" : "bg-success"} text-white`}
                    style={{ fontSize: "12px", borderRadius: "12px", padding: "6px 12px" }}
                  >
                    {isCancelled ? "Cancelled & Refunded" : "Confirmed"}
                  </span>
                </div>

                <span
                  className={`${styles.tripType} ${
                    item.category ? styles[item.category.replace(" ", "-")] : ""
                  }`}
                >
                  {item.category
                    ? item.category.charAt(0).toUpperCase() +
                      item.category.slice(1)
                    : "Unknown Category"}
                </span>

                <p className={styles.tripDate}>
                  Paid at: {new Date(item.timestamp).toLocaleString()}
                </p>

                {item.bookingDate && (
                  <p className={styles.tripDate} style={{ fontWeight: 600 }}>
                    Date: {new Date(item.bookingDate).toLocaleDateString()}
                    {item.bookingTime && ` at ${item.bookingTime}`}
                  </p>
                )}

                <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
                  <p className={styles.tripPrice} style={{ margin: 0, color: isCancelled ? "#777e90" : "#3fafc6" }}>
                    {item.totalPrice || "$0.00"}
                  </p>
                  
                  {!isCancelled && (
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleCancelBooking(itemId, item.totalPrice)}
                      style={{ borderRadius: "20px", padding: "6px 16px", fontSize: "12px" }}
                    >
                      Cancel & Refund
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default History;
