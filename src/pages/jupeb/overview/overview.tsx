import { useEffect, useState } from "react";
import Layout from "../../../components/layout/layout";
import {
  Gift,
  SmallVideo,
  ExamTaken,
  Leaderboard,
  DayStreak,
  StudyTime,
  Rank1,
  Rank2,
  Rank3,
  Rank4,
  UpperTriangle,
  DownTriangle,
} from "../../../assets/icon";
import "react-circular-progressbar/dist/styles.css";
import { Harmonic, Equation } from "../../../assets/images";
import { MiniCard } from "../../../components/card";
import type { ReduxStore } from "../../../redux/store";
import { useSelector } from "react-redux";
import {
  ProgressBarWithAction,
  PeterProgressBar,
} from "../../../components/progressbar";
import { overviewDetails } from "../../../service/overview";
import {
  ClassContent,
  QuizContent,
  UserRankCard,
} from "../../../components/overview";
import { Services } from "../../../service";
import { Helper } from "../../../components";
import { useLocation, useNavigate } from "react-router-dom";
import type {
  Overviews,
  ProgressData,
  LeaderboardUser,
  PerformanceOverview,
} from "../../../types/overview";
import Alert from "../../../components/helpers/alert";
import type { QuizData } from "../../../types/quiz";
import { GetStudentUpcomingClassByStudentId } from "../../../service/liveClass";
const { Spinner, ComponentLoader } = Helper;

const formatStudyTime = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === "") return "0m";
  return String(value).replace(/sh$/i, "s");
};

const Overview = () => {
  const streak = useSelector((state: ReduxStore) => state.auth.streak);
  const level = useSelector((state: ReduxStore) => state.auth.level) || 1;
  const location = useLocation();
  const message = location.state?.message;
  const status = location.state?.status;
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertStatus, setAlertStatus] = useState("");
  const [liveLectures, setLiveLectures] = useState<Array<any>>([]);
  const [duration, setDuration] = useState("weekly");
  const firstName = useSelector((state: ReduxStore) => state.auth.firstName);
  const lastName = useSelector((state: ReduxStore) => state.auth.lastName);
  const userId = useSelector((state: ReduxStore) => state.auth.userId);
  const program = useSelector((state: ReduxStore) => state.auth.program);
  const isJamb = program === "Jamb";
  const isWaec = program === "Waec";
  const [activeTab, setActiveTab] = useState<"textbook" | "video" | "exam">(
    isJamb || isWaec ? "exam" : "textbook",
  );
  const currentLevel = 3;
  const navigate = useNavigate();
  const progress = ((currentLevel - 1) / 4) * 100;
  const [overviewData, setOverviewData] = useState<Overviews | null>(null);
  const [leaderBoardInformation, setLeaderBoardInformation] = useState<
    LeaderboardUser[]
  >([]);
  const rankIcons = [Rank1, Rank2, Rank3, Rank4];

  const [availableQuizData, setAvailableQuizData] = useState<QuizData[]>([]);

  const [progressPercentage, setProgressPercentage] = useState<ProgressData>({
    textbooks: [],
    videos: [],
    exams: [],
  });
  const [performanceOverview, setPerformanceOverview] =
    useState<PerformanceOverview>({
      totalQuestions: 0,
      totalCorrect: 0,
      averageScore: 0,
      textbooks: [],
      period: "weekly",
    });
  const [loading, setLoading] = useState({
    overview: false,
    progress: false,
    leaderboard: false,
    referrals: false,
    performance: false,
    upComingQuiz: false,
    upComingClasses: false,
  });

  const [referralsInformation, setReferralsInformation] = useState({
    refPoints: 0,
    referral: 0,
    monthlyPoints: 0,
  });

  // overView Card Display
  useEffect(() => {
    const overviewInfo = async (userId: number | string) => {
      try {
        setLoading((prev) => ({ ...prev, overview: true }));

        const response = await overviewDetails(userId, program!);
        setOverviewData(response?.data?.overview);
      } catch (error) {
        void error;
      } finally {
        setLoading((prev) => ({ ...prev, overview: false }));
      }
    };
    if (userId) {
      overviewInfo(userId);
    }
  }, []);

  // percentage progress
  useEffect(() => {
    const percentageProgress = async (userId: number | string) => {
      try {
        setLoading((prev) => ({ ...prev, progress: true }));
        const response = await Services.overview.percentageProgress(
          userId,
          program!,
        );
        if (response) {
          setProgressPercentage({
            textbooks: response?.textbooks || [],
            videos: response?.videos || [],
            exams: response?.exams || [],
          });
        }
      } catch (error) {
        void error;
      } finally {
        setLoading((prev) => ({ ...prev, progress: false }));
      }
    };
    if (userId) {
      percentageProgress(userId);
    }
  }, []);

  // leaderboard
  useEffect(() => {
    const leaderBoardDisplay = async () => {
      try {
        setLoading((prev) => ({ ...prev, leaderboard: true }));
        const response = await Services.overview.leaderboard(program!);
        setLeaderBoardInformation(response?.data);
      } catch (error) {
        void error;
      } finally {
        setLoading((prev) => ({ ...prev, leaderboard: false }));
      }
    };
    leaderBoardDisplay();
  }, []);

  useEffect(() => {
    if (!userId || !program) return;
    const liveClass = async (userId: number, program: string) => {
      try {
        setLoading((prev) => ({ ...prev, upComingClasses: true }));
        const response = await GetStudentUpcomingClassByStudentId(
          userId,
          program,
        );
        setLiveLectures(response?.classes || []);
      } catch (error) {
        void error;
      } finally {
        setLoading((prev) => ({ ...prev, upComingClasses: false }));
      }
    };
    if (userId && program) {
      liveClass(userId, program);
    }
  }, [userId, program]);

  // referrals
  useEffect(() => {
    const referralsDetails = async (userId: number | string) => {
      try {
        setLoading((prev) => ({ ...prev, referrals: true }));
        const response = await Services.overview.referrals(userId, program!);
        const { refPoints, referral, monthlyPoints } = response.data;
        if (response.data) {
          setReferralsInformation({
            refPoints,
            referral,
            monthlyPoints,
          });
        }
      } catch (error) {
        void error;
      } finally {
        setLoading((prev) => ({ ...prev, referrals: false }));
      }
    };
    if (userId) {
      referralsDetails(userId);
    }
  }, []);

  //  performance
  useEffect(() => {
    const overAllPerformance = async (
      userId: number | string,
      duration: string,
    ) => {
      try {
        setLoading((prev) => ({ ...prev, performance: true }));
        const response = await Services.overview.overAllPerformance(
          userId,
          duration,
          program!,
        );
        setPerformanceOverview(response.data);
      } catch (error) {
        void error;
      } finally {
        setLoading((prev) => ({ ...prev, performance: false }));
      }
    };
    if (userId) {
      overAllPerformance(userId, duration);
    }
  }, [userId, duration]);

  useEffect(() => {
    const overAllPerformance = async (userId: number) => {
      try {
        setLoading((prev) => ({ ...prev, upComingQuiz: true }));
        const response = await Services.quiz.fetchAvailableQuiz(
          userId,
          program!,
        );
        setAvailableQuizData(response?.data || []);
      } catch (error) {
        void error;
      } finally {
        setLoading((prev) => ({ ...prev, upComingQuiz: false }));
      }
    };
    if (userId) {
      overAllPerformance(userId);
    }
  }, [userId]);

  useEffect(() => {
    if (message) {
      setAlertMessage(message);
      setAlertStatus(status);
      setShowAlert(true);
      const timer = setTimeout(() => setShowAlert(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [message, status]);

  return (
    <Layout>
      <div className="w-[88.5%] md:w-[93%] lg:w-full mt-[20px] lg:mt-0 ml-[6%] md:ml-[3%] lg:ml-0 pl-[13px] md:pl-[40px] lg:flex justify-between border-[#d5d5d5] shadow-[0_4px_10px_#e0e0e0]">
        <div>
          <p className="text-[20px] md:text-4xl flex flex-col font-bold pt-[30px]">
            {" "}
            Overview
          </p>
          <p className="w-[70%] md:w-[78%] lg:w-full text-[12px] md:text-[18px] lg:text-[16px] pt-[10px] pb-[15px] pl-[5px]">
            {" "}
            Hi {firstName + " " + lastName}, here's your progress today!
          </p>
        </div>
        <div className="w-[95%] lg:w-[30%] xl:w-[27%] flex h-[60px] lg:pt-[40px]">
          <div>
            <Leaderboard />
          </div>
          <div className="w-full p-4">
            <div className="w-[100px] md:w-[180px] lg:w-full h-5 bg-blue-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-primaryBlue rounded-full"
                style={{
                  width: `${progress}%`,
                  transition: "width 0.5s ease-in-out",
                }}
              />
            </div>
          </div>
          <p className="w-full lg:w-[80%] pt-[15px] text-[16px] md:text-[18px]">
            {" "}
            Level: {level}
          </p>
        </div>
      </div>
      <div className="md:pl-[2.9%] mt-[4%] md:mt-[2%]">
        <div className="relative w-[88%] md:w-[96%] lg:w-[98%] ml-[29px] md:ml-0 h-[250px] md:h-[225px] bg-[#087cdf] text-white p-4 rounded-[5px] lg:rounded-lg overflow-hidden flex gap-[290px] lg:gap-[100px] ">
          {/* Banner content */}
          <div className="pl-[1%] md:pl-[7%] lg:pl-[50px] ">
            <div className="w-[280px] md:w-[390px] lg:w-full">
              <h2 className="text-[15px] md:text-[18px] lg:text-3xl font-bold pt-[20px] lg:pt-0">
                Upgrade to Premium & Save 20%
              </h2>
              <p className="w-[100%]  mt-[20px] text-[15px] md:text-[16.5px] lg:text-[16px]">
                Get unlimited access to all textbooks, live classes, Exam
                Practice, AOC question and past questions.
              </p>
            </div>

            <div className="my-[15px] text-[14px] md:text-[16px]">
              <button className="w-[50%] lg:w-[40%] bg-primaryYellow text-white px-4 py-2 rounded-[8px] hover:bg-blue-700 transition duration-200 cursor-pointer">
                Claim Offer
              </button>
            </div>
          </div>
          <div className="none lg:block">
            <Gift />
          </div>
        </div>

        <div className="ml-[6%] md:ml-0 md:flex flex-wrap gap-[20px] lg:gap-[5% mt-[20px]">
          {!isJamb && !isWaec && (
            <MiniCard
              icon={SmallVideo}
              title="Textbooks Read"
              value={
                loading.overview ? (
                  <ComponentLoader color={"#106EBE"} />
                ) : (
                  overviewData?.textBooksRead || 0
                )
              }
            />
          )}
          <MiniCard
            icon={ExamTaken}
            title="Exam Taken"
            value={
              loading.overview ? (
                <ComponentLoader color={"#106EBE"} />
              ) : (
                overviewData?.examsTaken || 0
              )
            }
          />
          <MiniCard
            icon={StudyTime}
            title="Study Time"
            value={
              loading.overview ? (
                <ComponentLoader color={"#106EBE"} />
              ) : (
                formatStudyTime(overviewData?.studyTime)
              )
            }
          />
          <MiniCard
            icon={DayStreak}
            title="Day Streak"
            value={
              loading.overview ? (
                <ComponentLoader color={"#106EBE"} />
              ) : (
                streak || 0
              )
            }
          />
        </div>

        <div className="lg:flex gap-[30px] mt-[30px] sm:mt-0">
          <div className="ml-[6%] md:ml-0 w-[88%] md:w-[96%] lg:w-[60%] flex gap-[60px] mb-6">
            <div className="w-[100%] h-[320px] lg:h-auto bg-primaryWhite p-2 md:p-4 rounded-[15px] shadow">
              <div className="flex px-1 md:px-4 justify-between">
                <div>
                  <h3 className="text-[14px] md:text-[16px] font-bold pt-[6px]">
                    Overall performance
                  </h3>
                </div>

                <div className="cursor-pointer ">
                  <select
                    className="bg-primaryBlue p-[6px] rounded-[12px] text-primaryWhite outline-none cursor-pointer"
                    value={duration}
                    onChange={(e) => {
                      setDuration(e.target.value);
                    }}
                  >
                    <option
                      value="weekly"
                      className="bg-primaryWhite cursor-pointer text-black"
                    >
                      Weekly
                    </option>
                    <option
                      value="monthly"
                      className="bg-primaryWhite cursor-pointer text-black"
                    >
                      Monthly
                    </option>
                    <option
                      value="yearly"
                      className="bg-primaryWhite cursor-pointer text-black"
                    >
                      Yearly
                    </option>
                    <option
                      value="all-time"
                      className="bg-primaryWhite cursor-pointer text-black"
                    >
                      All Time
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex px-1 md:px-4 my-[22px] lg:my-[8px] gap-[20px]">
                <div className="w-[60%] h-[60%] md:h-[40%] rounded-[10px] bg-[#e8f1f9]">
                  <div className="flex flex-col justify-center items-center gap-[10px]  mt-[20px] mb-[10px]">
                    <p className="text-[20px] font-bold pt-[10px] text-[#106ebe]">
                      {" "}
                      {loading.performance ? (
                        <ComponentLoader />
                      ) : (
                        Math.round(performanceOverview?.averageScore)
                      )}{" "}
                    </p>
                    <p className="text-[12px] md:text-[16px] font-semibold">
                      {" "}
                      Average Score{" "}
                    </p>
                  </div>
                </div>

                <div className="w-[60%] h-[40%] rounded-[10px] bg-[#fff6e9]">
                  <div className="flex flex-col justify-center items-center gap-[10px]  mt-[20px] mb-[10px]">
                    <p className="text-[20px] font-bold pt-[10px] text-[#ff9f23]">
                      {loading.performance ? (
                        <ComponentLoader />
                      ) : (
                        <>
                          {performanceOverview?.totalCorrect}/
                          {performanceOverview?.totalQuestions}
                        </>
                      )}
                    </p>
                    <p className="text-[12px] md:text-[16px]font-semibold">
                      {" "}
                      Quizzes Passed{" "}
                    </p>
                  </div>
                </div>
              </div>
              <div className="pr-4 md:px-4 flex flex-col gap-[20px] lg:gap-[10px]">
                {loading?.performance ? (
                  <ComponentLoader />
                ) : performanceOverview?.textbooks &&
                  performanceOverview.textbooks.length > 0 ? (
                  performanceOverview.textbooks.map((book, index) => (
                    <PeterProgressBar
                      key={`textbook-${index}`}
                      label={book.bookName}
                      progress={book.progressPercentage}
                      currentLevel={book.progressPercentage}
                      color={
                        book.progressPercentage >= 50
                          ? "bg-primaryBlue"
                          : "bg-[#ffa024]"
                      }
                    />
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4 italic">
                    📚 No textbook performance data available yet
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="ml-[6%] md:ml-0  h-[230px] md:h-[325px] w-[87%] md:w-[96%] lg:w-[35%]  bg-primaryWhite  mb-[20px] rounded-[15px]">
            <p className="pl-[20px] pt-[20px] text-[16px] md:text-[20px] font-bold">
              {" "}
              Referral Points{" "}
            </p>
            <div className="text-center">
              <p className="text-[16px] md:text-[20px] pt-[20px] md:pt-[60px] font-bold">
                {" "}
                {loading.referrals ? (
                  <ComponentLoader />
                ) : (
                  referralsInformation.refPoints
                )}{" "}
                <span className="text-[13px]"> Available points</span>
              </p>
              <div className="flex flex-col">
                <div className="flex gap-[30px] justify-evenly pt-[20px] md:pt-[70px] text-[14px] md:text-[17px]">
                  <p> This Month</p>
                  <p>
                    {" "}
                    {loading.referrals ? (
                      <ComponentLoader />
                    ) : (
                      `${referralsInformation.monthlyPoints}pts`
                    )}{" "}
                  </p>
                </div>

                <div className="flex gap-[40px] justify-evenly pt-[30px] text-[14px] md:text-[17px]">
                  <p> Referral </p>
                  <p>
                    {" "}
                    {loading.referrals ? (
                      <ComponentLoader />
                    ) : (
                      referralsInformation.referral
                    )}{" "}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Row */}
        <div className="w-full lg:flex gap-[30px] mt-[6%] sm:mt-0">
          <div className="ml-[6%] md:ml-0 mb-[7%] lg:mb-0 w-[87%] md:w-[96%] lg:w-[60%] bg-primaryWhite p-[20px] rounded-[20px] shadow">
            <div className="flex justify-between px-1 lg:px-4 font-bold text-[14px] md:text-[17px]">
              <p> Upcoming Quiz</p>
              <p
                className="text-primaryBlue underline cursor-pointer"
                onClick={() => navigate("/quiz")}
              >
                {" "}
                See All
              </p>
            </div>

            {loading.upComingQuiz ? (
              <ComponentLoader />
            ) : availableQuizData.length > 0 ? (
              availableQuizData.slice(0, 2).map((quiz) => (
                <QuizContent
                  key={quiz._id}
                  image={
                    quiz.title.toLowerCase().includes("chem")
                      ? Harmonic
                      : Equation
                  }
                  title={`${quiz.title} Quiz`}
                  subject={quiz.title}
                  duration={`${quiz.timePeriod} Mins`}
                  questions={quiz.totalQuestion}
                  date={new Date(quiz.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                  time={new Date(quiz.createdAt).toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  onJoin={() => alert(`Joining ${quiz.title} Quiz`)}
                />
              ))
            ) : (
              <div className="text-[16px] text-center font-bold mt-[20px]">
                <p>No available quizzes yet.</p>
              </div>
            )}
          </div>

          {/* Leaderboard */}
          <div className="ml-[6%] md:ml-0 w-[86%] md:w-[95%] lg:w-[35%] bg-primaryWhite p-4 rounded-[15px] shadow">
            <div className="flex justify-between px-1 md:px-4 mt-[2%] md:mt-0">
              <h3 className="pt-[15px] md:pt-0 text-[13px] md:text-[17px] font-bold">
                Leaderboard
              </h3>
              <button
                className="mt-2 text-primaryBlue font-bold underline text-[16px] cursor-pointer"
                onClick={() => navigate("/leaderboard")}
              >
                See All
              </button>
            </div>
            <div className="text-[14px] md:text-[16px] my-[20px] md:w-[94%] md:ml-[18px]">
              {loading.leaderboard ? (
                <ComponentLoader />
              ) : (
                leaderBoardInformation &&
                leaderBoardInformation
                  .slice(0, 10)
                  .map((user: LeaderboardUser, index: number) => (
                    <UserRankCard
                      key={index}
                      name={
                        user?.student?.firstName + " " + user?.student?.lastName
                      }
                      level={user.level}
                      // point={`(${user.points} pts)`}
                      RankIcon={rankIcons[index % 4]}
                      ArrowIcon={index % 2 === 0 ? UpperTriangle : DownTriangle}
                    />
                  ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:flex lg:items-stretch md:gap-[30px]">
          <div className="bg-primaryWhite p-4 rounded-[15px] shadow ml-[6%] md:ml-0 w-[85%] md:w-[95%] lg:w-[59.9%] mt-[30px] mb-[40px] md:mb-[40px] lg:mb-[120px]">
            <div className="mb-[20px] lg:mt-[16px]">
              <p className="text-[17px] font-bold"> Continue Learning</p>
              <p className="text-[14px] py-[8px]">
                {" "}
                Pick up where you left off{" "}
              </p>
            </div>
            {/* Tabs Header */}
            <div className="flex md:gap-[60px] border-b border-gray-200">
              {!isJamb && !isWaec && (
                <button
                  className={`px-4 py-2 text-[11px] md:text-[17px] font-bold cursor-pointer ${
                    activeTab === "textbook"
                      ? "border-b-2 border-primaryBlue text-primaryBlue"
                      : " hover:text-primaryBlue"
                  }`}
                  onClick={() => setActiveTab("textbook")}
                >
                  Textbook
                </button>
              )}

              <button
                className={`px-4 py-2 text-[11px] md:text-[17px] font-bold cursor-pointer ${
                  activeTab === "exam"
                    ? "border-b-2 border-primaryBlue text-primaryBlue cursor-pointer"
                    : "hover:text-primaryBlue"
                }`}
                onClick={() => setActiveTab("exam")}
              >
                Exam Practice
              </button>

              {!isJamb && !isWaec && (
                <button
                  className={`px-4 py-2 text-[11px] md:text-[17px] font-bold cursor-pointer ${
                    activeTab === "video"
                      ? "border-b-2 border-primaryBlue text-primaryBlue cursor-pointer"
                      : "hover:text-primaryBlue"
                  }`}
                  onClick={() => setActiveTab("video")}
                >
                  Video Tutorials
                </button>
              )}
            </div>

            {/* Tab Content */}
            <div className="mt-4">
              {activeTab === "textbook" && (
                <div className="md:px-4 flex flex-col">
                  {loading?.progress ? (
                    <ComponentLoader />
                  ) : progressPercentage?.textbooks &&
                    progressPercentage.textbooks.length > 0 ? (
                    progressPercentage.textbooks.map((item, index) => (
                      <ProgressBarWithAction
                        key={`textbook-${index}`}
                        label={item.title.slice(0, 3)}
                        progress={item.progress}
                        currentLevel={item.progress}
                        color="bg-[#ffa024]"
                        buttonText="Continue Reading"
                        type="textbook"
                      />
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4 italic">
                      📚 No textbooks available yet
                    </p>
                  )}
                </div>
              )}

              {activeTab === "video" && (
                <div className="md:px-4 flex flex-col">
                  {progressPercentage?.videos &&
                  progressPercentage.videos.length > 0 ? (
                    progressPercentage.videos.map((item, index) => (
                      <ProgressBarWithAction
                        key={`video-${index}`}
                        label={item.title.slice(0, 3)}
                        progress={item.progress}
                        currentLevel={item.progress}
                        color="bg-[#ffa024]"
                        buttonText="Continue Watching"
                        type="video"
                      />
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4 italic">
                      🎥 No videos available yet
                    </p>
                  )}
                </div>
              )}

              {activeTab === "exam" && (
                <div className="md:px-4 flex flex-col">
                  {loading?.progress ? (
                    <Spinner paddingTop={20} />
                  ) : progressPercentage?.exams &&
                    progressPercentage.exams.length > 0 ? (
                    progressPercentage.exams.map((item, index) => (
                      <ProgressBarWithAction
                        key={`exam-${index}`}
                        label={item.title}
                        progress={item.progress}
                        currentLevel={item.progress}
                        color="bg-[#ffa024]"
                        buttonText="Continue Exam"
                        type="exam"
                      />
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4 italic">
                      📝 No exams available yet
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {!isJamb && !isWaec && (
            <div className="bg-primaryWhite h-[520px] mb-[120px] lg:mb-auto md:h-[420px] lg:h-auto mx-auto md:mx-0 w-[85%] sm:w-[94%] lg:w-[35%] rounded-[15px] lg:mt-[30px]">
              <div className="flex pt-[4%] justify-between px-5 lg:px-1 lg:px-7 font-bold text-[14px] md:text-[17px]">
                <p> Upcoming Classes</p>
                <p
                  className="text-primaryBlue underline cursor-pointer"
                  onClick={() => navigate("/live-class")}
                >
                  {" "}
                  See All
                </p>
              </div>

              {loading.upComingClasses ? (
                <ComponentLoader />
              ) : liveLectures.length > 0 ? (
                liveLectures.slice(0, 3).map((lecture) => (
                  <ClassContent
                    key={lecture._id}
                    title={lecture.topic}
                    subject={lecture.program}
                    duration={`${lecture.duration} mins`}
                    date={new Date(lecture.startDate).toLocaleDateString(
                      "en-GB",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      },
                    )}
                    time={new Date(lecture.startDate).toLocaleTimeString(
                      "en-GB",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    )}
                  />
                ))
              ) : (
                <p className="text-center text-gray-400 py-6">
                  No live lectures available
                </p>
              )}
            </div>
          )}
        </div>
        {showAlert && <Alert message={alertMessage} status={alertStatus} />}
      </div>
    </Layout>
  );
};

export default Overview;
