import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import jsPDF from "jspdf";
import axios from "axios";
import { useSelector } from "react-redux"; 
import logo from "../assets/Logo/Farz_logo.png"; 
import { serverUrl } from "../global/server";

const PaymentDetails = () => {
  const { orderId } = useParams(); 
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
 
  const { fullName, accessToken } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const response = await axios.get(`${serverUrl}/order-details/${orderId}`, {
          headers: {
            'x-auth-token': accessToken, 
          },
        });
        setOrder(response.data.order);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch order details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  const downloadPDF = () => {
    if (!order || !order.courseId) {
      console.error("Order or course information is missing.");
      return;
    }

    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    pdf.setFillColor(203, 188, 179);
    pdf.rect(0, 0, pdfWidth, pdfHeight, "F");

    const borderMargin = 10;
    pdf.setLineWidth(0.5);
    pdf.rect(borderMargin, borderMargin, pdfWidth - 2 * borderMargin, pdfHeight - 2 * borderMargin);

    const text = "FARZACADEMY";
    pdf.setFontSize(20);
    pdf.setTextColor(200, 0, 0);
    pdf.setFont("helvetica", "bold");

    const titleWidth = pdf.getTextWidth(text);
    const titleY = 25;

    const logoX = borderMargin + 55;
    const logoY = titleY - 8;
    const logoWidth = 20;
    const logoHeight = 20;

    const titleX = logoX + logoWidth + 6;

    pdf.addImage(logo, logoX, logoY, logoWidth, logoHeight);
    pdf.text(text, titleX, titleY);

    pdf.setFontSize(18);
    pdf.setTextColor(0, 0, 0);
    pdf.setFont("helvetica", "normal");

    const amount = order.paymentGateway === "razorpay" ? (order.amount / 100).toFixed(2) : order.amount;
    const content = [
      `Student Name: ${fullName}`, 
      `Course Title: ${order.courseId.title}`, 
      `Price: ${order.courseId.price} ${order.currency || 'INR'}`,
      `Discounted Price: ${order.courseId.discount || 'N/A'} ${order.currency || 'INR'}`,
      `Payment Status: ${order.paymentStatus}`,
      `Payment Date: ${new Date(order.paymentDate).toLocaleDateString()}`,
      `Expiry Date: ${new Date(order.expiryDate).toLocaleDateString()}`, 
      `Transaction ID: ${order.transactionId || "N/A"}`,
      `Order ID: ${order.orderId}`,
      `Amount Paid: ${amount} ${order.currency || 'INR'}`,
      `Order Date: ${new Date(order.createdAt).toLocaleString()}`,
      `Payment Gateway: ${order.paymentGateway || 'N/A'}`,
      `Installment Payment: ${order.installmentPayment ? 'Yes' : 'No'}`,
      `First Payment: ${order.firstPayment ? `${order.currency || 'INR'} ${order.firstPayment}` : 'N/A'}`,
      `Remaining Payment: ${order.remainingPayment ? `${order.currency || 'INR'} ${order.remainingPayment}` : 'N/A'}`,
    ];

    const lineHeight = 14;
    const startY = titleY + 30;
    let currentY = startY;

    content.forEach((line) => {
      const lineWidth = pdf.getTextWidth(line);
      const lineX = (pdfWidth - lineWidth) / 2;
      pdf.text(line, lineX, currentY);
      currentY += lineHeight;
    });

    const signatureImage =
      "https://static.vecteezy.com/system/resources/thumbnails/023/264/092/small/fake-hand-drawn-autographs-set-handwritten-signature-scribble-for-business-certificate-or-letter-isolated-illustration-vector.jpg";
    const signatureX = (pdfWidth - 150) / 2;
    const signatureY = pdfHeight - 130;
    pdf.addImage(signatureImage, "PNG", signatureX, signatureY, 50, 50);

    const labelText = "Instructor of FARZ ACADEMY";
    pdf.setFontSize(12);
    pdf.setFont("helvetica", "bold");
    const labelWidth = pdf.getTextWidth(labelText);
    const labelOffset = -35;
    const labelX = (pdfWidth - labelWidth) / 2 + labelOffset;
    const labelY = signatureY + 45;

    pdf.text(labelText, labelX, labelY);

    pdf.save(`PaymentDetails_${order.orderId}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  const amountDisplay = order.paymentGateway === "razorpay" ? (order.amount / 100).toFixed(2) : order.amount;

  return (
    <div className="text-center p-6 bg-slate-50 dark:bg-custum-black-body text-custom-orange dark:text-white min-h-screen">
      <h1 className="text-2xl font-semibold">Payment Details</h1>
      <div className="order-details mt-8 p-6 bg-zinc-100 border border-zinc-400 rounded shadow dark:bg-slate-800 dark:border-slate-600">
        <h2 className="text-xl font-bold mb-4">{order.courseId.title}</h2>
        <img
          className="w-full h-[200px] mb-6 rounded"
          src={order.courseId.thubline}
          alt={order.courseId.title}
        />
        <p><strong>Price:</strong> {order.courseId.price} {order.currency || 'INR'}</p>
        <p><strong>Discounted Price:</strong> {order.courseId.discount || 'N/A'} {order.currency || 'INR'}</p>
        <p><strong>Payment Status:</strong> {order.paymentStatus}</p>
        <p><strong>Payment Date:</strong> {new Date(order.paymentDate).toLocaleDateString()}</p>
        <p><strong>Expiry Date:</strong> {new Date(order.expiryDate).toLocaleDateString()}</p>
        <p><strong>Transaction ID:</strong> {order.transactionId || "N/A"}</p>
        <p><strong>Order ID:</strong> {order.orderId}</p>
        <p><strong>Amount Paid:</strong> {amountDisplay} {order.currency || 'INR'}</p>
        <p><strong>Order Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
        <p><strong>Payment Gateway:</strong> {order.paymentGateway || 'N/A'}</p>
        <p><strong>Installment Payment:</strong> {order.installmentPayment ? 'Yes' : 'No'}</p>
        <p><strong>First Payment:</strong> {order.firstPayment ? `${order.currency || 'INR'} ${order.firstPayment}` : 'N/A'}</p>
        <p><strong>Remaining Payment:</strong> {order.remainingPayment ? `${order.currency || 'INR'} ${order.remainingPayment}` : 'N/A'}</p>
      </div>
      <div className="mt-4 space-x-4">
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 dark:bg-blue-800 dark:hover:bg-blue-900"
          onClick={downloadPDF}
        >
          Download as PDF
        </button>
        <button
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 dark:bg-green-800 dark:hover:bg-green-900"
          onClick={handlePrint}
        >
          Print
        </button>
      </div>
    </div>
  );
};

export default PaymentDetails;