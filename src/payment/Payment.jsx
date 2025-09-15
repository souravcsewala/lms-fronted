import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
 import { useSelector } from "react-redux"; 
 import { serverUrl } from "../global/server";

const Payment = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const {accessToken,id} = useSelector((state) => state.auth);
    

  useEffect(() => {
    const fetchOrders = async () => {
      if (!accessToken) {
        setError("No access token found.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`${serverUrl}/user-orders/${id}`, {
          headers: {
            'x-auth-token': accessToken, 
          },
        });
        setOrders(response.data.orders);
         console.log(response.data.orders);
         
      } catch (err) {
        console.error(err);
        setError("Failed to fetch orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [accessToken]); 

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
<div className="text-center p-6 bg-slate-50 dark:bg-custum-black-body text-custom-orange dark:text-white min-h-screen">
  <h1 className="text-2xl font-semibold">Payment Details</h1>

  {orders.length === 0 ? (
    <p>No payment records found.</p>
  ) : (
    <div className="orders-container mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {orders.map((order) => (
        <div
          key={order._id}
          className="order-card mb-6 p-4 bg-zinc-100 border border-zinc-400 rounded shadow w-full dark:bg-slate-800 dark:border-slate-600"
        >
          <h3 className="text-lg py-2 font-bold">
            {order.courseId ? order.courseId.title : "Course not found, deleted by admin"}
          </h3>
          <img
            className="w-full h-[100px] my-3 rounded block"
            src={order.courseId ? order.courseId.thubline || "default-image-url.jpg" : "default-image-url.jpg"}
            alt={order.courseId ? order.courseId.title : "Course not found"}
          />
          <p>
            <strong>Price:</strong> {order.courseId ? `${order.courseId.price} INR` : "N/A"}
          </p>
          <p>
            <strong>Payment Status:</strong> {order.paymentStatus}
          </p>
          <p>
            <strong>Payment Date:</strong>{" "}
            {new Date(order.paymentDate).toLocaleDateString()}
          </p>
          <button
            className={`mt-4 px-3 py-1 rounded text-white ${
              order.courseId ? "bg-blue-500 hover:bg-blue-600" : "bg-gray-400 cursor-not-allowed"
            }`}
            onClick={() => order.courseId && navigate(`/payment-details/${order._id}`)}
            disabled={!order.courseId}
          >
            View Details
          </button>
        </div>
      ))}
    </div>
  )}
</div>
  );
};

export default Payment;