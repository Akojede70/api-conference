import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import PaystackPop from "@paystack/inline-js";
import {
  // AttendedIcon,
  CalendarIcon,
  // MissedIcon,
  PreviousIcon,
  StudyTime,
  UpcomingIcon,
} from "../../../assets/icon";
import Layout from "../../../components/layout/layout";
import { Button, Modal } from "../../../components/shared";
import { Services } from "../../../service";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { PAYSTACK_PUBLIC_KEY } from "../../../config/config";
import Alert from "../../../components/helpers/alert";
import { Congratulations } from "../../../assets/icon";
import paystack from "../../../assets/icon/paystack";
import monnify from "../../../assets/icon/monnify";
import referralPoint from "../../../assets/icon/referralPoint";
import { pointPayment, initializeMonnifyTransaction } from "../../../service/payment";

interface ReduxStore {
  auth: {
    userId: string;
    program: string;
    firstName: string;
    email: string;
    refPoint: number;
  };
}

interface PriceOption {
  period: string;
  type: string;
  amount: number;
  _id: string;
}

interface ClassItem {
  _id: string;
  title: string;
  program: string;
  duration: number;
  startDate: string;
  endDate: string;
  subscriptionValid: boolean;
  price: PriceOption[];
  instructorName?: string;
  topic?: string;
  createdAt?: string;
}

interface ClassCardProps {
  classItem: ClassItem;
  onJoin: () => void;
  onPayment: () => void;
  isPrevious?: boolean;
  activeTab: string;
}

// Subscription Modal Component
const SubscriptionModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  classItem: ClassItem;
  setReload: (value: boolean) => void;

  onSelectPlan: (amount: number | string, period: string) => void;
}> = ({
  isOpen,
  onClose,
  classItem,
  setReload,
  onSelectPlan: _onSelectPlan,
}) => {
  const { userId, program, firstName, email } = useSelector(
    (state: ReduxStore) => state?.auth,
  );

  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const [showCongratsModal, setShowCongratsModal] = useState(false);
  const [alert, setAlert] = useState<{
    message: string;
    status: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const refPoint = useSelector((state: ReduxStore) => state.auth.refPoint);
  const paymentOptions = [
    { name: "Paystack", icon: paystack },
    { name: "Monnify", icon: monnify },
    { name: "Referral Points", icon: referralPoint },
    // { name: "Flutterwave", icon: flutterwave },
  ];

  const handlePayment = async () => {
    if (!selectedPeriod || !selectedMethod)
      return setAlert({
        message: "Please select duration and payment method.",
        status: "error",
      });
    if (selectedMethod === "Paystack") {
      paystackPayment();
    } else if (selectedMethod === "Monnify") {
      monnifyPayment();
    } else if (selectedMethod === "Referral Points") {
      hanlePointPayment();
    }
  };

  // paystack section
  const paystackPayment = async () => {
    if (!selectedPeriod || !selectedMethod)
      return setAlert({
        message: "Please select payment method.",
        status: "error",
      });
    const selectedPrice = classItem.price.find(
      (p: any) => p.period.toLowerCase() === selectedPeriod.toLowerCase(),
    );

    if (!selectedPrice)
      return setAlert({
        message: "Invalid payment period selected.",
        status: "error",
      });

    const paystackPop = new PaystackPop();
    const reference = `REF-class-sub-${Math.floor(Math.random() * 100000)}`;
    paystackPop.newTransaction({
      key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY!,
      reference,
      amount: selectedPrice.amount * 100,
      email: String(email),
      metadata: {
        id: Number(userId),
        email: String(email),
        userId: Number(userId),
        userName: firstName,
        type: "live-class",
        subjects: [classItem.title],
        itemId: classItem._id,
        program,
        period: selectedPeriod,
        method: "payment",
        valuePrice: selectedPrice.amount,
      } as any,

      onSuccess: async () => {
        try {
          setShowLoadingModal(true);
          setShowLoadingModal(true);
          setReload(true);

          setTimeout(() => {
            setShowLoadingModal(false);
            setShowCongratsModal(true);

            setTimeout(() => {
              setShowCongratsModal(false);
              setSelectedMethod(null);
              setSelectedPeriod(null);
              onClose();
            }, 4000);
          }, 7000);
        } catch (_error) {
          setAlert({
            message: "Payment succeeded, but verification failed.",
            status: "error",
          });

          setLoading(false);
        }
      },
      onCancel: () => {
        setAlert({ message: "Payment cancelled", status: "error" });
      },
    });
  };

  // monnify section
  const monnifyPayment = async () => {
    if (!selectedPeriod || !selectedMethod)
      return setAlert({
        message: "Please select payment method.",
        status: "error",
      });
    const selectedPrice = classItem.price.find(
      (p: any) => p.period.toLowerCase() === selectedPeriod.toLowerCase(),
    );

    if (!selectedPrice)
      return setAlert({
        message: "Invalid payment period selected.",
        status: "error",
      });

    try {
      const { checkoutUrl } = await initializeMonnifyTransaction({
        amount: selectedPrice.amount,
        paymentDescription: `${classItem.title} - ${selectedPeriod}`,
        redirectUrl: window.location.href,
        metadata: {
          id: Number(userId),
          email: String(email),
          userId: Number(userId),
          userName: firstName,
          type: "live-class",
          subjects: [classItem.title],
          itemId: classItem._id,
          program,
          period: selectedPeriod,
          method: "payment",
          valuePrice: selectedPrice.amount,
        },
      });
      window.location.href = checkoutUrl;
    } catch (_error) {
      setAlert({
        message: "Unable to start Monnify payment. Please try again.",
        status: "error",
      });
    }
  };

  // point section
  const hanlePointPayment = async () => {
    // Implement referral point payment logic
    setShowLoadingModal(true);

    if (!selectedPeriod || !selectedMethod)
      return setAlert({
        message: "Please select duration and payment method.",
        status: "error",
      });
    const selectedPrice = classItem.price.find(
      (p: any) => p.period.toLowerCase() === selectedPeriod.toLowerCase(),
    );
    if (!selectedPrice)
      return setAlert({
        message: "Invalid payment period selected.",
        status: "error",
      });

    const method = "point";
    const id = userId;
    const payload = {
      userId: Number(userId),
      email: email,
      id: Number(id),
      userName: firstName,
      type: "live-class",
      subjects: [classItem.title],
      itemId: classItem._id,
      program,
      period: selectedPeriod,
      method,
      valuePrice: selectedPrice.amount,
      points: selectedPrice.amount,
    };
    try {
      await pointPayment(payload);
      setReload(true);
      setTimeout(() => {
        setShowLoadingModal(false);
        setShowCongratsModal(true);

        setTimeout(() => {
          setShowCongratsModal(false);
          setSelectedMethod(null);
          setSelectedPeriod(null);
          onClose();
        }, 4000);
      }, 7000);
    } catch (_error) {
      setShowLoadingModal(false);
      setAlert({
        message: "Point payment failed. Please try again.",
        status: "error",
      });
    }
  };

  return (
    <Modal open={isOpen} onClose={onClose}>
      {/* Loading Modal */}
      <Modal
        open={showLoadingModal}
        onClose={() => setShowLoadingModal(false)}
        className="w-[95%] md:w-[90%] lg:w-[45%]"
      >
        <div className="flex flex-col items-center justify-center gap-[20px] mt-[15%] mb-[10%]">
          {/* Spinner */}
          <div className="w-16 h-16 border-4 border-primaryBlue border-t-transparent rounded-full animate-spin" />
          <p className="text-2xl font-semibold text-[#333333] text-center">
            {/* Please wait, we’re processing your payment... */}
            Wait While Verifying Payment
          </p>
        </div>
      </Modal>

      {/* Congratulations Modal */}
      <Modal
        open={showCongratsModal}
        onClose={() => setShowCongratsModal(false)}
        className="w-[95%] md:w-[90%] lg:w-[45%]"
      >
        <div className="flex flex-col items-center justify-center gap-[20px] mt-[15%] mb-[10%]">
          <Congratulations />
          <p className="text-3xl font-bold text-[#333333]">Congratulations!</p>
          <div className="text-center text-[17px] w-full text-[#333333] leading-[25px]">
            <p>You have successfully subscribe to Jupeb Live class,</p>
          </div>
        </div>
      </Modal>

      {alert && <Alert message={alert.message} status={alert.status} />}

      <div
        className="bg-white w-full rounded-2xl p-6 sm:p-8 relative shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-4 right-5 text-gray-400 hover:text-gray-600 text-xl"
          onClick={() => {
            setSelectedMethod(null);
            setSelectedPeriod(null);
            setAlert(null);
            onClose();
          }}
        >
          ✕
        </button>

        <h2 className="text-lg sm:text-xl font-semibold mb-5  text-center text-gray-800">
          Select Payment Duration
        </h2>

        {/* Duration Plans */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8 mt-5">
          {classItem.price.map((priceOption, i: number) => (
            <div
              key={priceOption._id || i}
              onClick={() => setSelectedPeriod(priceOption.period)}
              className={`p-3 rounded-xl border space-y-2 transition-all cursor-pointer text-center 
                      ${
                        selectedPeriod === priceOption.period
                          ? "border-blue-600 bg-blue-50 shadow-sm"
                          : "border-gray-200 hover:border-blue-400"
                      }`}
            >
              <p className="font-semibold text-sm sm:text-base text-white rounded-lg bg-blue-500">
                {priceOption.period}
              </p>
              <div className="my-1 space-y-2">
                <p className="text-gray-500 line-through text-xs">
                  ₦{Math.round(priceOption.amount / (1 - ((i + 1) * 3) / 100))}
                </p>
                <p className="text-gray-700 font-bold text-lg">
                  ₦{priceOption.amount}
                </p>
              </div>
              <p className="text-xs bg-orange-100 text-orange-600 font-semibold py-1 rounded-md mt-2">
                {`${(i + 1) * 3}% discount`}
              </p>
            </div>
          ))}
        </div>

        {/* Payment Options */}
        <h2 className="text-lg sm:text-xl mt-14 font-semibold mb-4 text-center text-gray-800">
          Select Payment Method
        </h2>

        <div className="grid grid-cols-2 gap-3 mb-8">
          {paymentOptions.map(({ name, icon }) => (
            <button
              key={name}
              onClick={() => setSelectedMethod(name)}
              className={`flex items-center justify-center gap-2 border rounded-xl py-3 font-medium transition-all cursor-pointer ${
                selectedMethod === name
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-gray-200 hover:border-blue-400"
              }`}
            >
              {icon()}
              <span>
                {name} {name === "Referral Points" ? refPoint : ""}
              </span>
            </button>
          ))}
        </div>

        <Button
          color="bg-blue-600"
          textColor="text-white"
          className="w-full py-3 rounded-full text-sm sm:text-base"
          onClick={handlePayment}
          disabled={loading}
        >
          {loading ? "Processing..." : "Proceed to Payment"}
        </Button>

        <p className="text-xs text-center mt-4 text-gray-500">
          By continuing, you agree to our terms and privacy policy.
        </p>
      </div>
    </Modal>
  );
};

// Class Card Component
const ClassCard: React.FC<ClassCardProps> = ({
  classItem,
  onJoin,
  onPayment,
  activeTab,
  isPrevious = false,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusConfig = () => {
    if (isPrevious) {
      return {
        bg: "bg-[#4CB8514D]",
        text: "text-[#333333]",
        label: "Completed",
        buttonType: "recording",
      };
    }

    if (classItem.subscriptionValid) {
      return {
        bg: "bg-[#106EBE33]",
        text: "text-[#333333]",
        label: "Upcoming",
        buttonType: "join",
      };
    }

    return {
      bg: "bg-[#FF000033]",
      text: "text-[#333333]",
      label: "Not Subscribed",
      buttonType: "payment",
    };
  };

  const statusConfig = getStatusConfig();

  const isJoinEnabled = (() => {
    try {
      const now = new Date();
      const start = new Date(classItem.startDate);
      const end = new Date(classItem.endDate);
      return now >= start && now <= end;
    } catch (_e) {
      return false;
    }
  })();

  const renderButton = () => {
    if (statusConfig.buttonType === "join") {
      return (
        <Button
          color="bg-blue-600"
          textColor="text-white"
          rounded="lg"
          fullWidth={true}
          className="px-4 py-2 md:px-6 md:py-3 font-medium text-sm transition-colors hover:bg-blue-700"
          onClick={isJoinEnabled ? onJoin : undefined}
          disabled={!isJoinEnabled}
        >
          Join
        </Button>
      );
    }

    if (statusConfig.buttonType === "payment") {
      return (
        <Button
          color="bg-green-600"
          textColor="text-white"
          rounded="lg"
          fullWidth={true}
          className="px-4 py-2 md:px-6 md:py-3 font-medium text-sm transition-colors hover:bg-green-700"
          onClick={onPayment}
        >
          Make Payment
        </Button>
      );
    }

    if (statusConfig.buttonType === "recording") {
      return (
        <Button
          onClick={() => {}}
          fullWidth={true}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 md:px-6 md:py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
        >
          <span className="hidden sm:inline">Watch Recording</span>
          <span className="sm:hidden">Watch</span>
        </Button>
      );
    }

    return null;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mb-5 hover:shadow-md transition-shadow ">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex-1 w-full">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
            <div className="space-y-6">
              <h3 className="text-lg md:text-xl font-semibold text-gray-900">
                {classItem.title}
              </h3>
              <p className="text-gray-600 text-sm">{classItem.topic} </p>
            </div>

            <div className="space-y-7">
              <div
                className={`px-3 py-1 w-fit rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}
              >
                {statusConfig.label}
              </div>
              <div className="flex items-center gap-1 text-sm">
                <StudyTime />
                <span>{classItem.duration}mins</span>
              </div>
            </div>

            <div className="flex flex-col justify-end h-full">
              <div className="items-end">
                <div className="flex items-center gap-1 text-sm">
                  <CalendarIcon />
                  {activeTab === "previous" ? (
                    classItem.createdAt ? (
                      <span>{formatDate(classItem.createdAt)}</span>
                    ) : (
                      <span>N/A</span>
                    )
                  ) : (
                    <>
                      <span>{formatDate(classItem.startDate)}</span>{" "}
                      <span>to</span>{" "}
                      <span>{formatDate(classItem.endDate)}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-auto flex justify-end">
          <div className="w-full sm:w-40">{renderButton()}</div>
        </div>
      </div>
    </div>
  );
};

// Class Tabs Component
const ClassTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>("upcoming");
  const [upcomingClasses, setUpcomingClasses] = useState<ClassItem[]>([]);
  const [previousClasses, setPreviousClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const { userId, program } = useSelector((state: ReduxStore) => state?.auth);
  const [reload, setReload] = useState(false);

  const tabs = [
    {
      id: "upcoming",
      label: "Upcoming Class",
      mobileLabel: "Upcoming",
      icon: <UpcomingIcon />,
    },
    // {
    //   id: "attended",
    //   label: "Class Attended",
    //   mobileLabel: "Attended",
    //   icon: <AttendedIcon />,
    // },
    // {
    //   id: "missed",
    //   label: "Missed Class",
    //   mobileLabel: "Missed",
    //   icon: <MissedIcon />,
    // },
    {
      id: "previous",
      label: "Previous Class",
      mobileLabel: "Previous",
      icon: <PreviousIcon />,
    },
  ];

  const fetchClasses = useCallback(async () => {
    if (!userId || !program) return;

    setLoading(true);
    try {
      if (activeTab === "upcoming") {
        const response =
          await Services.liveClass.GetStudentUpcomingClassByStudentId(
            userId,
            program,
          );
        setUpcomingClasses(response.classes || []);
      } else if (activeTab === "previous") {
        const response =
          await Services.liveClass.GetStudentPreviousClassByStudentId(
            userId,
            program,
          );
        setPreviousClasses(response.previousClasses || []);
      }
      // Commented out - for future use
      // else if (activeTab === "attended") {
      //   const response = await Services.liveClass.GetStudentAttendedClasses(userId, program);
      //   setAttendedClasses(response.attendedClasses || []);
      // }
      // else if (activeTab === "missed") {
      //   const response = await Services.liveClass.GetStudentMissedClasses(userId, program);
      //   setMissedClasses(response.missedClasses || []);
      // }
    } finally {
      setLoading(false);
    }
  }, [activeTab, userId, program, reload]);

  useEffect(() => {
    fetchClasses();
    setCurrentPage(1); // Reset to first page when tab changes
  }, [activeTab, userId, program, fetchClasses]);

  const handleJoinClass = async (classItem: ClassItem) => {
    try {
      const payload = {
        studentId: userId,
        liveClassId: classItem._id,
        program: program,
      };

      const response = await Services.liveClass.joinLiveClass(payload);

      if (response.classLink) {
        window.open(response.classLink, "_blank");
      }
    } catch (_error) {
      Alert("Failed to join class. Please try again.", _error);
    }
  };

  const handleOpenPaymentModal = (classItem: ClassItem) => {
    setSelectedClass(classItem);
    setShowSubscriptionModal(true);
  };

  const handleSelectPlan = (_amount: number, _period: string) => {
    if (!selectedClass) return;

    setShowSubscriptionModal(false);
  };

  const getCurrentClasses = () => {
    return activeTab === "upcoming" ? upcomingClasses : previousClasses;
  };

  // Pagination logic
  const currentClasses = getCurrentClasses();
  const totalPages = Math.ceil(currentClasses.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedClasses = currentClasses.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="w-full">
      <div className="bg-[#E8E6E6] p-1 rounded-2xl lg:rounded-[50px] mb-6">
        <div className="flex flex-col sm:flex-row gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl lg:rounded-4xl font-medium text-sm transition-all duration-200 flex-1 justify-center ${
                activeTab === tab.id
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <span
                className={
                  activeTab === tab.id ? "text-gray-900" : "text-gray-500"
                }
              >
                {tab.icon}
              </span>
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.mobileLabel}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-gray-500">Loading classes...</p>
          </div>
        ) : currentClasses.length > 0 ? (
          <>
            <div>
              {paginatedClasses.map((classItem) => (
                <ClassCard
                  key={classItem._id}
                  classItem={classItem}
                  onJoin={() => handleJoinClass(classItem)}
                  onPayment={() => handleOpenPaymentModal(classItem)}
                  isPrevious={activeTab === "previous"}
                  activeTab={activeTab}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                    currentPage === 1
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Previous
                </button>

                <div className="flex gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-10 h-10 rounded-lg font-medium text-sm transition-colors ${
                          currentPage === page
                            ? "bg-blue-600 text-white"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        {page}
                      </button>
                    ),
                  )}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                    currentPage === totalPages
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <div className="mb-4">
              {tabs.find((tab) => tab.id === activeTab)?.icon}
            </div>
            <p className="text-lg font-medium mb-2">No classes found</p>
            <p className="text-sm text-center">
              You don't have any {activeTab} classes at the moment.
            </p>
          </div>
        )}
      </div>

      {/* Subscription Modal */}
      {selectedClass && (
        <SubscriptionModal
          isOpen={showSubscriptionModal}
          onClose={() => setShowSubscriptionModal(false)}
          classItem={selectedClass}
          onSelectPlan={handleSelectPlan}
          setReload={setReload}
        />
      )}
    </div>
  );
};

const LiveClass: React.FC = () => {
  return (
    <Layout>
      {/* Header Section */}
      <div className="w-full bg-white px-4 sm:px-6 lg:px-10 flex flex-col lg:flex-row justify-between items-start lg:items-center py-6 gap-4 mb-10">
        <p className="text-base pt-2 pb-2 lg:pb-4">
          Attend online classes of your preferred subject
        </p>

        {/* <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto"> */}
        <div className="w-full lg:text-right">
          <a
            href="https://chat.whatsapp.com/KX7jBGIvxZH9gBUEmpitcM?mode=wwt"
            target="_blank"
            rel="noopener noreferrer"
          >
            <button className="cursor-pointer text-[#fff] px-[10px] md:px-5 text-[20px] md:text-[15px] lg:text-[18px] rounded-[15px] p-[8px] md:p-auto md:h-auto  bg-green-500 sm:w-[227px] h-12">
              WhatsApp Community
            </button>
          </a>

          {/* <div className="w-full sm:w-auto">
            <input
              type="date"
              className="border border-[#E5E5E5] px-4 py-2 rounded-[20px] w-full sm:w-48 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              placeholder="Select date"
              aria-label="Select date"
            />
          </div> */}
        </div>
      </div>

      {/* </div> */}
      <div className="mt-10 px-4 sm:px-6 lg:px-10">
        <h1 className="font-bold">Benefits of Joining Live Classes</h1>
        <ul className="mt-4 list-disc ml-6">
          <li>
            Opportunity to ask questions and get instant clarification during
            the class
          </li>
          <li>
            Step-by-step explanation of all topics in 001, 002, 003 and 004.
          </li>
          <li>
            Live solving and discussion of likely JUPEB
            test/incourse/first-semester/mock/main Jupb exam and AOC questions
          </li>
          <li>
            Exam strategies and guidance for tests, incourse, mock, and main
            JUPEB exams
          </li>
          <li>
            Oppurtunities for you to drop questions or topics youdon't
            understand before the class which will be solved during the section
          </li>
          <li>
            Access to a dedicated WhatsApp community for support and updates
          </li>
          <li>Access to recorded Live class</li>
          <li>This class hold every last week of the month</li>
        </ul>
      </div>

      {/* <div className="bg-[#FF0808] px-4 sm:px-6 mx-4 sm:mx-6 rounded-lg h-auto sm:h-[130px] flex items-center py-4 sm:py-0 mt-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-start">
              <LiveIcon />
            </div>
            <div>
              <h2 className="text-white font-bold text-xl sm:text-2xl lg:text-3xl leading-tight">
                Organic Chemistry part II
              </h2>
              <p className="text-white/80 text-sm sm:text-lg mt-1">
                Chemistry Class
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-white/90 ml-0 sm:ml-4">
            <div className="rounded-full flex items-center justify-center">
              <TimeWhite />
            </div>
            <span className="text-sm sm:text-lg">Ongoing Class</span>
          </div>

          <div className="w-full sm:w-auto">
            <Button
              color="bg-white"
              textColor="text-[#FF0808]"
              fullWidth={true}
              rounded="lg"
              className="px-4 py-3 font-semibold text-sm hover:bg-gray-50 transition-colors w-full sm:w-32"
            >
              Join
            </Button>
          </div>
        </div>
      </div> */}

      <div className="px-4 sm:px-6 lg:px-10 mt-8 mb-28">
        <ClassTabs />
      </div>
    </Layout>
  );
};

export default LiveClass;
