import { useEffect, useState } from "react";
import { BackButton, Button } from "../../../components/shared";
import { useNavigate, useNavigationType } from "react-router-dom";
import { Services } from "../../../service";
import { Helper } from "../../../components";
import type { QuestionType } from "../../../types/exam";

const { ComponentLoader, Alert } = Helper;

const Question = () => {
  const navigate = useNavigate();
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertStatus, setAlertStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // saving selected answers in local storage
  const [selectedAnswers, setSelectedAnswers] = useState<{
    [key: number]: string;
  }>(() => {
    const savedAnswers = localStorage.getItem("selectedAnswers");
    return savedAnswers ? JSON.parse(savedAnswers) : {};
  });
  //  I used this to handle the time incase of user reload the page
  //  the time start from where its being stopped
  const [startTime] = useState<string>(() => {
    const examCompleted = localStorage.getItem("examCompleted");
    if (examCompleted) return "";
    const saved = localStorage.getItem("examStartTime");
    if (saved) return saved;
    const now = new Date().toISOString();
    localStorage.setItem("examStartTime", now);
    return now;
  });

  const handleGoBack = () => {
    navigate("/exam-form");
    localStorage.removeItem("timeLeft");
    localStorage.removeItem("examStartTime");
    localStorage.removeItem("selectedAnswers");
    localStorage.removeItem("currentQuestionIndex");
    localStorage.removeItem("questions");
    localStorage.removeItem("examFormSubmitPayload");
    localStorage.removeItem("timeSpentOnAttendingQuestion");
    localStorage.removeItem("submitQuestion");
    localStorage.removeItem("examCompleted");
  };

  const navigationType = useNavigationType();
  useEffect(() => {
    if (navigationType === "POP") {
      const timer = setTimeout(() => {
        handleGoBack(); // redirect after like 1 seconds plus
      }, 1100);

      return () => clearTimeout(timer);
    }
  }, [navigationType]);

  //  I get questions I want to display through local storage
  // coming from the endpoint in previous page the proceed button
  const questionsString = localStorage.getItem("questions");
  const parsedData = questionsString ? JSON.parse(questionsString) : {};

  // upon reload maintain the current question index
  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(
    () => {
      const savedIndex = localStorage.getItem("currentQuestionIndex");
      if (savedIndex) {
        const index = parseInt(savedIndex, 10);
        // Ensure the index is valid (between 0 and questions.length - 1)
        return index >= 0 && index < parsedData?.questionDetails?.length
          ? index
          : 0;
      }
      return 0;
    },
  );

  const totalTimeSeconds = parsedData?.timePeriod
    ? parsedData.timePeriod * 60
    : 0;

  const [timeLeft, setTimeLeft] = useState<number>(() => {
    const savedTimeLeft = localStorage.getItem("timeLeft");
    if (savedTimeLeft) {
      return parseInt(savedTimeLeft, 10);
    }
    const start = new Date(startTime).getTime();
    const now = new Date().getTime();
    const elapsedSeconds = Math.floor((now - start) / 1000);
    const remaining = totalTimeSeconds - elapsedSeconds;
    return remaining > 0 ? remaining : 0;
  });

  // Format to MM:SS
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const storedPayloadString = localStorage.getItem("examFormSubmitPayload");
  const storedPayload = storedPayloadString
    ? JSON.parse(storedPayloadString)
    : null;

  useEffect(() => {
    if (timeLeft <= 0) {
      // Submit exam when time is up
      r.handleExamSubmit();
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval); // Stop the timer
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval); // Cleanup interval on unmount
  }, [timeLeft]);

  useEffect(() => {
    localStorage.setItem("selectedAnswers", JSON.stringify(selectedAnswers));
    localStorage.setItem(
      "currentQuestionIndex",
      currentQuestionIndex.toString(),
    );
    localStorage.setItem("timeLeft", timeLeft.toString());
  }, [selectedAnswers, currentQuestionIndex, timeLeft]);

  useEffect(() => {
    if (parsedData?.questionDetails?.length) {
      setQuestions(parsedData.questionDetails);
    }
  }, []);

  const currentQuestion = questions[currentQuestionIndex];

  // ✅ Handlers
  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const r = {
    async handleExamSubmit() {
      try {
        setLoading(true);
        setSubmitted(true);
        const questionDetails = questions.map((question, index) => ({
          questionContent: question.content || question.question,
          userAnswer: selectedAnswers[index] || "No answer selected",
        }));

        const finishedTime = new Date().toISOString();
        const timeSpentSeconds = Math.floor(
          (new Date(finishedTime).getTime() - new Date(startTime).getTime()) /
            1000,
        );
        //  total minutes and secs spent on exams
        const minutes = Math.floor(timeSpentSeconds / 60);
        const seconds = timeSpentSeconds % 60;

        const formattedTime = `${minutes}:${seconds.toString().padStart(2, "0")}m`;
        localStorage.setItem("timeSpentOnAttendingQuestion", formattedTime);

        const submitQuestionPayload = {
          userId: storedPayload.userId,
          program: storedPayload.program,
          subject: storedPayload.subject,
          section: storedPayload.section,
          type: storedPayload.type,
          year: storedPayload.year,
          selectedTopics: storedPayload.selectedTopics,
          totalTime: timeSpentSeconds,
          startDate: startTime,
          finishedDate: finishedTime,
          questionDetails: questionDetails,
        };
        const response = await Services.exams.submitQuestions(
          submitQuestionPayload,
        );
        if (response) {
          setShowAlert(true);
          setAlertMessage(response?.message);
          setAlertStatus("success");
          localStorage.setItem("submitQuestion", JSON.stringify(response));
          localStorage.setItem("examCompleted", "true");
          localStorage.removeItem("timeLeft");
          localStorage.removeItem("examStartTime");
          localStorage.removeItem("selectedAnswers");
          localStorage.removeItem("currentQuestionIndex");
          // localStorage.removeItem('questions');
          // localStorage.removeItem('examFormSubmitPayload');
          setTimeout(() => {
            setShowAlert(false);
            navigate("/exam-complete");
          }, 5000);
        }
      } catch (error: any) {
        if (error.response) {
          const data = error.response.data;
          const mainMessage =
            data?.errors && Array.isArray(data.errors) && data.errors.length > 0
              ? data.errors[0].message
              : data?.message || "An unexpected error occurred.";
          setShowAlert(true);
          setAlertMessage(mainMessage);
          setAlertStatus("error");
          setTimeout(() => setShowAlert(false), 4000);
        }
      } finally {
        setLoading(false);
      }
    },
  };

  return (
    <div className="bg-creamWhite border border-creamWhite relative">
      <div className="w-full bg-primaryWhite h-[90px] border md:h-[100px] pt-[15px] md:pt-[30px] md:pl-[3%] border-t border-b border-[#d5d5d5] shadow-[0_4px_10px_#e0e0e0]">
        <div className="flex  ml-[3%] md:ml-[7%] justify-between md:gap-[68%] w-[95%] md:w-[79%]  lg:mx-auto">
          <div onClick={handleGoBack}>
            <BackButton />
          </div>
          <div className="pt-[10px] md:pt-0">
            <Button onClick={() => navigate("/overview")}> Dashboard </Button>
          </div>
        </div>
      </div>

      <div className="w-[93%] md:w-[85%] lg:w-[44%] absolute top-[14%] md:top-[18%] left-[3%] md:left-[8%] lg:left-[28%] text-[14px] md:text-xl flex items-center  justify-between text-center mb-4">
        <h2 className="font-semibold"> {storedPayload?.subject} </h2>
        <div className="flex gap-[10px] items-center">
          <p className="font-bold pt-[7px] hidden md:block text-[17px]">
            Time Remaining:
          </p>

          <span
            className={`px-8 py-1 rounded-[30px] text-white transition-colors duration-500 ${
              Number(minutes) < 5 ? "bg-[#ff0808]" : "bg-green-600"
            }`}
          >
            ⏱ {minutes}:{seconds < 10 ? `0${seconds}` : seconds}
          </span>
        </div>
      </div>

      <div className="w-[95%] md:w-[85%] lg:w-[45%] lg:h-auto  mx-auto  mt-[20%] md:mt-[23%] lg:mt-[9%] lg:mb-[4%] pt-[40px] px-[20px] md:px-[50px] bg-primaryWhite rounded-[15px] shadow-md">
        <h2 className="font-semibold mb-[3%]"> {currentQuestion?.content} </h2>
        <div className="space-y-[25px] mb-[30px]">
          {currentQuestion?.answers_suggestion.map(
            (option: string, index: number) => (
              <label
                key={index}
                className={`flex items-center border border-borderColor hover:border-primaryBlue hover:bg-[#e8f1f9] cursor-pointer rounded-[7px] p-[12px] ${
                  selectedAnswers[currentQuestionIndex] === option
                    ? "bg-blue-100 border-primaryBlue"
                    : "bg-[#f5f5f5]"
                }`}
                // className="flex items-center border border-borderColor hover:border-primaryBlue hover:bg-[#e8f1f9] cursor-pointer rounded-[7px] p-[12px] bg-[#f5f5f5]"
              >
                <input
                  type="radio"
                  name={`answer-${currentQuestionIndex}`}
                  className="mr-2 cursor-pointer"
                  checked={selectedAnswers[currentQuestionIndex] === option}
                  onChange={() => {
                    const updatedAnswers = {
                      ...selectedAnswers,
                      [currentQuestionIndex]: option,
                    };
                    setSelectedAnswers(updatedAnswers);
                    localStorage.setItem(
                      "selectedAnswers",
                      JSON.stringify(updatedAnswers),
                    );
                  }}

                  // onChange={() =>
                  //   setSelectedAnswers((prev) => ({ ...prev, [currentQuestionIndex]: option }))
                  // }
                />
                {option}
              </label>
            ),
          )}
        </div>
        <div className="lg:flex justify-between gap-[5%] mt-[5%] lg:pb-[4%]">
          <div className="pt-[20px]">
            {" "}
            Questions: {currentQuestionIndex + 1} out of{" "}
            {parsedData?.questionDetails?.length}
          </div>
          <div className="flex space-x-8">
            {currentQuestionIndex > 0 && (
              <div className="w-[35%] lg:w-[70px] my-[50px] lg:my-0">
                <button
                  className="border w-[100px] h-[40px]  border-primaryBlue rounded-[8px] text-primaryBlue hover:bg-primaryBlue hover:text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handlePrevious}
                  disabled={loading || submitted}
                >
                  Previous
                </button>
              </div>
            )}

            <div className="w-[35%] lg:w-[120px] ml-[3%] my-[50px] lg:my-0">
              <Button
                className="bg-primaryBlue  text-white p-20 rounded"
                onClick={handleNext}
                disabled={
                  currentQuestionIndex >=
                  parsedData?.questionDetails?.length - 1
                }
              >
                Next
              </Button>
            </div>

            {currentQuestionIndex ===
              parsedData?.questionDetails?.length - 1 && (
              <div className="w-[35%] lg:w-[120px] my-[40px] lg:my-0">
                {loading ? (
                  <Button>
                    <ComponentLoader color={"#fff"} />
                  </Button>
                ) : (
                  <Button
                    className="bg-primaryBlue text-white px-4 py-2 rounded"
                    onClick={r.handleExamSubmit}
                  >
                    Finish Quiz
                  </Button>
                )}
              </div>
            )}

            {/* <div className='w-[35%] lg:w-[120px]'>
                    { loading ? (  <Button>
                        <ComponentLoader color={'#fff'} />
                      </Button> ) :
                  <Button
                  className="bg-primaryBlue text-white px-4 py-2 rounded"
                  onClick={r.handleExamSubmit}
                >
                  Finish Quiz
                </Button>
                  }
                </div> */}
          </div>
        </div>
      </div>
      {showAlert && <Alert message={alertMessage} status={alertStatus} />}
    </div>
  );
};

export default Question;
