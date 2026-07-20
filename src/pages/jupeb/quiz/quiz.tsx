import { useEffect, useState } from "react";
import Layout from "../../../components/layout/layout";
import {
  QuizIcon,
  RedStreakIcon,
  QuizIcon1,
  QuizIcon2,
  LeaderboardPics,
  FirstTag,
  SecondTag,
  ThirdTag,
  UpperBoldTriangle,
  DownBoldTriangle,
} from "../../../assets/icon";
import { Button } from "../../../components/shared";
import {
  ChallengeCard,
  LeaderBoardMiniCard,
  LongMiniCard,
  QuizChallengeCard,
} from "../../../components/card";
import { useSelector } from "react-redux";
import { Helper } from "../../../components";
import type { ReduxStore } from "../../../redux/store";
import { Services } from "../../../service";
import type { LeaderboardUser } from "../../../types/overview";
import type {
  PerformanceData,
  QuizData,
  QuizHistoryItem,
} from "../../../types/quiz";
import { useNavigate } from "react-router-dom";

const { ComponentLoader } = Helper;

const Quiz = () => {
  const userId = useSelector((state: ReduxStore) => state.auth.userId);
  const streak = useSelector((state: ReduxStore) => state.auth.streak);
  const program = useSelector((state: ReduxStore) => state.auth.program);

  const [activeTab, setActiveTab] = useState("available");
  const navigate = useNavigate();
  const icons = [<QuizIcon />, <QuizIcon1 />, <QuizIcon2 />];
  const colors = ["#ffc67d", "#4cb851", "#ffffff"];
  const subjectColor = ["#000", "#fff", "#106EBE"];
  // types.ts (optional)

  const [availableQuizData, setAvailableQuizData] = useState<QuizData[]>([]);
  const [historyData, setHistoryData] = useState<QuizHistoryItem[]>([]);
  const [leaderBoardInformation, setLeaderBoardInformation] = useState<
    LeaderboardUser[]
  >([]);

  const [loading, setLoading] = useState({
    availableQuiz: false,
    history: false,
    leaderBoard: false,
  });

  const [performanceData, setPerformanceData] = useState<PerformanceData>({
    totalCorrect: 0,
    totalQuestions: 0,
    averagePercentage: 0,
    attempts: 0,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;
  const totalRows =
    activeTab === "available"
      ? availableQuizData?.length || 0
      : activeTab === "history"
        ? historyData?.length || 0
        : leaderBoardInformation?.length || 0;
  const totalPages = Math.ceil(totalRows / rowsPerPage);

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;

  const currentQuiz =
    activeTab === "available"
      ? availableQuizData?.slice(indexOfFirstRow, indexOfLastRow)
      : activeTab === "history"
        ? historyData?.slice(indexOfFirstRow, indexOfLastRow)
        : leaderBoardInformation?.slice(indexOfFirstRow, indexOfLastRow);

  // leaderboard pagination
  const leaderboardRemaining = leaderBoardInformation.slice(3);

  // calculate pagination on only the remaining
  const leaderBoardTotalRows = leaderboardRemaining.length;
  const leaderBoardTotalPages = Math.ceil(leaderBoardTotalRows / rowsPerPage);

  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;

  // Paginate the remaining leaderboard
  const paginatedLeaderboard = leaderboardRemaining.slice(
    indexOfFirst,
    indexOfLast,
  );

  // Map and attach rank labels
  const leaderboardWithRanks = paginatedLeaderboard.map((item, index) => {
    const absoluteRank = indexOfFirst + index + 4; // +4 because top 3 are fixed

    const rankLabel =
      absoluteRank === 1
        ? "1st"
        : absoluteRank === 2
          ? "2nd"
          : absoluteRank === 3
            ? "3rd"
            : `${absoluteRank}th`;

    return {
      ...item,
      rankLabel,
    };
  });

  const performanceQuiz = async () => {
    if (!userId) return;
    try {
      const response = await Services.quiz.quizPerformance(userId, program!);
      setPerformanceData(response?.data || []);
    } catch (error) {
      void error;
    }
  };

  const fetchAvailableQuizData = async () => {
    if (!userId) return;
    try {
      setLoading((prev) => ({ ...prev, availableQuiz: true }));
      const response = await Services.quiz.fetchAvailableQuiz(userId, program!);
      setAvailableQuizData(response?.data || []);
    } catch (error) {
      void error;
    } finally {
      setLoading((prev) => ({ ...prev, availableQuiz: false }));
    }
  };

  const fetchHistoryQuizData = async () => {
    if (!userId) return;
    try {
      setLoading((prev) => ({ ...prev, history: true }));
      const response = await Services.quiz.fetchHistory(userId, program!);
      setHistoryData(response?.data || []);
    } catch (error) {
      void error;
    } finally {
      setLoading((prev) => ({ ...prev, history: false }));
    }
  };

  const leaderboard = async () => {
    if (!userId) return;
    try {
      setLoading((prev) => ({ ...prev, leaderBoard: true }));
      const response = await Services.quiz.leaderboard(program!);
      setLeaderBoardInformation(response?.data || []);
    } catch (error) {
      void error;
    } finally {
      setLoading((prev) => ({ ...prev, leaderBoard: false }));
    }
  };

  useEffect(() => {
    if (userId) {
      fetchAvailableQuizData();
      performanceQuiz();
    }
  }, [userId]);

  return (
    <div>
      <Layout>
        <div className="w-[88%] md:w-[91%] md-[50%] ml-[6%] md:ml-[4.5%] lg:ml-[4%]">
          <div className="bg-primaryWhite w-full md:w-full h-[150px] md:h-[160px] lg:h-[130px] pt-[30px] flex justify-between lg:ml-[4px] mt-[20px] px-[2%]">
            <div className="flex flex-col gap-[15px]">
              <h2 className="text-[18px] md:text-[30px] font-bold">
                {" "}
                Quiz Hub{" "}
              </h2>
              <p className="w-[68%] lg:w-full">
                {" "}
                Change yourself with interactive Quizzes
              </p>
            </div>
            <div className="w-[18%] md:w-[30%] lg:w-[20%] flex flex-col gap-[8px] md:flex md:flex-row md:gap-[20px] md:pt-[25px] ">
              <div className="pt-0 md:pt-[2px] lg:pt-0 ml-[10px] md:ml-0">
                <RedStreakIcon />
              </div>
              <p className="pt-0 md:pt-[3px] lg:pt-0"> Streak </p>
              <p className="text-[15px] md:text-[23px] font-bold lg:pl-[20px]">
                {" "}
                {streak || 0} days
              </p>
            </div>
          </div>
          <div className="bg-primaryBlue rounded-[20px] text-white lg:mx-auto w-full lg:w-[95%] h-[125px] md:h-[150px] lg:h-[145px] pt-[10px] md:pt-[15px] lg:pt-[30px] flex justify-between lg:ml-[2%] mt-[5%] lg:mt-[1.5%] px-[2%]">
            <div className="flex flex-col gap-[15px]">
              <h2 className="text-[19px] md:text-[30px] font-bold">
                {" "}
                Monthly Performance{" "}
              </h2>
              <p className="w-[80%] md:w-[60%] lg:w-full">
                {" "}
                {performanceData.totalCorrect}/{performanceData.totalQuestions}{" "}
                questions correct + Total attempt{" "}
                {performanceData.attempts}{" "}
              </p>
            </div>
            <div className="flex flex-col gap-[10px] pt-[0px] md:pt-[10px] pr-[1%]">
              <p className="text-[25px] md:text-[35px] font-bold">
                {" "}
                {Math.round(performanceData?.averagePercentage)}%
              </p>
              <p className=" "> Accuracy </p>
            </div>
          </div>

          <div className="w-full">
            {/* Tab Buttons */}
            <div className="bg-[#e0e0e0] mt-[20px] md:mt-[40px] w-full lg:w-[95%] flex flex-row gap-[10px] md:gap-[40px] lg:gap-[30px] lg:ml-[2%] h-[120px] lg:h-[100px] pt-[5px] md:pt-0 rounded-[20px] md:justify-center md:items-center px-[10px]">
              <div className="w-[40%] md:w-[60%] lg:w-[350px] pt-[7%] md:pt-0">
                <Button
                  color="bg-[#f5f5f5]"
                  textColor="text-[#333333]"
                  // onClick={() => setActiveTab("available")}
                  onClick={() => {
                    setActiveTab("available");
                    if (availableQuizData.length === 0 && userId) {
                      void fetchAvailableQuizData();
                    }
                  }}
                  className={`font-bold text-[16px] rounded-xl ${
                    activeTab === "available" ? "bg-primaryBlue text-white" : ""
                  }`}
                >
                  Available Quiz
                </Button>
              </div>

              <div className="pt-[35px] md:pt-0 w-[45%] md:w-[60%] lg:w-[350px]">
                <Button
                  color="bg-[#f5f5f5]"
                  textColor="text-[#333333]"
                  onClick={() => {
                    setActiveTab("history");
                    if (historyData.length === 0 && userId) {
                      void fetchHistoryQuizData();
                    }
                  }}
                  className={`font-bold text-[16px] rounded-xl ${
                    activeTab === "history" ? "bg-primaryBlue text-white" : ""
                  }`}
                >
                  History
                </Button>
              </div>

              <div className="pt-[25px] md:pt-0 w-[40%] md:w-[60%] lg:w-[350px]">
                <Button
                  color="bg-[#f5f5f5]"
                  textColor="text-[#333333]"
                  onClick={() => {
                    setActiveTab("leaderboard");
                    if (leaderBoardInformation.length === 0 && userId) {
                      void leaderboard();
                    }
                  }}
                  className={`font-bold text-[16px] rounded-xl ${
                    activeTab === "leaderboard"
                      ? "bg-primaryBlue text-white"
                      : ""
                  }`}
                >
                  Leader Board
                </Button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="mt-[30px] mb-[140px]">
              <div>
                {activeTab === "available" && (
                  <div>
                    {loading.availableQuiz ? (
                      <ComponentLoader />
                    ) : currentQuiz && currentQuiz?.length > 0 ? (
                      currentQuiz.map((quiz, index) => (
                        <ChallengeCard
                          key={quiz._id || index}
                          icon={icons[index % icons.length]}
                          title={`${quiz.period} ${quiz.title} challenge`}
                          description={`Test your ${quiz.title} knowledge with today's challenge`}
                          badgeText={quiz.title}
                          badgeColor={colors[index % colors.length]}
                          participants={quiz.participants || 0}
                          questions={quiz.totalQuestion || 0}
                          time={`${quiz.timePeriod || 0} mins`}
                          subjectTextColor={
                            subjectColor[index % subjectColor?.length]
                          }
                          date={new Date(quiz.createdAt).toLocaleDateString(
                            "en-GB",
                            {
                              weekday: "long",
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                          subjectBorder={
                            index === colors.length - 1
                              ? "1px solid #106EBE"
                              : undefined
                          }
                          onStartQuiz={() =>
                            navigate("/quiz-question", {
                              state: {
                                quizId: quiz._id,
                              },
                            })
                          }
                        />
                      ))
                    ) : (
                      <p className="text-center">No quizzes available</p>
                    )}
                  </div>
                )}

                {activeTab === "available" &&
                  availableQuizData &&
                  availableQuizData.length > 0 && (
                    <div className="flex items-center justify-center gap-4 mt-6">
                      <div className="w-[15%] md:w-[10%]">
                        <Button
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage((prev) => prev - 1)}
                        >
                          Prev
                        </Button>
                      </div>

                      <span className="font-medium">
                        Page {currentPage} of {totalPages}
                      </span>

                      <div className="w-[15%] md:w-[10%]">
                        <Button
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage((prev) => prev + 1)}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  )}
              </div>

              {activeTab === "history" && (
                <div>
                  {loading.history ? (
                    <ComponentLoader />
                  ) : historyData && historyData.length > 0 ? (
                    currentQuiz.map((item, index) => (
                      <QuizChallengeCard
                        id={item._id}
                        key={item.attemptId}
                        icon={icons[index % icons.length]}
                        title={item.title}
                        description={`Test your ${item.title} knowledge with ${item.period} Challenge`}
                        participants={item.participants}
                        questions={item.answers.length}
                        time={`${Math.floor(Number(item.timePeriod) / 60)} Mins`}
                        date={new Date(item.quizDate).toLocaleDateString(
                          "en-GB",
                          {
                            weekday: "long",
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                        accuracyPercentage={`${Math.ceil(parseFloat(item.percentage))}%`}
                        accuracyTextColor={
                          parseFloat(item.percentage) >= 50
                            ? "#4cb851"
                            : "#d32f2f"
                        }
                      />
                    ))
                  ) : (
                    <p className="text-center">No quiz history available</p>
                  )}

                  {historyData?.length > 0 && (
                    <div className="flex items-center justify-center gap-4 mt-6">
                      <div className="w-[15%] md:w-[10%]">
                        <Button
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage((prev) => prev - 1)}
                        >
                          Prev
                        </Button>
                      </div>

                      <span className="font-medium">
                        Page {currentPage} of {totalPages}
                      </span>
                      <div className="w-[15%] md:w-[10%]">
                        <Button
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage((prev) => prev + 1)}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "leaderboard" && (
                <div>
                  {/* TOP 3 ALWAYS FIXED */}
                  <div className="md:mx-auto md:w-full flex flex-col lg:flex-row md:items-center md:justify-center gap-[20px]">
                    {loading.leaderBoard ? (
                      <ComponentLoader />
                    ) : (
                      leaderBoardInformation
                        .slice(0, 3)
                        .map((item, index) => (
                          <LeaderBoardMiniCard
                            key={index}
                            avatar={<LeaderboardPics />}
                            name={`${item.student.firstName.slice(0, 3)} ${item.student.lastName.slice(0, 3)}`}
                            level={item.level}
                            tag={
                              index === 0 ? (
                                <FirstTag />
                              ) : index === 1 ? (
                                <SecondTag />
                              ) : (
                                <ThirdTag />
                              )
                            }
                            progress={item.level}
                            rankLabel={
                              index === 0
                                ? "1st"
                                : index === 1
                                  ? "2nd"
                                  : index === 2
                                    ? "3rd"
                                    : `${index + 1}th`
                            }
                          />
                        ))
                    )}
                  </div>

                  {/* REMAINING LEADERBOARD WITH PAGINATION */}
                  <div className="flex md:pb-[90px] mt-[30px] flex-col  md:items-center md:justify-center">
                    {leaderboardWithRanks.map((item, index) => (
                      <LongMiniCard
                        key={index}
                        name={`${item.student.firstName.slice(0, 3)} ${item.student.lastName.slice(0, 3)}`}
                        progress={item.level}
                        currentLevel={item.level}
                        level={item.level}
                        rank={item.rankLabel}
                        PicComponent={<LeaderboardPics />}
                        IconComponent={
                          index % 2 === 0 ? (
                            <UpperBoldTriangle />
                          ) : (
                            <DownBoldTriangle />
                          )
                        }
                      />
                    ))}

                    {/* PAGINATION BUTTONS */}
                    {leaderBoardTotalRows > rowsPerPage && (
                      <div className="w-[75%] mx-auto md:w-auto flex items-center justify-center gap-4 mt-6 pb-10">
                        <div className=" md:w-[40%]">
                          <Button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((prev) => prev - 1)}
                          >
                            Prev
                          </Button>
                        </div>

                        <span className="font-medium w-[70%] text-center">
                          Page {currentPage} of {leaderBoardTotalPages}
                        </span>

                        <div className="md:w-[40%]">
                          <Button
                            disabled={currentPage === leaderBoardTotalPages}
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                          >
                            Next
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Layout>
    </div>
  );
};

export default Quiz;
