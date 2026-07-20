import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button, Modal } from "../../../components/shared";
import { Services } from "../../../service";
import { useSelector } from "react-redux";
import type { ReduxStore } from "../../../redux/store";
import { statesAndLGAs } from "../../../utils/constants";

import PaystackPop from "@paystack/inline-js";
// import { subscription } from "../../../service/subscription";
// import type { PayStackWebhookInterface } from "../../../types/subscription";
import Alert from "../../../components/helpers/alert";
import { getDeliveryRange } from "../../../utils/getDeliveryRange";
import Spinner from "../../../components/helpers/spinner";
import type {
  BookOrderSubjectItem,
  GetHardCopyModalProps,
} from "../../../types/textbook";
import { PaystackIcon, MonnifyIcon } from "../../../assets/icon";
import { initializeMonnifyTransaction } from "../../../service/payment";

type StateName = keyof typeof statesAndLGAs;

const MAX_QTY_PER_TITLE = 99;

export const GetHardCopyModal: React.FC<GetHardCopyModalProps> = ({
  open,
  onClose,
  onPaymentResult,
  type,
}) => {
  const {
    userId,
    program,
    email,
    firstName, lastName
  } = useSelector((state: ReduxStore) => state.auth);
  /** Selected titles → quantity (each selected line has qty ≥ 1). */
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [state, setState] = useState<StateName | "">("");
  const [lga, setLga] = useState("");
  const [nearestPark, setNearestPark] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedMethod, setSelectedMethod] = useState<"Paystack" | "Monnify">(
    "Paystack",
  );
  const [loading, setLoading] = useState<{ bookList: boolean }>({
    bookList: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const [showCongratsModal, setShowCongratsModal] = useState(false);
  const [bookList, setBookList] = useState<
    {
      id: string;
      title: string;
      coverImage: string;
      amount: number;
      subcategory: string;
      bookId: string;
    }[]
  >([]);

  const [alert, setAlert] = useState<{
    message: string;
    status: string;
  } | null>(null);

  const { rangeText } = getDeliveryRange(5, 7);

  const selectedTitles = Object.keys(quantities).filter(
    (t) => (quantities[t] ?? 0) > 0,
  );

  const resetForm = () => {
    setQuantities({});
    setState("");
    setLga("");
    setNearestPark("");
    setPhoneNumber("");
    setDropdownOpen(false);
  };

  const category = program;
  const deliveryFee = 2000;

  const getBookList = async () => {
    try {
      setLoading((prev) => ({ ...prev, bookList: true }));

      const response = await Services.textbook.GetHardCopyList(
        userId,
        category,
        type,
      );
      // console.log("Hard copy book list response:", response);

      setBookList(response.textbooks);
    } catch (error) {
      void error;
      // console.error("Error fetching book list:", error);
    } finally {
      setLoading((prev) => ({ ...prev, bookList: false }));
    }
  };

  const toggleDropdown = () => setDropdownOpen(!dropdownOpen);

  const toggleSelection = (title: string) => {
    setQuantities((prev) => {
      if (prev[title] && prev[title]! > 0) {
        const { [title]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [title]: 1 };
    });
  };

  const adjustQuantity = (title: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[title] ?? 0;
      const next = current + delta;
      if (next < 1) {
        const { [title]: _r, ...rest } = prev;
        return rest;
      }
      return { ...prev, [title]: Math.min(next, MAX_QTY_PER_TITLE) };
    });
  };

  const setQuantityForTitle = (title: string, raw: string) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed) || parsed < 1) {
      setQuantities((prev) => {
        const { [title]: _r, ...rest } = prev;
        return rest;
      });
      return;
    }
    const q = Math.min(parsed, MAX_QTY_PER_TITLE);
    setQuantities((prev) => ({ ...prev, [title]: q }));
  };

  const handleSubmit = async () => {
    const minTitles = type === "pastquestion" ? 3 : 1;
    if (selectedTitles.length < minTitles) {
      setAlert({
        message: `Please select at least ${
          type === "pastquestion" ? "3 past questions" : "1 textbook"
        } before proceeding.`,
        status: "error",
      });
      setTimeout(() => {
        setAlert(null);
      }, 5000);
      return;
    }
    if (
      selectedTitles.length === 0 ||
      !state ||
      !lga ||
      !nearestPark ||
      !phoneNumber
    ) {
      setAlert({
        message: "Please fill all required fields before proceeding.",
        status: "error",
      });
      setTimeout(() => {
        setAlert(null);
      }, 5000);
      return;
    }

    const orderFee = selectedTitles.reduce((sum, title) => {
      const book = bookList.find((b) => b.title === title);
      const q = quantities[title] ?? 0;
      return sum + (book?.amount || 0) * q;
    }, 0);

    const totalPrice = orderFee + deliveryFee;

    // BookOrder.titles is a Mongoose embedded array of { name, quantity,
    // valuePrice } — sending plain title strings fails Mongoose casting.
    const orderTitles: BookOrderSubjectItem[] = selectedTitles.map((title) => {
      const book = bookList.find((b) => b.title === title);
      return {
        name: title,
        quantity: quantities[title] ?? 0,
        valuePrice: book?.amount ?? 0,
      };
    });

    const metadata = {
      type: "book-order",
      email: String(email),
      id: userId,
      userName: `${firstName} ${lastName}`,
      userId,
      subjects: orderTitles,
      program,
      period: "one-time-payment",
      method: "payment",
      nearestPark,
      state,
      localGovernment: lga,
      phoneNumber,
      deliveryFee,
      orderFee,
      product: type,
      date: rangeText,
    };

    if (selectedMethod === "Monnify") {
      setSubmitting(true);
      try {
        const { checkoutUrl } = await initializeMonnifyTransaction({
          amount: totalPrice,
          paymentDescription: `${type === "pastquestion" ? "Past question" : "Textbook"} hard copy order`,
          redirectUrl: window.location.href,
          metadata,
        });
        window.location.href = checkoutUrl;
      } catch (error) {
        void error;
        setSubmitting(false);
        setAlert({
          message: "Unable to start Monnify payment. Please try again.",
          status: "error",
        });
        setTimeout(() => {
          setAlert(null);
        }, 5000);
      }
      return;
    }

    const reference = `REF-order-${Math.floor(Math.random() * 100000)}`;

    const paystack = new PaystackPop();

    setSubmitting(true);

    paystack.newTransaction({
      key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY!,
      email: String(email),
      amount: totalPrice * 100,
      reference,
      metadata: metadata as any,
      onSuccess: async () => {
        setSubmitting(false);
        setShowLoadingModal(true);

        try {
          // Simulate loading for 7 seconds, then success modal
          setTimeout(() => {
            setShowLoadingModal(false);
            setShowCongratsModal(true);

            setTimeout(() => {
              setShowCongratsModal(false);
              resetForm();
              onClose();
            }, 7000);
          }, 7000);
        } catch (error) {
          void error;
          setAlert({
            message: "Payment succeeded, but verification failed.",
            status: "error",
          });
          onPaymentResult(
            "Payment succeeded, but verification failed.",
            "error",
          );
          setAlert(null);
        }
      },
      onCancel: () => {
        setSubmitting(false);
        setAlert({ message: "Payment cancelled", status: "error" });
        onPaymentResult("Payment cancelled", "error");
        setAlert(null);
      },
    });
  };

  useEffect(() => {
    if (userId && open) getBookList();
  }, [userId, open]);

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setState(e.target.value as StateName);
    setLga("");
  };

  // per textbook + ₦1500 delivery
  // const bookPrice = 5500;
  const orderSubtotal = selectedTitles.reduce((sum, title) => {
    const book = bookList.find((b) => b.title === title);
    const q = quantities[title] ?? 0;
    return sum + (book?.amount || 0) * q;
  }, 0);

  const totalPrice = orderSubtotal + deliveryFee;

  return (
    <Modal open={open} onClose={onClose}>
      {/* Loading Modal */}
      <Modal
        open={showLoadingModal}
        onClose={() => setShowLoadingModal(false)}
        className="w-[95%] md:w-[90%] lg:w-[45%]"
      >
        <div className="flex flex-col items-center justify-center gap-[20px] mt-[15%] mb-[10%]">
          <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-2xl font-semibold text-[#333333] text-center">
            Please wait, we’re processing your order...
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
          <Spinner />
          <p className="text-3xl font-bold text-[#333333]">Order Successful!</p>
          <div className="text-center text-[17px] w-full text-[#333333] leading-[25px]">
            <p>Your textbook order has been successfully placed.</p>
            <p>Expect delivery between {rangeText}.</p>
          </div>
        </div>
      </Modal>

      {alert && <Alert message={alert.message} status={alert.status} />}

      <div className="bg-white rounded-[16px] w-[95%] sm:w-[500px] md:w-[600px] lg:w-[650px] p-6">
        <h2 className="text-primaryBlue text-xl font-bold mb-4">
          Get {type === "pastquestion" ? "Past Question" : "Textbook"} Hard Copy
        </h2>

        {/* Custom Multi-Select Dropdown */}
        <div className="mb-4 relative">
          <label className="block text-gray-600 mb-2 text-sm">
            {type === "pastquestion" ? "Past Question" : "Textbook"}{" "}
            <span className="text-xs text-primaryBlue">
              (select{" "}
              {type === "pastquestion" ? "exactly 3 subjects" : "more than one"}
              )
            </span>
          </label>
          <button
            type="button"
            onClick={toggleDropdown}
            disabled={loading.bookList}
            className="w-full border rounded-lg px-3 py-2 flex justify-between items-center focus:outline-none focus:ring-1 focus:ring-primaryBlue"
          >
            <span className={selectedTitles.length > 0 ? "" : "text-gray-400"}>
              {loading.bookList ? (
                <span className="text-gray-400">Loading...</span>
              ) : selectedTitles.length > 0 ? (
                selectedTitles
                  .map((t) =>
                    (quantities[t] ?? 0) > 1 ? `${t} ×${quantities[t]}` : t,
                  )
                  .join(", ")
              ) : type === "pastquestion" ? (
                "Select past questions"
              ) : (
                "Select textbooks"
              )}
            </span>
            <ChevronDown
              size={18}
              className={`text-gray-400 shrink-0 transition-transform ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {dropdownOpen && !loading.bookList && (
            <div className="absolute z-20 mt-1 w-full bg-white border rounded-lg shadow-md max-h-[260px] overflow-y-auto">
              {bookList.length > 0 ? (
                bookList.map((book) => {
                  const qty = quantities[book.title] ?? 0;
                  const selected = qty > 0;
                  return (
                    <div
                      key={book.id}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 border-b border-gray-50 last:border-0"
                    >
                      <label className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleSelection(book.title)}
                          className="h-4 w-4 shrink-0 text-primaryBlue border-gray-300 rounded"
                        />
                        <span className="text-gray-700 text-sm truncate">
                          {book.title}
                        </span>
                      </label>
                      <span className="text-gray-500 text-xs shrink-0">
                        ₦{book.amount.toLocaleString()}
                      </span>
                      {selected && (
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            className="w-7 h-7 rounded-md border border-gray-200 text-gray-700 hover:bg-gray-100 text-sm font-semibold"
                            onClick={(e) => {
                              e.stopPropagation();
                              adjustQuantity(book.title, -1);
                            }}
                          >
                            −
                          </button>
                          <input
                            type="text"
                            inputMode="numeric"
                            className="w-9 h-7 text-center text-xs border border-gray-200 rounded-md"
                            value={qty}
                            onChange={(e) =>
                              setQuantityForTitle(book.title, e.target.value)
                            }
                            aria-label={`Quantity for ${book.title}`}
                          />
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            className="w-7 h-7 rounded-md border border-gray-200 text-gray-700 hover:bg-gray-100 text-sm font-semibold disabled:opacity-40"
                            disabled={qty >= MAX_QTY_PER_TITLE}
                            onClick={(e) => {
                              e.stopPropagation();
                              adjustQuantity(book.title, 1);
                            }}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-gray-500 text-sm p-3">
                  No textbooks found
                </p>
              )}
            </div>
          )}
        </div>

        {/* Nearest park */}
        <div className="mb-4">
          <label className="block text-gray-600 mb-2 text-sm">
            Nearest park
          </label>
          <input
            type="text"
            placeholder="e.g. Ojota Park"
            value={nearestPark}
            onChange={(e) => setNearestPark(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primaryBlue placeholder:text-gray-400"
          />
        </div>

        {/* State */}
        <div className="mb-4">
          <label className="block text-gray-600 mb-2 text-sm">State</label>
          <select
            value={state}
            onChange={handleStateChange}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primaryBlue ${
              state ? "" : "text-gray-400"
            }`}
          >
            <option value="" className="text-gray-400">
              Select State
            </option>
            {Object.keys(statesAndLGAs).map((stateName) => (
              <option key={stateName} value={stateName}>
                {stateName}
              </option>
            ))}
          </select>
        </div>

        {/* Local government */}
        <div className="mb-4">
          <label className="block text-gray-600 mb-2 text-sm">
            Park Local Government
          </label>
          <select
            value={lga}
            onChange={(e) => setLga(e.target.value)}
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primaryBlue ${
              lga ? "" : "text-gray-400"
            }`}
            disabled={!state}
          >
            <option value="" className="text-gray-400">
              {state ? "Select Local Government" : "Select a State first"}
            </option>
            {state &&
              statesAndLGAs[state]?.map((local) => (
                <option key={local} value={local}>
                  {local}
                </option>
              ))}
          </select>
        </div>

        {/* Phone number */}
        <div className="mb-4">
          <label className="block text-gray-600 mb-2 text-sm">
            Phone Number (to call)
          </label>
          <input
            type="text"
            placeholder="Phone number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primaryBlue placeholder:text-gray-400"
          />
        </div>

        {/* Summary Section */}
        <div className="bg-[#F9FAFB] p-4 rounded-lg mt-6">
          <h3 className="text-primaryBlue font-semibold mb-2">Summary</h3>

          {selectedTitles.length > 0 ? (
            selectedTitles.map((title) => {
              const book = bookList.find((b) => b.title === title);
              const q = quantities[title] ?? 0;
              const unit = book?.amount ?? 0;
              const lineTotal = unit * q;
              return (
                <div
                  key={book?.id ?? title}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm text-gray-700 mb-3 pb-2 border-b border-gray-200 last:border-0"
                >
                  <span className="font-medium flex-1 min-w-0 truncate">
                    {book?.title}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-gray-500 text-xs whitespace-nowrap">
                      ₦{unit.toLocaleString()} each
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        className="w-7 h-7 rounded-md border border-gray-300 text-gray-700 hover:bg-white text-sm font-semibold"
                        onClick={() => adjustQuantity(title, -1)}
                      >
                        −
                      </button>
                      <input
                        type="text"
                        inputMode="numeric"
                        className="w-10 h-7 text-center text-xs border border-gray-300 rounded-md bg-white"
                        value={q}
                        onChange={(e) =>
                          setQuantityForTitle(title, e.target.value)
                        }
                        aria-label={`Quantity for ${title}`}
                      />
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        className="w-7 h-7 rounded-md border border-gray-300 text-gray-700 hover:bg-white text-sm font-semibold disabled:opacity-40"
                        disabled={q >= MAX_QTY_PER_TITLE}
                        onClick={() => adjustQuantity(title, 1)}
                      >
                        +
                      </button>
                    </div>
                    <span className="text-gray-800 font-semibold min-w-[5rem] text-right">
                      ₦ {lineTotal.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-sm text-gray-500 mb-2">
              No textbooks selected.
            </div>
          )}

          <div className="flex justify-between text-sm text-gray-700 mb-1">
            <span>Delivery fee to park</span>
            <span>₦ {deliveryFee.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-700 mb-1">
            <span>Delivery dates</span>
            <span>{rangeText}</span>
          </div>
          <div className="flex justify-between text-base font-bold mt-2">
            <span>Total Price</span>
            <span>₦ {totalPrice.toLocaleString()}</span>
          </div>

          <div className="mt-3 bg-[#FFF5E5] border border-yellow-300 text-[#8A6D3B] rounded-md text-xs p-3">
            ⚠ You will also bear the driver payment from Lagos park to your
            state if you are outside Lagos.
          </div>
        </div>

        {/* Payment Method */}
        <div className="mt-6">
          <label className="block text-gray-600 mb-2 text-sm">
            Payment Method
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: "Paystack" as const, icon: PaystackIcon },
              { name: "Monnify" as const, icon: MonnifyIcon },
            ].map(({ name, icon: Icon }) => (
              <button
                key={name}
                type="button"
                onClick={() => setSelectedMethod(name)}
                className={`flex items-center justify-center gap-2 border rounded-xl py-3 font-medium transition-all cursor-pointer ${
                  selectedMethod === name
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-200 hover:border-blue-400"
                }`}
              >
                <Icon />
                <span>{name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={submitting}
          className="mt-6 w-full bg-primaryBlue text-white rounded-lg py-3 hover:bg-primaryBlue/90"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Processing...
            </span>
          ) : (
            "Get Hard Copy"
          )}
        </Button>
      </div>
    </Modal>
  );
};
