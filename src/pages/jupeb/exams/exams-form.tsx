import React, { useEffect, useState } from "react";
import Layout from "../../../components/layout/layout";
import { Stop, HoldOn, Dropdown } from "../../../assets/icon";
import "react-circular-progressbar/dist/styles.css";
import { BackButton, Button, Modal } from "../../../components/shared";
import { useNavigate } from "react-router-dom";
import { Services } from "../../../service";
import { useSelector } from "react-redux";
import type { ReduxStore } from "../../../redux/store";
import { Helper } from "../../../components";
import { PaymentModal } from "./modal";
import PaystackPop from "@paystack/inline-js";
import { PAYSTACK_PUBLIC_KEY } from "../../../config/config";
import { Congratulations } from "../../../assets/icon";
import { initializeMonnifyTransaction } from "../../../service/payment";
const { ComponentLoader, Alert } = Helper;

const ExamForm = () => {
  const userId = useSelector((state: ReduxStore) => state.auth.userId);
  const program = useSelector((state: ReduxStore) => state.auth.program);
  const userName = useSelector((state: ReduxStore) => state.auth.firstName);
  // const userName = useSelector((state: ReduxStore) => state.auth.program);
  const email = useSelector((state: ReduxStore) => state.auth.email);

  const [open, setOpen] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertStatus, setAlertStatus] = useState("");
  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const [showCongratsModal, setShowCongratsModal] = useState(false);
  const navigate = useNavigate();
  // const [selectedAmount, setSelectedAmount] = useState<number | null | string>(null);
  const [studentSubject, setStudentSubject] = useState([]);

  const isJamb = program === "Jamb";
  const isWaec = program === "Waec";

  const [formList, setFormList] = useState({
    subjectDropDown: [],
    sectionDropDown: [],
    topicDropDown: [],
    yearDropDown: [] as number[],
    selectedSubject: "",
    selectedSection: [] as string[],
    selectedTopic: [] as string[],
    selectedYear: "",
    dropdownOpen: false,
    topicDropdownOpen: false,
    loadingSubject: false,
    loadingSection: false,
    loadingTopic: false,
    loadingSubmitForm: false,
  });

  const handleGoBack = () => {
    navigate(-1);
  };

  useEffect(() => {
    const getExamData = async () => {
      try {
        // Fetch subjects on mount
        if (!formList.selectedSubject) {
          setFormList((prev) => ({ ...prev, loadingSubject: true }));
          const subjectRes = await Services.exams.subjectList({
            userId,
            program,
          });
          setFormList((prev) => ({
            ...prev,
            subjectDropDown: subjectRes?.subjects || [],
          }));
          return;
        }

        if (isJamb || isWaec) {
          // JAMB: fetch years + topics in parallel when subject changes
          setFormList((prev) => ({
            ...prev,
            loadingSection: true,
            loadingTopic: true,
          }));
          const [yearsRes, topicsRes] = await Promise.all([
            Services.exams.getSubjectYears(formList.selectedSubject, program!),
            Services.exams.getSubjectTopics(formList.selectedSubject, program!),
          ]);
          setFormList((prev) => ({
            ...prev,
            yearDropDown: yearsRes?.years || [],
            topicDropDown: topicsRes?.uniqueTopics || [],
          }));
        } else {
          // JUPEB: fetch sections when subject selected
          if (formList.selectedSection.length === 0) {
            setFormList((prev) => ({ ...prev, loadingSubject: true }));
            const sectionRes = await Services.exams.sectionList({
              userId,
              program,
              subject: formList.selectedSubject,
            });
            setFormList((prev) => ({
              ...prev,
              sectionDropDown: sectionRes?.sections || [],
            }));
            return;
          }
          // JUPEB: fetch topics when section selected
          if (formList.selectedSection.length <= 2) {
            setFormList((prev) => ({ ...prev, loadingTopic: true }));
            const topicRes = await Services.exams.chapters({
              userId,
              program,
              subject: formList.selectedSubject,
              sections: formList.selectedSection,
            });
            setFormList((prev) => ({
              ...prev,
              topicDropDown: topicRes?.topics || [],
            }));
          }
        }
      } catch (error) {
        void error;
      } finally {
        setFormList((prev) => ({
          ...prev,
          loadingSubject: false,
          loadingSection: false,
          loadingTopic: false,
        }));
      }
    };

    getExamData();
  }, [userId, program, formList.selectedSubject, formList.selectedSection]);

  const r = {
    onChange({
      target,
    }: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >) {
      const { name, value } = target;

      setFormList((prev) => {
        // 🧹 If subject changes, reset section/year and topic selections
        if (name === "selectedSubject") {
          return {
            ...prev,
            [name]: value,
            selectedSection: [],
            selectedYear: "",
            selectedTopic: [],
          };
        }

        // 🧹 If year is picked, clear topic
        if (name === "selectedYear" && (isJamb || isWaec)) {
          return {
            ...prev,
            selectedYear: value,
            selectedTopic: [],
          };
        }

        return {
          ...prev,
          [name]: value,
        };
      });
    },

    async handleFormSubmit() {
      try {
        setFormList((prev) => ({ ...prev, loadingSubmitForm: true }));

        const payload =
          isJamb || isWaec
            ? {
                userId,
                program,
                subject: formList.selectedSubject,
                year: formList.selectedYear
                  ? Number(formList.selectedYear)
                  : undefined,
                selectedTopics: formList.selectedYear
                  ? undefined
                  : formList.selectedTopic,
              }
            : {
                userId,
                program,
                subject: formList.selectedSubject,
                section: formList.selectedSection,
                selectedTopics: formList.selectedTopic,
              };

        const response = await Services.exams.viewQuestions(payload);
        setShowAlert(true);
        setAlertMessage(response?.message);
        setAlertStatus("success");
        setTimeout(() => {
          setShowAlert(false);
          navigate("/exam-question");
        }, 5000);
        const storagePayload =
          isJamb || isWaec
            ? {
                ...payload,
                type: formList.selectedYear ? "year" : "topic",
                year: formList.selectedYear
                  ? Number(formList.selectedYear)
                  : undefined,
              }
            : payload;
        localStorage.setItem(
          "examFormSubmitPayload",
          JSON.stringify(storagePayload),
        );
        localStorage.setItem("questions", JSON.stringify(response.data));
        localStorage.setItem("currentQuestionIndex", "0");
        localStorage.removeItem("selectedAnswers");
        localStorage.removeItem("timeLeft");
        localStorage.removeItem("examStartTime");
        localStorage.removeItem("examCompleted");
      } catch (error: any) {
        if (error.response) {
          setShowAlert(true);
          setAlertMessage(error?.response?.data?.message);
          setAlertStatus("error");
          setTimeout(() => setShowAlert(false), 4000);
        }
      } finally {
        setFormList((prev) => ({ ...prev, loadingSubmitForm: false }));
      }
    },
  };

  useEffect(() => {
    const subjectSelected = async (userId: number | string) => {
      try {
        const response = await Services.exams.subjectRegistered(
          userId,
          program!,
        );
        setStudentSubject(response?.data);
      } catch (error) {
        void error;
      }
    };
    if (userId) {
      subjectSelected(userId);
    }
  }, []);

  // const handlePayment = () => {
  const handlePayStackPayment = async (amount: number, period: string) => {
    // setSelectedAmount(amount);
    const paystack = new PaystackPop();
    paystack.newTransaction({
      key: PAYSTACK_PUBLIC_KEY,
      email: String(email),
      amount: amount * 100,
      metadata: {
        type: "exam",
        email: String(email),
        userId: userId,
        id: userId,
        userName: userName,
        subjects: studentSubject,
        program: program,
        valuePrice: amount,
        method: "payment",
        period: period,
      } as any,
      onSuccess() {
        setOpen(false);
        setShowLoadingModal(true);
        setShowLoadingModal(true);

        setTimeout(() => {
          setShowLoadingModal(false);
          setShowCongratsModal(true);

          setTimeout(() => {
            setShowCongratsModal(false);
          }, 4000);
        }, 7000);

        navigate("/exam-instruction");
      },
      onCancel() {},
    });
  };
  // }

  const handleMonnifyPayment = async (amount: number, period: string) => {
    try {
      const { checkoutUrl } = await initializeMonnifyTransaction({
        amount,
        paymentDescription: `Exam practice access - ${period}`,
        redirectUrl: window.location.href,
        metadata: {
          type: "exam",
          email: String(email),
          userId: userId,
          id: userId,
          userName: userName,
          subjects: studentSubject,
          program: program,
          valuePrice: amount,
          method: "payment",
          period: period,
        },
      });
      window.location.href = checkoutUrl;
    } catch (_error) {
      setShowAlert(true);
      setAlertMessage("Unable to start Monnify payment. Please try again.");
      setAlertStatus("error");
      setTimeout(() => setShowAlert(false), 4000);
    }
  };

  return (
    <Layout>
      <div
        onClick={handleGoBack}
        className="w-full bg-primaryWhite cursor-pointer h-[90px] md:h-[80px] pt-[15px] md:pt-[15px] pl-[7%] md:pl-[3%] border-t border-b flex justify-between border-[#d5d5d5] shadow-[0_4px_10px_#e0e0e0]"
      >
        <BackButton />
      </div>

      <div className="bg-[#f5f5f5] flex items-center justify-center p-6">
        <div className="bg-primaryWhite mb-[30%] md:mb-0 lg:mb-[7%] p-2  md:p-6 lg:p-8 rounded-[20px] shadow-lg w-full md:w-[96%] ">
          <div className="w-[80%] mx-auto">
            <h2 className="text-[16px] md:text-2xl font-bold mb-6 text-center pt-[10px] md:pt-0">
              Please fill all the fields below
            </h2>
            {program === "Jamb" || program === "Waec" ? (
              ""
            ) : (
              <div className="bg-[#e8f1f9] text-[12px] md:text-[16px] pl-[3%] pt-[20px] pb-[20px] rounded-[10px] mb-4 flex gap-[10px]">
                <Stop />

                <p className="w-[70%] lg:w-[55%] ">
                  Please Note that you can only practice exam on subject you
                  have subscribed to for either textbook or tutorial
                </p>
              </div>
            )}
            <div className="w-full lg:w-[80%] md:flex gap-[10px]">
              <div className="mb-3 md:mb-6 text-primaryBlue pt-[10px] text-[14px] md:text-[16px]">
                <p>
                  Haven't subscribed to any subject or want to get access to
                  practice other subject?{" "}
                </p>
              </div>

              <div>
                <div className="mb-[20px] md:mb-0 w-[150px] md:w-[100px] lg:w-full text-[12px] lg:text-[16px] md:pt-[15px] lg:pt-0">
                  <Button onClick={() => setOpen(true)} className="lg:pb-3">
                    {" "}
                    Get Access to Exam{" "}
                  </Button>
                  <PaymentModal
                    open={open}
                    setOpen={setOpen}
                    handlePayStackPayment={handlePayStackPayment}
                    handleMonnifyPayment={handleMonnifyPayment}
                    studentSubject={studentSubject}
                    program={program!}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-[8px]">
              {/* Subject */}
              <div>
                <label className="block text-md font-medium mb-1">
                  Subject
                </label>
                <select
                  name="selectedSubject"
                  value={formList.selectedSubject}
                  onChange={r.onChange}
                  className={`w-full p-2 border border-[#dbdbdb] rounded-[10px] h-[50px] cursor-pointer ${formList.selectedSubject ? "text-black" : "text-[#989898]"}`}
                >
                  <option value="">Select Subject</option>
                  {formList.subjectDropDown.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </div>

              {isJamb || isWaec ? (
                /* ── JAMB/WAEC: Year + Topics side by side ── */
                <>
                  <p className="text-xs text-[#106EBE] text-center mb-2">
                    You can practice by <strong>Year</strong> or{" "}
                    <strong>Topic</strong> — selecting one is enough
                  </p>
                  <div className="flex gap-4 items-start">
                    {/* Year */}
                    <div className="flex-1">
                      <label className="block text-md font-medium mb-1">
                        Year
                      </label>
                      <div
                        className={`w-full border border-[#dbdbdb] rounded-[10px] h-[50px] flex items-center justify-center ${formList.loadingSection ? "" : "p-0"} ${!formList.selectedYear && formList.selectedTopic.length > 0 ? "opacity-50 bg-gray-100" : ""}`}
                      >
                        {formList.loadingSection ? (
                          <ComponentLoader />
                        ) : (
                          <select
                            name="selectedYear"
                            value={formList.selectedYear}
                            onChange={r.onChange}
                            className={`w-full h-full px-2 rounded-[10px] outline-none bg-transparent cursor-pointer ${formList.selectedYear ? "text-black" : "text-[#989898]"}`}
                          >
                            <option value="">Select Year</option>
                            {formList.yearDropDown.map((year) => (
                              <option key={year} value={year}>
                                {year}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>

                    {/* Topics — multi select (max 3) for JAMB */}
                    <div className="flex-1">
                      <label className="block text-md font-medium mb-1">
                        Topics{" "}
                        <span className="text-xs text-[#106EBE] font-normal">
                          (max 3)
                        </span>
                      </label>
                      <div className="relative">
                        <div
                          onClick={() =>
                            !formList.loadingTopic &&
                            setFormList((prev) => ({
                              ...prev,
                              topicDropdownOpen: !prev.topicDropdownOpen,
                            }))
                          }
                          className={`w-full p-2 border border-[#dbdbdb] rounded-[10px] min-h-[50px] flex items-center justify-between cursor-pointer ${formList.selectedYear && !formList.selectedTopic.length ? "opacity-50 bg-gray-100" : ""}`}
                        >
                          {formList.loadingTopic ? (
                            <ComponentLoader />
                          ) : (
                            <>
                              <span
                                className={`flex flex-wrap gap-1 flex-1 ${formList.selectedTopic.length > 0 ? "text-black" : "text-[#989898]"}`}
                              >
                                {formList.selectedTopic.length > 0
                                  ? formList.selectedTopic.map((t) => (
                                      <span
                                        key={t}
                                        className="bg-blue-50 text-[#106EBE] text-xs px-2 py-1 rounded-md"
                                      >
                                        {t}
                                      </span>
                                    ))
                                  : "Select Topic"}
                              </span>
                              <span className="ml-2 shrink-0">
                                <Dropdown />
                              </span>
                            </>
                          )}
                        </div>
                        {formList.topicDropdownOpen && (
                          <div
                            onMouseLeave={() =>
                              setFormList((prev) => ({
                                ...prev,
                                topicDropdownOpen: false,
                              }))
                            }
                            className="absolute bottom-full mb-2 w-full bg-primaryWhite border border-gray-200 rounded-[10px] shadow-lg p-3 z-10"
                          >
                            <p className="text-xs text-[#106EBE] mb-2 px-1">
                              Select up to 3 topics
                            </p>
                            <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto">
                              {formList.loadingTopic ? (
                                <ComponentLoader />
                              ) : (
                                formList.topicDropDown.map((topic) => {
                                  const isSelected =
                                    formList.selectedTopic.includes(topic);
                                  const isDisabled =
                                    !isSelected &&
                                    formList.selectedTopic.length >= 3;
                                  return (
                                    <div
                                      key={topic}
                                      onClick={() => {
                                        if (isDisabled) return;
                                        setFormList((prev) => ({
                                          ...prev,
                                          selectedTopic: isSelected
                                            ? prev.selectedTopic.filter(
                                                (t) => t !== topic,
                                              )
                                            : [...prev.selectedTopic, topic],
                                          selectedYear: "",
                                        }));
                                      }}
                                      className={`px-3 py-2 rounded-lg cursor-pointer text-sm flex items-center justify-between ${isSelected ? "bg-blue-50 text-[#106EBE] font-medium" : isDisabled ? "text-gray-300 cursor-not-allowed" : "text-[#333] hover:bg-gray-50"}`}
                                    >
                                      <span>{topic}</span>
                                      {isSelected && (
                                        <span className="text-[#106EBE] text-xs font-bold">
                                          ✓
                                        </span>
                                      )}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* ── JUPEB: Sections + Topics stacked ── */
                <>
                  {/* Sections */}
                  <div>
                    <label className="text-md font-medium mb-[20px]">
                      Sections
                    </label>
                  </div>
                  <div className="relative">
                    <div
                      onClick={() =>
                        setFormList((prev) => ({
                          ...prev,
                          dropdownOpen: !prev.dropdownOpen,
                        }))
                      }
                      className={`w-full p-2 border border-[#dbdbdb] rounded-[10px] h-[50px] flex items-center justify-between cursor-pointer ${formList.selectedSection.length ? "text-black" : "text-[#989898]"}`}
                    >
                      {formList.selectedSection.length > 0
                        ? formList.selectedSection.join(", ")
                        : "Select Subject Sections"}
                      <span className="ml-2">
                        <Dropdown />
                      </span>
                    </div>
                    {formList.dropdownOpen && (
                      <div
                        onMouseLeave={() =>
                          setFormList((prev) => ({
                            ...prev,
                            dropdownOpen: false,
                          }))
                        }
                        className="absolute mt-2 w-full bg-primaryWhite border border-gray-200 rounded-[10px] shadow-lg p-3 z-10"
                      >
                        <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto">
                          <p className="text-md text-sm text-[#ff9f23] mt-1 px-2 text-center">
                            You can only select up to 2 sections
                          </p>
                          {formList.loadingSubject ? (
                            <ComponentLoader />
                          ) : (
                            formList.sectionDropDown.map((subject) => (
                              <label
                                key={subject}
                                className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                              >
                                <span className="text-sm text-[#333]">
                                  {subject}
                                </span>
                                <input
                                  type="checkbox"
                                  checked={formList.selectedSection.includes(
                                    subject,
                                  )}
                                  onChange={() => {
                                    const alreadySelected =
                                      formList.selectedSection.includes(
                                        subject,
                                      );
                                    let updatedValues;
                                    if (alreadySelected) {
                                      updatedValues =
                                        formList.selectedSection.filter(
                                          (item) => item !== subject,
                                        );
                                    } else if (
                                      formList.selectedSection.length < 2
                                    ) {
                                      updatedValues = [
                                        ...formList.selectedSection,
                                        subject,
                                      ];
                                    } else {
                                      updatedValues = formList.selectedSection;
                                    }
                                    setFormList((prev) => ({
                                      ...prev,
                                      selectedSection: updatedValues,
                                      dropdownOpen: updatedValues.length < 2,
                                    }));
                                  }}
                                  className="custom-checkbox accent-[#00296B] w-4 h-4"
                                />
                              </label>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Topics */}
                  <div>
                    <label className="text-md font-medium">Topics</label>
                  </div>
                  <div className="relative">
                    <div
                      onClick={() =>
                        setFormList((prev) => ({
                          ...prev,
                          topicDropdownOpen: !prev.topicDropdownOpen,
                        }))
                      }
                      className={`w-full p-2 border border-[#dbdbdb] rounded-[10px] h-[50px] flex items-center justify-between cursor-pointer ${formList.selectedTopic.length ? "text-black" : "text-[#989898]"}`}
                    >
                      {formList.selectedTopic.length > 0
                        ? formList.selectedTopic.join(", ")
                        : "Select Topics"}
                      <span className="ml-2">
                        <Dropdown />
                      </span>
                    </div>
                    {formList.topicDropdownOpen && (
                      <div
                        onMouseLeave={() =>
                          setFormList((prev) => ({
                            ...prev,
                            topicDropdownOpen: false,
                          }))
                        }
                        className="absolute mt-2 w-full bg-primaryWhite border border-gray-200 rounded-[10px] shadow-lg p-3 z-10"
                      >
                        <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto">
                          <p className="text-xs text-[#ff9f23] mt-1 px-2 text-center">
                            You can only select up to 7 topics
                          </p>
                          {formList.loadingTopic ? (
                            <ComponentLoader />
                          ) : (
                            formList.topicDropDown.map((topic) => (
                              <label
                                key={topic}
                                className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                              >
                                <span className="text-sm text-[#333]">
                                  {topic}
                                </span>
                                <input
                                  type="checkbox"
                                  checked={formList.selectedTopic.includes(
                                    topic,
                                  )}
                                  className="custom-checkbox accent-[#00296B] w-4 h-4"
                                  onChange={() => {
                                    const alreadySelected =
                                      formList.selectedTopic.includes(topic);
                                    let updatedValues;
                                    if (alreadySelected) {
                                      updatedValues =
                                        formList.selectedTopic.filter(
                                          (item) => item !== topic,
                                        );
                                    } else if (
                                      formList.selectedTopic.length < 7
                                    ) {
                                      updatedValues = [
                                        ...formList.selectedTopic,
                                        topic,
                                      ];
                                    } else {
                                      updatedValues = formList.selectedTopic;
                                    }
                                    setFormList((prev) => ({
                                      ...prev,
                                      selectedTopic: updatedValues,
                                      topicDropdownOpen:
                                        updatedValues.length < 7,
                                    }));
                                  }}
                                />
                              </label>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {!isJamb && !isWaec && (
                <div>
                  <div className="text-[12px] md:text-[16px] w-full lg:w-[60%] mx-auto bg-[#fff6e9] text-[#ff9f23] p-2 rounded-[15px] mt-[30px] flex gap-[10px]">
                    <HoldOn />
                    select maximum of 7 topics to get depth knowledge of each
                    topic
                  </div>
                </div>
              )}
            </div>

            <div className="w-full mt-[30px] mb-[40px]">
              {formList.loadingSubmitForm ? (
                <Button>
                  <ComponentLoader color={"#fff"} />
                </Button>
              ) : (
                <Button
                  disabled={
                    isJamb || isWaec
                      ? !formList.selectedSubject ||
                        (!formList.selectedYear &&
                          formList.selectedTopic.length === 0)
                      : formList.selectedSection.length === 0 ||
                        !formList.selectedSubject ||
                        formList.selectedTopic.length === 0
                  }
                  onClick={r.handleFormSubmit}
                >
                  {" "}
                  Practice Exams{" "}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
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
              You now have free access to practice exam and quiz questions for
              your{" "}
              {program === "Jamb"
                ? "Four"
                : program === "Waec"
                  ? "Eight"
                  : "three"}{" "}
              subjects combination
            </p>
          </div>
        </div>
      </Modal>
      {showAlert && <Alert message={alertMessage} status={alertStatus} />}
    </Layout>
  );
};

export default ExamForm;
