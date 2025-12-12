// pages/customer/MakePayment.tsx
// @ts-nocheck

import { useState } from "react";
import {
  CreditCard,
  Building,
  User,
  Calendar,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import { SERVER_URL } from "../../utils/constants";

interface PaymentForm {
  policyNo: string;
  insSurname: string;
  insFirstname: string;
  transDate: string;
  subRisk: string;
  brokerName: string;
  insAddress: string;
  insMobilePhone: string;
  insEmail: string;
  startDate: string;
  amountPaid: string;
  coverType: string;
}

const MakePayment = () => {
  const [formData, setFormData] = useState<PaymentForm>({
    policyNo: "",
    insSurname: "",
    insFirstname: "",
    transDate: new Date().toISOString().split("T")[0],
    subRisk: "",
    brokerName: "",
    insAddress: "",
    insMobilePhone: "",
    insEmail: "",
    startDate: new Date().toISOString().split("T")[0],
    amountPaid: "",
    coverType: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleInputChange = (field: keyof PaymentForm, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    try {
      const paymentData = {
        ...formData,
        dOc_Num: 0, // Default value as per API
        amountPaid: parseFloat(formData.amountPaid),
        transDate: new Date(formData.transDate).toISOString(),
        startDate: new Date(formData.startDate).toISOString(),
      };

      const response = await fetch(`${SERVER_URL}/v1/Payments`, {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentData),
      });

      if (response.ok) {
        const result = await response.json();
        setMessage("Payment submitted successfully!");
        // Reset form
        setFormData({
          policyNo: "",
          insSurname: "",
          insFirstname: "",
          transDate: new Date().toISOString().split("T")[0],
          subRisk: "",
          brokerName: "",
          insAddress: "",
          insMobilePhone: "",
          insEmail: "",
          startDate: new Date().toISOString().split("T")[0],
          amountPaid: "",
          coverType: "",
        });
      } else {
        setMessage("Failed to submit payment. Please try again.");
      }
    } catch (error) {
      setMessage(
        "An error occurred. Please check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex-1 p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-800 mb-2">
            Make Payment
          </h1>
          <p className="text-gray-600">Submit your insurance payment</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800">
              Payment Details
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {message && (
              <div
                className={`mb-6 p-4 rounded-lg ${
                  message.includes("success")
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {message}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Policy Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-700 flex items-center gap-2">
                  <CreditCard size={20} />
                  Policy Information
                </h3>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Policy Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.policyNo}
                    onChange={(e) =>
                      handleInputChange("policyNo", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter policy number"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Cover Type *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.coverType}
                    onChange={(e) =>
                      handleInputChange("coverType", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Comprehensive, Third Party"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Sub Risk
                  </label>
                  <input
                    type="text"
                    value={formData.subRisk}
                    onChange={(e) =>
                      handleInputChange("subRisk", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter sub risk"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Amount Paid *
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    value={formData.amountPaid}
                    onChange={(e) =>
                      handleInputChange("amountPaid", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Insured Person Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-700 flex items-center gap-2">
                  <User size={20} />
                  Insured Person Details
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.insFirstname}
                      onChange={(e) =>
                        handleInputChange("insFirstname", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="First name"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Surname *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.insSurname}
                      onChange={(e) =>
                        handleInputChange("insSurname", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Surname"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Mail size={16} />
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.insEmail}
                    onChange={(e) =>
                      handleInputChange("insEmail", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="email@example.com"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Phone size={16} />
                    Mobile Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.insMobilePhone}
                    onChange={(e) =>
                      handleInputChange("insMobilePhone", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="+234 XXX XXX XXXX"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <MapPin size={16} />
                    Address
                  </label>
                  <textarea
                    value={formData.insAddress}
                    onChange={(e) =>
                      handleInputChange("insAddress", e.target.value)
                    }
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter full address"
                  />
                </div>
              </div>

              {/* Dates and Broker Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-700 flex items-center gap-2">
                  <Calendar size={20} />
                  Dates
                </h3>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Transaction Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.transDate}
                    onChange={(e) =>
                      handleInputChange("transDate", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) =>
                      handleInputChange("startDate", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-700 flex items-center gap-2">
                  <Building size={20} />
                  Broker Information
                </h3>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Broker Name
                  </label>
                  <input
                    type="text"
                    value={formData.brokerName}
                    onChange={(e) =>
                      handleInputChange("brokerName", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter broker name"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {isLoading ? "Processing Payment..." : "Submit Payment"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
};

export default MakePayment;
