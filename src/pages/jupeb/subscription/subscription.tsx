import { useEffect, useState } from "react";
import {
  Button,
  // Modal
} from "../../../components/shared";
import Layout from "../../../components/layout/layout";
import {
  // Congratulations,
  Dot,
  // Check,
  // IconForReferral,
  // FlutterWaveIcon,
  // PaystackIcon,
  // AlatPayIcon,
  // BigEmailIcon,
  // Email,
} from "../../../assets/icon";
import { HistoryCard, SelectableSubject } from "../../../components/card";
import { DurationCard } from "../../../components/card/card";
import { useSelector } from "react-redux";
import type { ReduxStore } from "../../../redux/store";
import PaymentSubscriptionModal from "./modal";
import { Services } from "../../../service";
import type { SubscriptionHistory } from "../../../types/subscription";
import ComponentLoader from "../../../components/helpers/componentLoader";
import Spinner from "../../../components/helpers/spinner";

interface Subject {
  id: number;
  type: string;
  title: string;
  bookId: string;
  status: string;
  subscriptionType: string;
  priceList: { period: string; amount: number; type: string }[];
}

const Subscription = () => {
  const [summary, setSummary] = useState(false);
  const userId = useSelector((state: ReduxStore) => state.auth.userId);

  const program = useSelector((state: ReduxStore) => state.auth.program);

  const [tab, setTab] = useState<"subscription" | "history">("subscription");
  const [studentSubject, setStudentSubject] = useState<Subject[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>("monthly");
  const [_selectedTotal, setSelectedTotal] = useState<number>(0);
  const [availableDurations, setAvailableDurations] = useState<string[]>([]);
  const [, setValuePriceBeforeDiscount] = useState<number>(0);

  // map backend periods to discount %
  const discountMap: Record<string, number> = {
    weekly: 5,
    monthly: 7,
    "3-Month": 10,
    "5-Month": 13,
    yearly: 18,
  };

  const PAST_QUESTION_PRICES: Record<string, number> = {
    weekly: 500,
    monthly: 1000,
    "3-Month": 2000,
    "5-Month": 2800,
    yearly: 3600,
  };

  const VIDEO_TUTORIAL_PRICES: Record<string, number> = {
    weekly: 700,
    monthly: 1600,
    "3-Month": 3600,
    "5-Month": 4800,
    yearly: 6800,
  };

  const VIDEO_TUTORIAL_SUBJECTS = [
    "Government",
    "Physics",
    "Chemistry",
    "Mathematics",
    "Biology",
  ];

  useEffect(() => {
    const subjectSelected = async (userId: number | string) => {
      setSubLoading(true);
      try {
        const data = await Services.textbook.GetTextBookBystudentId(
          userId,
          program,
        );
        const mappedSubjects = data.textbooks.map((textbook: any): Subject => {
          const sub = textbook.subscription;
          const book = textbook.book;
          return {
            id: book._id,
            type: book.type,
            title: book.title,
            bookId: book._id,
            status: sub.status,
            subscriptionType: sub.period,
            priceList: book.price,
          };
        });
        setStudentSubject(mappedSubjects);
        setSubLoading(false);
        // build unique list of subscription periods coming from backend
        const allPeriods: string[] = data.textbooks.flatMap((textbook: any) =>
          (textbook.book.price || [])
            .filter(
              (p: any) => p.type?.toLowerCase() === "subscription" && p.period,
            )
            .map((p: any) => String(p.period)),
        );

        const uniquePeriods = Array.from(new Set<string>(allPeriods));
        setAvailableDurations(uniquePeriods);
      } catch (error) {
        void error;
      } finally {
        setSubLoading(false);
      }
    };
    if (userId) {
      subjectSelected(userId);
    }
  }, [userId, program]);

  const [getHistory, setGetHistory] = useState<SubscriptionHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [Sloading, setSubLoading] = useState(false);

  useEffect(() => {
    const getHistoryData = async (userId: number) => {
      try {
        setLoading(true);
        const response = await Services.subscription.history(userId, program!);

        setGetHistory(response?.data);
      } catch (error) {
        void error;
      } finally {
        setLoading(false);
      }
    };
    if (userId && tab === "history") {
      getHistoryData(userId);
    }
  }, [userId, tab, program]);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<{
    duration: string;
    oldPrice: number;
    newPrice: number | string;
    discount: number;
  } | null>(null);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedVideoTutorial, setSelectedVideoTutorial] = useState<string[]>(
    [],
  );
  const [additionalServiceVideoTutorial, setAdditionalServiceVideoTutorial] =
    useState(false);

  const handleChange = (subject: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject],
    );
  };

  const handleVideoTutorialChange = (subject: string) => {
    setSelectedVideoTutorial((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject],
    );
  };

  const getSubscriptionAmountForSubject = (subj: Subject, period: string) => {
    if (!Array.isArray(subj.priceList)) return 0;

    const priceObj = subj.priceList.find(
      (p) =>
        p.type?.toLowerCase() === "subscription" &&
        String(p.period).toLowerCase() === String(period).toLowerCase(),
    );

    return priceObj ? Number(priceObj.amount || 0) : 0;
  };

  // whenever selected subjects or selected period change, recompute total
  useEffect(() => {
    const total = selectedSubjects.reduce((acc, title) => {
      const subj = studentSubject.find((s) => s.title === title);
      return (
        acc + (subj ? getSubscriptionAmountForSubject(subj, selectedPeriod) : 0)
      );
    }, 0);
    setSelectedTotal(total);
    setValuePriceBeforeDiscount(total);
  }, [selectedSubjects, selectedPeriod, studentSubject]);

  //to calculate base total before discount
  const computeBaseTotalForPeriod = (period: string) => {
    const pastQuestionPrice = PAST_QUESTION_PRICES[period] || 0;

    return selectedSubjects.reduce((acc, title) => {
      const subj = studentSubject.find((s) => s.title === title);
      if (!subj) return acc;

      const textbookAmount = getSubscriptionAmountForSubject(subj, period);

      // textbook + past questions for THIS subject and period
      const totalForThisSubject = textbookAmount + pastQuestionPrice;

      return acc + totalForThisSubject;
    }, 0);
  };

  useEffect(() => {
    if (!selectedPeriod) {
      setSelectedTotal(0);
      return;
    }

    const discountedTotal = computeDiscountedTotalForPeriod(selectedPeriod);
    setSelectedTotal(discountedTotal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubjects, selectedPeriod, studentSubject]);

  const computeDiscountedTotalForPeriod = (period: string) => {
    const baseTotal = computeBaseTotalForPeriod(period);
    const discountPercentage = discountMap[period] || 0;

    const discounted = baseTotal - (baseTotal * discountPercentage) / 100;
    // if you want whole numbers:
    return Math.round(discounted);
  };

  const getTextbookBasePrice = (subj: Subject, period: string) => {
    // textbook price is the subscription-type price only (no past-question add-ons)
    return getSubscriptionAmountForSubject(subj, period);
  };

  // build array of per-subject textbook base prices for selectedSubjects
  const selectedSubjectsBasePrices = selectedSubjects.map((title) => {
    const subj = studentSubject.find((s) => s.title === title);
    return subj ? getTextbookBasePrice(subj, selectedPeriod) : 0;
  });

  // Calculate video tutorial total price
  const calculateVideoTutorialPrice = () => {
    if (!selectedVideoTutorial.length || !selectedPeriod) return 0;

    const pricePerSubject = VIDEO_TUTORIAL_PRICES[selectedPeriod] || 0;
    return selectedVideoTutorial.length * pricePerSubject;
  };

  // Get available video tutorial subjects from selected subjects
  const getAvailableVideoTutorialSubjects = () => {
    return selectedSubjects.filter((subject) =>
      VIDEO_TUTORIAL_SUBJECTS.some(
        (vt) => vt.toLowerCase() === subject.toLowerCase(),
      ),
    );
  };

  return (
    <Layout>
      <div>
        {/* Tab Selection */}
        <div className="bg-primaryWhite mt-[20px] w-[85%] lg:w-[92%] px-auto flex flex-col gap-[40px] lg:flex-row ml-[5%] h-[190px] lg:h-[100px] lg:mx-auto rounded-[20px] justify-center items-center lg:gap-[30px]">
          <div className="w-[60%] lg:w-[350px] pt-[7%] md:pt-0">
            <Button
              textColor="#000"
              onClick={() => setTab("subscription")}
              className={`rounded-[90px] font-bold text-[16px] transition-all duration-300 ${
                tab === "subscription"
                  ? "bg-primaryBlue text-white"
                  : "bg-[#f5f5f5] text-black"
              }`}
            >
              Subscription
            </Button>
          </div>

          <div className="w-[60%] lg:w-[350px]">
            <Button
              textColor="#000"
              onClick={() => setTab("history")}
              className={`rounded-[90px] font-bold text-[16px] transition-all duration-300 ${
                tab === "history"
                  ? "bg-primaryBlue text-white"
                  : "bg-[#f5f5f5] text-[#333333]"
              }`}
            >
              History
            </Button>
          </div>
        </div>

        {/* Subscription Tab Content */}
        {tab === "subscription" && (
          <>
            <div className="pl-[9%] md:pl-[6%] lg:pl-[4%] mt-[1.2%]">
              <p className="text-[18px] md:text-[25px] font-bold">
                Subscription
              </p>
              <p className="mt-[7px] w-[85%] lg:w-[50%]">
                choose the plan that works best for your learning goals
              </p>
            </div>

            <div className="bg-primaryWhite mt-[30px] lg:mx-auto w-[85%] lg:w-[92%] rounded-[20px] pt-[20px] ml-[5%] pl-[25px] lg:pl-[50px] pb-[20px]">
              <p className="text-[19px] md:text-[23px] font-bold text-primaryBlue">
                Benefit of Subscription
              </p>
              <div className="pt-[15px] w-[95%] md:w-[50%] flex flex-col gap-[10px]">
                <div className="flex gap-[10px]">
                  <Dot className="mt-[7px]" color="#333333" />
                  <p>Access to Jupeb Textbook (001, 002,003 & 004)</p>
                </div>
                <div className="flex gap-[10px]">
                  <Dot className="mt-[7px]" color="#333333" />
                  <p>Access to Jupeb Past-Question and Answers</p>
                </div>
                <div className="flex gap-[10px]">
                  <Dot className="mt-[7px]" color="#333333" />
                  <p>
                    Access to Jupeb Area of concentration questions per topics
                    (AOC)
                  </p>
                </div>
                <div className="flex gap-[10px]">
                  <Dot className="mt-[7px]" color="#333333" />
                  <p>Unlimited Jupeb Practice Exam Questions</p>
                </div>
                <div className="flex gap-[10px]">
                  <Dot className="mt-[7px]" color="#333333" />
                  <p>Weekly/Monthly Jupeb Quiz</p>
                </div>
                <div className="flex gap-[10px]">
                  <Dot className="mt-[7px]" color="#333333" />
                  <p>Jupeb Subject Analytics</p>
                </div>
              </div>
            </div>

            <div className="bg-primaryWhite mt-[30px] lg:mx-auto w-[85%] lg:w-[92%] rounded-[20px] ml-[5%] pt-[20px] pl-[30px] lg:pl-[50px] pb-[20px]">
              <p className="text-[18px] md:text-[23px] font-bold text-primaryBlue">
                Subjects
              </p>

              {Sloading && (
                <div className="flex justify-center items-center h-64">
                  <Spinner paddingTop={-20} />
                </div>
              )}
              {!Sloading && studentSubject.length === 0 && (
                <p>No subjects available.</p>
              )}
              {!Sloading && studentSubject.length > 0 && (
                <div className="flex flex-wrap gap-[50px] mt-4">
                  {studentSubject.map((subject) => (
                    <SelectableSubject
                      key={subject.id}
                      label={subject.title}
                      checked={selectedSubjects.includes(subject.title)}
                      onChange={() => handleChange(subject.title)}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="bg-primaryWhite mt-[30px] lg:mx-auto w-[85%] lg:w-[92%] rounded-[20px] ml-[5%] pt-[20px] pl-[30px] lg:pl-[50px] pb-[20px]">
              <p className="text-[19px] lg:text-[23px] mb-[10px] font-bold text-primaryBlue">
                Duration
              </p>
              <p className="w-[90%] lg:w-[90%]">
                Select preferred duration based on discount
              </p>

              <div className="flex flex-wrap gap-8 lg:gap-14 mt-4">
                {availableDurations.map((period, idx) => {
                  const baseTotal = computeBaseTotalForPeriod(period);
                  const discountedTotal =
                    computeDiscountedTotalForPeriod(period);
                  const discountPercent = discountMap[period] || 0;

                  // if you want nicer labels, you can map here
                  const formatPeriodLabel = (p: string) => {
                    switch (p) {
                      case "weekly":
                        return "1 week";
                      case "monthly":
                        return "1 month";
                      case "3-Month":
                        return "3 months";
                      case "5-Month":
                        return "5 months";
                      case "yearly":
                        return "12 months"; // or "1 year" depending on your logic
                      default:
                        return p;
                    }
                  };

                  return (
                    <DurationCard
                      key={period}
                      duration={formatPeriodLabel(period)}
                      oldPrice={baseTotal}
                      newPrice={discountedTotal}
                      discount={discountPercent}
                      bgColor="#fff"
                      borderColor="#e8e8e8"
                      isActive={activeIndex === idx}
                      onClick={() => {
                        setActiveIndex(idx);
                        setSelectedDuration({
                          duration: period,
                          oldPrice: baseTotal,
                          newPrice: discountedTotal,
                          discount: discountPercent,
                        });
                        setSelectedPeriod(period);
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Additional Services Section */}
            <div className="bg-primaryWhite mt-[30px] lg:mx-auto w-[85%] lg:w-[92%] rounded-[20px] ml-[5%] pt-[20px] pl-[30px] lg:pl-[50px] pb-[20px]">
              <p className="text-[19px] lg:text-[23px] mb-[10px] font-bold text-primaryBlue">
                Additional Services
              </p>
              <p className="w-[90%] lg:w-[90%] mb-[20px]">
                Enhance your learning with additional resources
              </p>

              {/* Video Tutorial Service */}
              <div className="border border-[#e8e8e8] rounded-[12px] p-[15px] mb-[15px]">
                <div className="flex items-center gap-[15px] mb-[15px]">
                  <input
                    type="checkbox"
                    checked={additionalServiceVideoTutorial}
                    onChange={(e) => {
                      setAdditionalServiceVideoTutorial(e.target.checked);
                      if (!e.target.checked) {
                        setSelectedVideoTutorial([]);
                      }
                    }}
                    className="w-5 h-5 cursor-pointer"
                  />
                  <div>
                    <p className="font-bold text-[16px]">Video Tutorial</p>
                    <p className="text-[14px] text-gray-600">
                      {selectedPeriod && selectedPeriod in VIDEO_TUTORIAL_PRICES
                        ? `₦${VIDEO_TUTORIAL_PRICES[selectedPeriod as keyof typeof VIDEO_TUTORIAL_PRICES]}/subject`
                        : "Price varies by duration"}
                    </p>
                  </div>
                </div>

                {additionalServiceVideoTutorial && (
                  <div className="ml-[30px] mb-[10px]">
                    <p className="font-semibold text-[14px] mb-[10px]">
                      Select subjects for Video Tutorial:
                    </p>
                    {getAvailableVideoTutorialSubjects().length > 0 ? (
                      <div className="flex flex-wrap gap-[15px]">
                        {getAvailableVideoTutorialSubjects().map((subject) => (
                          <label
                            key={subject}
                            className="flex items-center gap-[8px] cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedVideoTutorial.includes(subject)}
                              onChange={() =>
                                handleVideoTutorialChange(subject)
                              }
                              className="w-4 h-4 cursor-pointer"
                            />
                            <span className="text-[14px]">{subject}</span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[14px] text-gray-500">
                        Select subjects from the Subjects section to enable
                        Video Tutorial
                      </p>
                    )}
                  </div>
                )}

                {additionalServiceVideoTutorial &&
                  selectedVideoTutorial.length > 0 && (
                    <div className="ml-[30px] mt-[10px] p-[10px] bg-blue-50 rounded-[8px]">
                      <p className="font-semibold text-[14px] text-primaryBlue">
                        Video Tutorial Price: ₦
                        {calculateVideoTutorialPrice().toLocaleString()}
                      </p>
                    </div>
                  )}
              </div>
            </div>

            <div className="mb-[35%] mt-10 md:mb-[20%] lg:mb-[8%] lg:mt-[2%] w-[83%] md:w-[84%] lg:w-[92%] ml-[6%] lg:mx-auto">
              <Button
                disabled={
                  !selectedSubjects?.length || !selectedDuration?.newPrice
                }
                onClick={() => setSummary(true)}
              >
                Subscribe
              </Button>
              <PaymentSubscriptionModal
                open={summary}
                onClose={() => {
                  setSummary(false);
                  setSelectedDuration(null);
                  setSelectedSubjects([]);
                  setActiveIndex(null);
                  setSelectedVideoTutorial([]);
                  setAdditionalServiceVideoTutorial(false);
                }}
                summaryData={{
                  subjects: selectedSubjects,
                  price: selectedDuration ? selectedDuration.newPrice : 0,
                  originalPrice: selectedDuration
                    ? selectedDuration.oldPrice
                    : 0,
                  duration: selectedDuration ? selectedDuration.duration : "",
                  discount: selectedDuration ? selectedDuration.discount : 0,
                  balance: selectedDuration ? selectedDuration.newPrice : 0,
                  valuePrice: selectedSubjectsBasePrices,
                  videoTutorialSubjects: selectedVideoTutorial,
                  videoTutorialPrice: calculateVideoTutorialPrice(),
                  hasVideoTutorial: additionalServiceVideoTutorial,
                }}
              />
            </div>
          </>
        )}

        {/* History Tab Content */}
        {tab === "history" && (
          <>
            <div className="pl-[9%] md:pl-[5%] lg:pl-[4%] mt-[9%] lg:mt-[1.2%]">
              <p className="text-[19px] lg:text-[22px] font-bold">
                Subscription History
              </p>
            </div>

            <div className="mb-[40%] md:mb-[22%] lg:mb-[10%]">
              {loading ? (
                <ComponentLoader color={"#106EBE"} />
              ) : getHistory?.length > 0 ? (
                getHistory.map((item, index) => (
                  <HistoryCard
                    key={index}
                    subjects={item.subjects}
                    statusText={
                      item.status === "successful" ? "Successful" : "Failed"
                    }
                    duration={item.duration}
                    expiryDate={new Date(item.expiresAt).toLocaleDateString()}
                    daysLeft={item.daysLeft}
                    totalPaid={`N${item.totalPaid.toLocaleString()}`}
                  />
                ))
              ) : (
                <p className="text-center text-gray-500 ml-[5%]">
                  No subscription history found.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default Subscription;
