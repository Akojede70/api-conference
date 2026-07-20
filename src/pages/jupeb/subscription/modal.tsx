import React, { useEffect, useState } from "react";
import { Modal } from "../../../components/shared";
import { Button } from "../../../components/shared";
import { IconForReferral, PaystackIcon, MonnifyIcon } from "../../../assets/icon";
import PaystackPop from "@paystack/inline-js";
import { useSelector, useDispatch } from "react-redux";
import type { ReduxStore } from "../../../redux/store";
import { pointPayment, initializeMonnifyTransaction } from "../../../service/payment";
import { Congratulations } from "../../../assets/icon";
import Alert from "../../../components/helpers/alert";
import { verifyMyDiscount } from "../../../service/discount";
import { setDiscounts } from "../../../redux/discount.slice";

interface SummaryModalProps {
  open: boolean;
  onClose: () => void;
  summaryData?: {
    subjects?: string[];
    discount?: string | number;
    duration?: number | string;
    originalPrice?: number | string;
    price?: number | string;
    totalDiscount?: string;
    additionalService?: string;
    totalPrice?: string;
    balance?: number | string;
    valuePrice?: number[];
    videoTutorialSubjects?: string[];
    videoTutorialPrice?: number;
    hasVideoTutorial?: boolean;
  };
}

const PaymentSubscriptionModal: React.FC<SummaryModalProps> = ({
  open,
  onClose,
  summaryData,
}) => {
  const dispatch = useDispatch();
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const refPoint = useSelector((state: ReduxStore) => state.auth.refPoint);
  const userId = useSelector((state: ReduxStore) => state.auth.userId);
  const userEmail = useSelector((state: ReduxStore) => state.auth.email);
  const firstName = useSelector((state: ReduxStore) => state.auth.firstName);
  const lastName = useSelector((state: ReduxStore) => state.auth.lastName);
  const userName = `${firstName} ${lastName}`;
  const program = useSelector((state: ReduxStore) => state.auth.program);
  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const [showCongratsModal, setShowCongratsModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);
  const [alert, setAlert] = useState<{
    message: string;
    status: string;
  } | null>(null);
  const [loadingDiscount, setLoadingDiscount] = useState(false);
  const [discountApplied, setDiscountApplied] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [discount, setDiscount] = useState<{
    percentage: number;
    amountOff?: number;
  } | null>(null);
  const [finalPrice, setFinalPrice] = useState(0);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const myDiscount = useSelector(
    (state: ReduxStore) => state.discount.discounts,
  );
  const [discountCategory, setDiscountCategory] = useState<string | null>(null);

  // Auto-populate first discount code field (not applied until user clicks Apply)
  useEffect(() => {
    if (myDiscount && myDiscount.length > 0) {
      const firstDiscount = myDiscount[0];
      setDiscountCode(firstDiscount.code);
      setDiscountCategory(firstDiscount.program);
    }
  }, [myDiscount]);

  const verifyDiscount = async () => {
    try {
      setLoadingDiscount(true);
      const response = await verifyMyDiscount({
        userId,
        accountProgram: program,
        code: discountCode,
        type: "bundle",
        program: discountCategory,
      });

      setDiscount({ percentage: response.data.percentage });
      setDiscountApplied(true);

      const discountedAmount =
        totalPrice - (totalPrice * response.data.percentage) / 100;

      setAlert({
        message: `Discount code applied: ${response.data.percentage}% off (Save ₦${Math.round(totalPrice - discountedAmount)})`,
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

  const paymentOptions = [
    { name: "Paystack", icon: PaystackIcon },
    { name: "Monnify", icon: MonnifyIcon },
    { name: "Referral Points", icon: IconForReferral },
    // { name: "Flutterwave", icon: flutterwave },
  ];

  const setValuePrice =
    summaryData?.valuePrice && summaryData.valuePrice.length >= 1
      ? summaryData.valuePrice[0]
      : undefined;

  // Calculate total price including video tutorial
  const calculateTotalPrice = () => {
    const basePrice = Number(summaryData?.price || 0);
    const videoTutorialPrice = summaryData?.videoTutorialPrice || 0;
    return basePrice + videoTutorialPrice;
  };

  const totalPrice = calculateTotalPrice();

  // Calculate final price with discount
  const calculateFinalPrice = () => {
    let price = totalPrice;
    if (discount && discountApplied) {
      price = totalPrice - (totalPrice * discount.percentage) / 100;
    }
    return Math.round(price);
  };

  // Update final price whenever discount changes
  useEffect(() => {
    setFinalPrice(calculateFinalPrice());
  }, [discount, discountApplied, totalPrice]);

  // point payment
  const hanlePointPayment = async () => {
    // Implement referral point payment logic
    setShowLoadingModal(true);

    const method = "point";
    const id = userId;
    const payload = {
      userId,
      email: userEmail,
      id,
      userName,
      type: "multipurpose",
      subjects: summaryData?.subjects || [],
      videoTutorialSubjects: summaryData?.videoTutorialSubjects || [],
      itemId: "111111111",
      program,
      period: summaryData?.duration ? String(summaryData.duration) : "weekly",
      method,
      valuePrice: setValuePrice,
      points: discountApplied ? finalPrice : totalPrice,
      hasVideoTutorial: summaryData?.hasVideoTutorial || false,
      videoTutorialPrice: summaryData?.videoTutorialPrice || 0,
      discountCode: discountApplied ? discountCode : null,
      discountPercentage: discount?.percentage || 0,
    };
    try {
      const data = await pointPayment(payload);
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
    } catch (error) {
      setShowLoadingModal(false);
      setAlert({
        message: "Point payment failed. Please try again.",
        status: "error",
      });
    }
  };

  //paystack payment
  const paystackPayment = async () => {
    if (!selectedMethod)
      return setAlert({
        message: "Please select payment method.",
        status: "error",
      });

    const paystackPop = new PaystackPop();
    const reference = `REF-multipurpose-${Math.floor(Math.random() * 100000)}`;
    paystackPop.newTransaction({
      key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY!,
      reference,
      amount: (discountApplied ? finalPrice : totalPrice) * 100,
      email: String(userEmail),
      metadata: {
        id: Number(userId),
        email: String(userEmail),
        userId: Number(userId),
        userName: userName,
        type: "multipurpose",
        subjects: summaryData?.subjects || [],
        videoTutorialSubjects: summaryData?.videoTutorialSubjects || [],
        itemId: "111111111",
        program,
        period: summaryData?.duration ? String(summaryData.duration) : "weekly",
        method: "payment",
        valuePrice: setValuePrice,
        hasVideoTutorial: summaryData?.hasVideoTutorial || false,
        videoTutorialPrice: summaryData?.videoTutorialPrice || 0,
        discountCode: discountApplied ? discountCode : null,
        discountPercentage: discount?.percentage || 0,
      } as any,

      onSuccess: async (response: any) => {
        try {
          setShowLoadingModal(true);
          setShowLoadingModal(true);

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
        } catch (error) {
          setTimeout(() => {
            setAlert({
              message: "Payment succeeded, but verification failed.",
              status: "error",
            });
          }, 4000);
        }
      },
      onCancel: () => {
        setTimeout(() => {
          setAlert({
            message: "Payment Cancelled.",
            status: "error",
          });
        }, 4000);
      },
    });
  };

  // monnify payment
  const monnifyPayment = async () => {
    if (!selectedMethod)
      return setAlert({
        message: "Please select payment method.",
        status: "error",
      });

    try {
      const { checkoutUrl } = await initializeMonnifyTransaction({
        amount: totalPrice,
        paymentDescription: `Multipurpose subscription - ${summaryData?.duration || "weekly"}`,
        redirectUrl: window.location.href,
        metadata: {
          id: Number(userId),
          email: String(userEmail),
          userId: Number(userId),
          userName: userName,
          type: "multipurpose",
          subjects: summaryData?.subjects || [],
          videoTutorialSubjects: summaryData?.videoTutorialSubjects || [],
          itemId: "111111111",
          program,
          period: summaryData?.duration ? String(summaryData.duration) : "weekly",
          method: "payment",
          valuePrice: setValuePrice,
          hasVideoTutorial: summaryData?.hasVideoTutorial || false,
          videoTutorialPrice: summaryData?.videoTutorialPrice || 0,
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

  // pick method
  const handlePayment = async () => {
    if (!summaryData?.duration || !selectedMethod)
      return setAlert({
        message: "Please select duration and payment method.",
        status: "error",
      });

    setIsProcessingPayment(true);
    try {
      if (selectedMethod === "Paystack") {
        await paystackPayment();
      } else if (selectedMethod === "Monnify") {
        await monnifyPayment();
      } else if (selectedMethod === "Referral Points") {
        await hanlePointPayment();
      }
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      className="w-[95%] md:w-[90%] lg:w-[45%]"
    >
      <div className="px-[2%] bg-white rounded-[12px] p-[20px]">
        <div>
          <p className="text-[25px] text-primaryBlue font-bold">Summary</p>

          {/* Subjects */}
          <p className="pt-[20px] font-bold">Subjects</p>
          <div className="text-[13px] md:text-[18px] border-2 p-[12px] border-[#e8e8e8] flex justify-between rounded-[8px] mt-[10px]">
            <div className="text-[16px] md:flex gap-[25px] pl-[20px] pt-[5px] font-bold">
              {summaryData?.subjects?.map((subject, i) => (
                <p key={i}>{subject}</p>
              ))}
            </div>
            <div className="bg-primaryYellow rounded-[20px] p-[10px] md:px-[10px] text-[16px]">
              <p>
                {summaryData?.discount
                  ? `${summaryData.discount}%`
                  : "3% discount"}
              </p>
            </div>
          </div>

          {/* Additional Services */}
          <p className="pt-[20px] font-bold text-[14px] md:text-[18px]">
            Additional Services
          </p>
          <div className="border-2 p-[12px] border-[#e8e8e8] flex justify-between rounded-[8px] mt-[10px]">
            <div className="flex gap-[20px] pl-[20px] pt-[5px] font-bold text-[12px] md:text-[17px] flex-wrap">
              {summaryData?.hasVideoTutorial &&
              summaryData?.videoTutorialSubjects &&
              summaryData.videoTutorialSubjects.length > 0 ? (
                <div className="flex flex-col gap-[8px]">
                  <p>Video Tutorial:</p>
                  <div className="flex gap-[10px] flex-wrap">
                    {summaryData.videoTutorialSubjects.map((subject, i) => (
                      <span
                        key={i}
                        className="text-[12px] bg-blue-50 px-3 py-1 rounded-full"
                      >
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-gray-400">None</p>
              )}
            </div>
          </div>

          {/* Duration */}
          <p className="pt-[20px] font-bold text-[14px] md:text-[18px]">
            Duration
          </p>
          <div className="border-2 p-[12px] border-[#e8e8e8] flex justify-between rounded-[8px] mt-[10px] text-[13px] md:text-[20px]">
            <div className="flex gap-[25px] pl-[20px] pt-[5px] font-bold">
              <p>{summaryData?.duration || "1 Month"}</p>
            </div>

            <div className="bg-primaryYellow rounded-[20px] p-[5px] px-[2%] text-[16px]">
              <p>
                {summaryData?.discount
                  ? `${summaryData.discount}%`
                  : "3% discount"}
              </p>
            </div>

            <div className="font-bold pt-[2%] md:pt-[1%] lg:pt-0">
              {summaryData?.price || "N5,000"}
            </div>
          </div>
        </div>

        {/* Summary Total Section */}
        <div className="w-full text-[16px] md:text-[20px] flex justify-end gap-[15px] mt-[4%]">
          <div className="text-left flex flex-col gap-[20px] font-bold">
            <p>Book & PQ Price</p>
            {summaryData?.hasVideoTutorial &&
              summaryData?.videoTutorialPrice &&
              summaryData.videoTutorialPrice > 0 && <p>Video Tutorial</p>}
            <p>Total Price</p>
            <p>Total discount</p>
          </div>
          <div className="flex items-end flex-col gap-[20px]">
            <p>
              {summaryData && summaryData.price && summaryData.originalPrice
                ? Number(summaryData.price) +
                  (Number(summaryData.originalPrice) -
                    Number(summaryData.price))
                : 0}
            </p>
            {summaryData?.hasVideoTutorial &&
              summaryData?.videoTutorialPrice &&
              summaryData.videoTutorialPrice > 0 && (
                <p className="font-bold">
                  ₦{summaryData.videoTutorialPrice.toLocaleString()}
                </p>
              )}
            <p>
              {summaryData && summaryData.originalPrice
                ? Number(summaryData.originalPrice) +
                  (summaryData.videoTutorialPrice || 0)
                : 0}
            </p>

            <p>
              <span className="font-bold  md:pl-0"></span>{" "}
              {summaryData &&
              summaryData.originalPrice != null &&
              summaryData.price != null
                ? `${
                    Number(summaryData.originalPrice) -
                    Number(summaryData.price)
                  }`
                : ""}{" "}
              (
              {summaryData?.discount
                ? `${summaryData.discount}%`
                : "3% discount"}
              )
            </p>
          </div>
        </div>

        <div className="border border-[#e8e8e8] w-full my-[5%] md:my-[2%]" />

        <div className="flex justify-end gap-[125px] md:gap-[195px]  lg:gap-[230px] font-bold text-[15px] md:text-[20px]">
          <p>Balance to pay</p>
          <div className="flex flex-col items-end">
            {discountApplied && discount ? (
              <>
                <p className="line-through text-gray-500 text-sm">
                  ₦{totalPrice.toLocaleString()}
                </p>
                <p className="text-green-600">₦{finalPrice.toLocaleString()}</p>
              </>
            ) : (
              <p>₦{totalPrice.toLocaleString()}</p>
            )}
          </div>
        </div>

        {/* Discount Code Section */}
        <div className="mb-6 mt-7">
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

        {/* Payment Methods */}
        <div className="text-[14px] md:text-[16px] mt-[15px] lg:mt-[12%]">
          <p className="font-bold">Select Payment Method</p>
          <div className="grid grid-cols-2 gap-3 mb-8 mt-12">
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
        </div>

        {discountApplied && discount && (
          <div className="mb-4 p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
            <p className="text-sm text-gray-600 mb-2">Discount Summary</p>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs text-gray-500">Original Price</p>
                <p className="text-lg font-bold line-through text-gray-500">
                  ₦{totalPrice.toLocaleString()}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-green-600">
                  -{discount.percentage}%
                </p>
                <p className="text-xs text-gray-600">Discount</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Final Price</p>
                <p className="text-lg font-bold text-green-600">
                  ₦{finalPrice.toLocaleString()}
                </p>
              </div>
            </div>
            <p className="text-xs text-green-600 mt-2 text-center">
              You saved: ₦{(totalPrice - finalPrice).toLocaleString()}
            </p>
          </div>
        )}

        <div className="text-[15px] md:text-[22px] mt-[4%] mb-[2%]">
          <Button onClick={handlePayment} disabled={isProcessingPayment}>
            {isProcessingPayment ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Processing...
              </>
            ) : discountApplied ? (
              <>
                Pay ₦{finalPrice.toLocaleString()} Now
                <span className="line-through text-sm ml-2">
                  ₦{totalPrice.toLocaleString()}
                </span>
              </>
            ) : (
              `Pay ₦${totalPrice.toLocaleString()} Now`
            )}
          </Button>
        </div>
      </div>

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
            <p>
              You now have access to
              {summaryData?.subjects?.map((subject, i) => (
                <p key={i}>{subject}</p>
              ))}
              subject textbooks, past questions, and full exam practice
              resources.
            </p>
          </div>
        </div>
      </Modal>

      {alert && <Alert message={alert.message} status={alert.status} />}
    </Modal>
  );
};

export default PaymentSubscriptionModal;
