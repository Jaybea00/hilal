//@ts-nocheck

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Users,
  Package,
  Shield,
  Settings,
  MessageSquare,
  Ticket,
  Building,
  Banknote,
  UserCheck,
  RefreshCw,
  AlertCircle,
  TrendingUp,
} from "lucide-react";

import apiCall from "../utils/api-call";
import { AxiosError } from "axios";
import CustomerDashboard from "./customer/CustomerDashboard";

// Helper functions
const handleApiError = (error: any): string => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  return error.message || "An unexpected error occurred";
};

const Dashboard = () => {
  
  const navigate = useNavigate();

  const showAuthError = useSelector((state: any) => state.auth?.showAuthError);
  const authState = useSelector((state: any) => state.auth);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalInsured: 0,
    totalPayments: 0,
    individualActivePolicies: 0,
    groupActivePolicies: 0,
    totalActivePolicies: 0,
    pendingTickets: 0,
    unreadMessages: 0,
  });

  const token = localStorage.getItem("token");
  const hasToken = !!token;

  // Get user role from localStorage or Redux store
  const getUserRole = () => {
    // First try from localStorage (set during login)
    const storedRole = localStorage.getItem("userRole");
    if (storedRole) {
      return storedRole.toLowerCase();
    }
    
    // Then try from Redux store
    if (authState?.user) {
      const user = authState.user;
      if (user.roles && Array.isArray(user.roles) && user.roles.length > 0) {
        return user.roles[0]?.toLowerCase() || 'agent';
      }
      if (user.role) {
        return user.role.toLowerCase();
      }
      if (user.userType) {
        return user.userType.toLowerCase();
      }
    }
    
    return 'agent'; // default
  };

  const userRole = getUserRole();

  // If user is customer, show CustomerDashboard
  if (userRole === 'customer') {
    return <CustomerDashboard />;
  }

  // Check for token on mount
  useEffect(() => {
    if (!hasToken) {
      console.warn("No authentication token found");
      setError("Please log in to view dashboard data");
      setLoading(false);
    }
  }, [hasToken]);

  // Redirect to login if auth error is shown
  useEffect(() => {
    if (showAuthError) {
      console.log("Auth error detected, redirecting to login...");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    }
  }, [showAuthError, navigate]);

  // Fetch dashboard data - Claims completely removed
  useEffect(() => {
    if (!hasToken) {
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log("Fetching dashboard data from endpoints...");

        const results = await Promise.allSettled([
          apiCall.get("/Dashboard/total_insured"),
          apiCall.get("/Dashboard/total_payments"),
          apiCall.get("/Dashboard/individual/active_policies"),
          apiCall.get("/Dashboard/group/active_policies"),
        ]);

        console.log("Dashboard API results:", results);

        // Handle total insured
        let totalInsured = 0;
        if (results[0].status === "fulfilled") {
          const response = (results[0] as PromiseFulfilledResult<any>).value;
          totalInsured = response.data?.total_insured || 0;
          console.log("Total Insured:", totalInsured);
        } else {
          console.error(
            "Total Insured fetch failed:",
            (results[0] as PromiseRejectedResult).reason
          );
        }

        // Handle total payments
        let totalPayments = 0;
        if (results[1].status === "fulfilled") {
          const response = (results[1] as PromiseFulfilledResult<any>).value;
          totalPayments = response.data?.total_payments || 0;
          console.log("Total Payments:", totalPayments);
        } else {
          console.error(
            "Total Payments fetch failed:",
            (results[1] as PromiseRejectedResult).reason
          );
        }

        // Handle individual active policies
        let individualActivePolicies = 0;
        if (results[2].status === "fulfilled") {
          const response = (results[2] as PromiseFulfilledResult<any>).value;
          individualActivePolicies = response.data?.total_active_policies || 0;
          console.log("Individual Active Policies:", individualActivePolicies);
        } else {
          console.error(
            "Individual Active Policies fetch failed:",
            (results[2] as PromiseRejectedResult).reason
          );
        }

        // Handle group active policies
        let groupActivePolicies = 0;
        if (results[3].status === "fulfilled") {
          const response = (results[3] as PromiseFulfilledResult<any>).value;
          groupActivePolicies = response.data?.total_active_policies || 0;
          console.log("Group Active Policies:", groupActivePolicies);
        } else {
          console.error(
            "Group Active Policies fetch failed:",
            (results[3] as PromiseRejectedResult).reason
          );
        }

        // Calculate total active policies
        const totalActivePolicies =
          individualActivePolicies + groupActivePolicies;

        // Handle failed requests
        const failedEndpoints = [
          "total-insured",
          "total-payments",
          "individual-active-policies",
          "group-active-policies",
        ].filter((_, i) => results[i]?.status === "rejected");

        if (failedEndpoints.length > 0) {
          console.warn(`Failed to fetch: ${failedEndpoints.join(", ")}`);
        }

        // Update stats with actual API data (claims completely removed)
        setStats({
          totalInsured,
          totalPayments,
          individualActivePolicies,
          groupActivePolicies,
          totalActivePolicies,
          pendingTickets: 0, // TODO: Implement tickets API when available
          unreadMessages: 0, // TODO: Implement messages API when available
        });

        // Check for failures and set appropriate error message
        const failedEndpointsForError = [
          "total-insured",
          "total-payments",
          "individual-active-policies",
          "group-active-policies",
        ]
          .filter((_, i) => results[i]?.status === "rejected")
          .map((endpoint) => endpoint);

        if (failedEndpointsForError.length > 0) {
          setError(
            `Unable to load data from: ${failedEndpointsForError.join(", ")}`
          );
          console.warn("Failed endpoints:", failedEndpointsForError);
        } else {
          console.log("All dashboard data loaded successfully");
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);

        const errorMessage = handleApiError(err);
        setError(errorMessage);

        if (err instanceof AxiosError && err.response?.status === 401) {
          console.log("Authentication error detected");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate, hasToken]);

  const quickActions = [
    {
      name: "Manage Customers",
      path: "/csu/customers",
      icon: Users,
      description: "View and manage customer accounts",
      color: "bg-blue-500",
    },
    {
      name: "Product Management",
      path: "/admin/products",
      icon: Package,
      description: "Configure insurance products",
      color: "bg-green-500",
    },
    {
      name: "Security Settings",
      path: "/admin/security",
      icon: Shield,
      description: "Manage system security",
      color: "bg-red-500",
    },
    {
      name: "Company Profile",
      path: "/admin/company",
      icon: Building,
      description: "Update company information",
      color: "bg-blue-500",
    },
    {
      name: "Messaging",
      path: "/csu/messaging",
      icon: MessageSquare,
      description: "Check customer messages",
      color: "bg-yellow-500",
    },
    {
      name: "Support Tickets",
      path: "/csu/tickets",
      icon: Ticket,
      description: "Handle support requests",
      color: "bg-indigo-500",
    },
    {
      name: "System Features",
      path: "/admin/features",
      icon: Settings,
      description: "Configure system features",
      color: "bg-gray-500",
    },
    {
      name: "System Settings",
      path: "/admin/settings",
      icon: Settings,
      description: "General system settings",
      color: "bg-pink-500",
    },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const StatCard = ({
    number,
    label,
    icon: Icon,
    gradient,
  }: {
    number: string | number;
    label: string;
    icon: React.ElementType;
    gradient: string;
  }) => (
    <div className="bg-white rounded-lg p-4 sm:p-6 border border-gray-200 flex items-center gap-3 sm:gap-4 transition-all duration-200 hover:shadow-md">
      <div
        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center text-white ${gradient}`}
      >
        <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xl sm:text-2xl font-bold text-gray-900 truncate">
          {number}
        </div>
        <div className="text-xs sm:text-sm text-gray-600 mt-1 truncate">
          {label}
        </div>
      </div>
    </div>
  );

  const StatCardSkeleton = () => (
    <div className="bg-white rounded-lg p-4 sm:p-6 border border-gray-200 flex items-center gap-3 sm:gap-4 animate-pulse">
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gray-200"></div>
      <div className="flex-1">
        <div className="h-6 sm:h-7 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    </div>
  );

  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50">
      <div className="overflow-y-auto p-4 sm:p-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6 sm:mb-8">
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Dashboard {userRole !== 'agent' && `(${userRole})`}
            </h1>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">
              Welcome to your insurance management system
            </p>

            {/* Warnings and Alerts */}
            {!hasToken && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="text-red-800 font-medium text-sm">
                    Not Authenticated
                  </div>
                  <div className="text-red-600 text-xs mt-1">
                    Please log in to view live data
                  </div>
                </div>
                <button
                  onClick={() => navigate("/login")}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs font-medium"
                >
                  Login
                </button>
              </div>
            )}

            {error && (
              <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="text-orange-800 font-medium text-sm">
                    {error}
                  </div>
                </div>
                <button
                  onClick={handleRetry}
                  className="flex items-center gap-1 text-orange-800 hover:text-orange-900 text-xs font-medium"
                >
                  <RefreshCw className="w-3 h-3" />
                  Retry
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Statistics Grid - Updated with 3 cards instead of 4 (claims removed) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {loading ? (
            <>
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </>
          ) : (
            <>
              <StatCard
                number={stats.totalInsured.toLocaleString()}
                label="Total Insured"
                icon={Users}
                gradient="bg-gradient-to-br from-blue-500 to-blue-600"
              />
              <StatCard
                number={formatCurrency(stats.totalPayments)}
                label="Total Payments"
                icon={Banknote}
                gradient="bg-gradient-to-br from-green-500 to-teal-600"
              />
              <StatCard
                number={stats.totalActivePolicies.toLocaleString()}
                label="Active Policies"
                icon={TrendingUp}
                gradient="bg-gradient-to-br from-emerald-500 to-green-600"
              />
            </>
          )}
        </div>

        {/* Policy Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {loading ? (
            <>
              <StatCardSkeleton />
              <StatCardSkeleton />
            </>
          ) : (
            <>
              <StatCard
                number={stats.individualActivePolicies.toLocaleString()}
                label="Individual Active Policies"
                icon={UserCheck}
                gradient="bg-gradient-to-br from-blue-500 to-blue-600"
              />
              <StatCard
                number={stats.groupActivePolicies.toLocaleString()}
                label="Group Active Policies"
                icon={Users}
                gradient="bg-gradient-to-br from-green-500 to-teal-600"
              />
            </>
          )}
        </div>

        {/* Quick Access Grid */}
        <div className="bg-white rounded-lg p-4 sm:p-6 border border-gray-200 mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4 sm:mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Quick Access
            </h2>
            <p className="text-sm text-gray-600">
              Navigate to different system modules
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {quickActions.map((action) => {
              const IconComponent = action.icon;
              return (
                <Link
                  key={action.name}
                  to={action.path}
                  className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all duration-200 group"
                >
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-white ${action.color} flex-shrink-0`}
                  >
                    <IconComponent className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm group-hover:text-blue-600 truncate">
                      {action.name}
                    </h3>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                      {action.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Support Overview */}
          <div className="space-y-4 sm:space-y-6">
            <div className="bg-white rounded-lg p-4 sm:p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Support Overview
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Ticket className="w-4 h-4 text-orange-600 flex-shrink-0" />
                    <span className="text-sm text-gray-700">
                      Pending Tickets
                    </span>
                  </div>
                  <span className="font-semibold text-orange-600">
                    {stats.pendingTickets}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span className="text-sm text-gray-700">
                      Unread Messages
                    </span>
                  </div>
                  <span className="font-semibold text-blue-600">
                    {stats.unreadMessages}
                  </span>
                </div>
              </div>
              <Link
                to="/csu/tickets"
                className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white text-center py-2 rounded-lg text-sm font-medium transition-colors block"
              >
                Manage Support
              </Link>
            </div>

            {/* Admin Quick Actions */}
            <div className="bg-white rounded-lg p-4 sm:p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Admin Actions
              </h3>
              <div className="space-y-2">
                <Link
                  to="/admin/security"
                  className="flex items-center gap-3 p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <Shield className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <span className="truncate">Security Settings</span>
                </Link>
                <Link
                  to="/admin/company"
                  className="flex items-center gap-3 p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <Building className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="truncate">Company Profile</span>
                </Link>
                <Link
                  to="/admin/features"
                  className="flex items-center gap-3 p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <Settings className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  <span className="truncate">System Features</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Policy Statistics - Updated to remove claims card */}
          <div className="lg:col-span-2 bg-white rounded-lg p-4 sm:p-6 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">
              Policy Overview
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Summary Cards - Removed claims card */}
              <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-900">
                    Individual Policies
                  </span>
                  <UserCheck className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-2xl font-bold text-blue-900">
                  {stats.individualActivePolicies.toLocaleString()}
                </div>
                <div className="text-xs text-blue-700 mt-1">
                  Active policies
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-900">
                    Group Policies
                  </span>
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-2xl font-bold text-blue-900">
                  {stats.groupActivePolicies.toLocaleString()}
                </div>
                <div className="text-xs text-blue-700 mt-1">
                  Active policies
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-green-900">
                    Total Payments
                  </span>
                  <Banknote className="w-5 h-5 text-green-600" />
                </div>
                <div className="text-xl font-bold text-green-900">
                  {formatCurrency(stats.totalPayments)}
                </div>
                <div className="text-xs text-green-700 mt-1">
                  Revenue collected
                </div>
              </div>

              {/* Removed the claims card from this section */}
            </div>

            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-600">
                    Total Insured Customers
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mt-1">
                    {stats.totalInsured.toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">
                    Total Active Policies
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mt-1">
                    {stats.totalActivePolicies.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
