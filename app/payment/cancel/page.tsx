"use client";

import React from "react";
import { useRouter } from "next/navigation";

const PaymentCancelPage: React.FC = () => {
  const router = useRouter();

  const handleRetryPayment = () => {
    router.push("/plans"); // redirect to pricing/checkout page
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-2xl transform transition-all duration-300 hover:scale-105">
        <div className="flex flex-col items-center">
          {/* Cancel Icon */}
          <div className="mx-auto h-24 w-24 text-red-500">
            <svg
              className="w-full h-full"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Payment Cancelled
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Your payment was not completed. You can retry the purchase anytime.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="mt-8 space-y-4">
          <button
            onClick={handleRetryPayment}
            className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200 ease-in-out transform hover:-translate-y-1 hover:shadow-lg"
          >
            Retry Payment
          </button>

          <button
            onClick={() => router.push("/dashboard")}
            className="w-full flex justify-center py-3 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300 transition-all duration-200 ease-in-out"
          >
            Back to Home
          </button>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Need help?{" "}
            <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
              Contact Support
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancelPage;
