import React, { useState, useEffect } from "react";
import { Button, Modal } from "../../../components/shared";
import PaystackPop from "@paystack/inline-js";
import paystack from "../../../assets/icon/paystack";
import monnify from "../../../assets/icon/monnify";
import referralPoint from "../../../assets/icon/referralPoint";
// import paystack from "../../../assets/icon/flutterwave";
// import alatpay from "../../../assets/icon/alatpay";
// import referralPoint from "../../../assets/icon/referralPoint";
import Alert from "../../../components/helpers/alert";
import { useSelector, useDispatch } from "react-redux";
import type { ReduxStore } from "../../../redux/store";
import { Congratulations } from "../../../assets/icon";
import { pointPayment, initializeMonnifyTransaction } from "../../../service/payment";
import { verifyMyDiscount } from "../../../service/discount";
import { setDiscounts } from "../../../redux/discount.slice";

interface PaymentOptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string | null;
  type: string | null;
  subject: any;
  userId: number | null;
  userName?: string;
  setReload: (value: boolean) => void;
  onPaymentResult?: (message: string, status: "success" | "error") => void;
}

const PaymentOptionModal: React.FC<PaymentOptionModalProps> = ({
  isOpen,
  onClose,
  userEmail,
  subject,
  userId,
  userName,
  onPaymentResult,
  setReload,
  type,
}) => {
  const dispatch = useDispatch();
  const { program } = useSelector((state: ReduxStore) => state.auth);
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const [showCongratsModal, setShowCongratsModal] = useState(false);
  const [alert, setAlert] = useState<{
    message: string;
    status: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingDiscount, setLoadingDiscount] = useState(false);
  const [discountApplied, setDiscountApplied] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [discount, setDiscount] = useState<{
    percentage: number;
    amountOff?: number;
  } | null>(null);
  const [discountCategory, setDiscountCategory] = useState<string | null>(null);

  const myDiscount = useSelector(
    (state: ReduxStore) => state.discount.discounts,
  );

  // Auto-populate first discount code field (not applied until user clicks Apply)
  useEffect(() => {
    if (myDiscount && myDiscount.length > 0) {
      const firstDiscount = myDiscount[0];
      setDiscountCode(firstDiscount.code);
      setDiscountCategory(firstDiscount.program);
    }
  }, [myDiscount]);

  // Auto-dismiss alert after 6 seconds
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  const verifyDiscount = async () => {
    try {
      setLoadingDiscount(true);
      const response = await verifyMyDiscount({
        userId,
        accountProgram: program,
        code: discountCode,
        type,
        program: discountCategory,
      });

      setDiscount({ percentage: response.data.percentage });

      setDiscountApplied(true);
      setAlert({
        message: `Discount code applied: ${response.data.percentage}% off`,
        status: "success",
      });
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Invalid discount code";

      // If discount code was already used, remove it from Redux
      if (errorMessage.includes("already been used")) {
        const updatedDiscounts = myDiscount.filter(
          (d: any) => d.code !== discountCode,
        );
        dispatch(setDiscounts({ data: updatedDiscounts }));
      }

      setDiscount(null);
      setAlert({
        message: errorMessage,
        status: "error",
      });
    } finally {
      setLoadingDiscount(false);
    }
  };

  const refPoint = useSelector((state: ReduxStore) => state.auth.refPoint);

  const priceArray = subject?.priceList || subject?.price || [];

  if (!isOpen || !Array.isArray(priceArray)) return null;

  // Calculate final amount with discount applied
  const selectedPrice = priceArray.find(
    (p: any) => p.period.toLowerCase() === selectedPeriod?.toLowerCase(),
  );
  const finalAmount = selectedPrice
    ? discount
      ? selectedPrice.amount * (1 - discount.percentage / 100)
      : selectedPrice.amount
    : null;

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

  // payment section
  const paystackPayment = async () => {
    if (!selectedPeriod || !selectedMethod)
      return setAlert({
        message: "Please select payment method.",
        status: "error",
      });

    if (!selectedPrice)
      return setAlert({
        message: "Invalid payment period selected.",
        status: "error",
      });
    const paystackPop = new PaystackPop();
    const reference = `REF-sub-${Math.floor(Math.random() * 100000)}`;
    paystackPop.newTransaction({
      key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY!,
      reference,
      amount: finalAmount * 100,
      email: String(userEmail),
      metadata: {
        id: Number(userId),
        email: String(userEmail),
        userId: Number(userId),
        userName: userName,
        type:
          type === "textbook"
            ? "book"
            : type === "pastquestion"
              ? "pastquestion"
              : "video",
        subjects: [subject.title],
        itemId: subject.id,
        program,
        period: selectedPeriod,
        method: "payment",
        valuePrice: selectedPrice.amount,
        discountCode: discount ? discountCode : "",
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
          }, 8000);
        } catch (_error) {
          setAlert({
            message: "Payment succeeded, but verification failed.",
            status: "error",
          });
          onPaymentResult?.(
            "Payment succeeded, but verification failed.",
            "error",
          );
          setLoading(false);
        }
      },
      onCancel: () => {
        // setAlert({ message: "Payment cancelled", status: "error" });
        onPaymentResult?.("Payment cancelled", "error");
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
    const selectedPrice = priceArray.find(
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
        paymentDescription: `${subject?.title || "Subscription"} - ${selectedPeriod}`,
        redirectUrl: window.location.href,
        metadata: {
          id: Number(userId),
          email: String(userEmail),
          userId: Number(userId),
          userName: userName,
          type:
            type === "textbook"
              ? "book"
              : type === "pastquestion"
                ? "pastquestion"
                : "video",
          subjects: [subject.title],
          itemId: subject.id,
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
    const method = "point";
    const id = userId;
    const payload = {
      userId,
      email: userEmail,
      id,
      userName,
      type:
        type === "textbook"
          ? "book"
          : type === "pastquestion"
            ? "pastquestion"
            : "video",
      subjects: [subject.title],
      itemId: subject.id,
      program,
      period: selectedPeriod,
      method,
      valuePrice: selectedPrice?.amount,
      points: finalAmount || selectedPrice?.amount,
      discountCode: discount ? discountCode : "",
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
      }, 8000);
    } catch (_error) {
      setShowLoadingModal(false);
      setAlert({
        message: "Point payment failed. Please try again.",
        status: "error",
      });
    }
  };
  const paymentOptions = [
    { name: "Paystack", icon: paystack },
    { name: "Monnify", icon: monnify },
    { name: "Referral Points", icon: referralPoint },
    // { name: "Flutterwave", icon: flutterwave },
  ];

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
            <p>You now have free access to your subject textbooks,</p>
            <p>past questions, and full exam practice resources.</p>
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
            setDiscount(null);
            setDiscountCode("");
            setDiscountApplied(false);
            onClose();
          }}
        >
          ✕
        </button>

        <h2 className="text-lg sm:text-xl font-semibold mb-5  text-center text-gray-800">
          Select Payment Duration
        </h2>
        <p className="text-sm text-center text-gray-500">
          Please Note that this subscription only cover for{" "}
          {type === "textbook"
            ? "Textbook and exam software practice access."
            : type === "pastquestion"
              ? "Past Question access"
              : "Video access"}
          . To subscribe for both textbook, past question, and video together at
          a cheaper price, please visit the subscription page{" "}
        </p>

        {/* Duration Plans */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8 mt-5">
          {priceArray
            .filter((p: any) => p.type === "subscription")
            .map((plan: any, i: number) => (
              <div
                key={plan._id || i}
                onClick={() => setSelectedPeriod(plan.period)}
                className={`p-3 rounded-xl border space-y-2 transition-all cursor-pointer text-center 
                  ${
                    selectedPeriod === plan.period
                      ? "border-blue-600 bg-blue-50 shadow-sm"
                      : "border-gray-200 hover:border-blue-400"
                  }`}
              >
                <p className="font-semibold text-sm sm:text-base text-white rounded-lg bg-blue-500">
                  {plan.period}
                </p>
                <div className="my-1 space-y-2">
                  <p className="text-gray-500 line-through text-xs">
                    ₦
                    {plan.oldAmount ||
                      Math.round(plan.amount / (1 - ((i + 1) * 3) / 100))}
                  </p>
                  <p className="text-gray-700 font-bold text-lg">
                    ₦{plan.amount}
                  </p>
                </div>
                <p className="text-xs bg-orange-100 text-orange-600 font-semibold py-1 rounded-md mt-2">
                  {plan.discount || `${(i + 1) * 3}% discount`}
                </p>
              </div>
            ))}
        </div>

        {/* Discount Code Section */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-2">
            Have a discount code?
          </p>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter code"
              className="flex-1 border rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
            />

            <button
              // onClick={applyDiscount}
              className={`bg-blue-600 text-white px-4  rounded-lg text-sm ${loadingDiscount ? "cursor-not-allowed opacity-50" : "hover:bg-blue-700 cursor-pointer"}`}
              onClick={verifyDiscount}
              disabled={loadingDiscount}
            >
              {loadingDiscount ? "Applying..." : "Apply"}
            </button>
          </div>

          {/* Show applied discount */}
          {discount && (
            <p className="text-green-600 text-sm mt-2">
              🎉 {discount.percentage}% discount{" "}
              {discountApplied ? "applied" : "available"}
            </p>
          )}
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

        {selectedPrice && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg text-center">
            <p className="text-sm text-gray-600">Amount to pay:</p>
            <p className="text-2xl font-bold text-gray-800">
              ₦{finalAmount ? Math.round(finalAmount) : selectedPrice.amount}
            </p>
            {discount && (
              <p className="text-xs text-green-600 mt-1">
                Discount: {discount.percentage}% off
              </p>
            )}
            {discount && (
              <p className="text-xs text-gray-500 mt-0.5">
                Original: ₦{selectedPrice.amount}
              </p>
            )}
          </div>
        )}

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

export default PaymentOptionModal;
