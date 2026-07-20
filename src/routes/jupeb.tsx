import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { ReduxStore } from "../redux/store";
import { JupebPages } from "../pages";

const JambGuard = ({ children }: { children: React.ReactNode }) => {
  const program = useSelector((state: ReduxStore) => state.auth.program);
  if (program === "Jamb") return <Navigate to="/overview" replace />;
  return <>{children}</>;
};

const AuthRoutes = () => {
  return (
    <>
      {/* Overview */}
      <Routes>
        <Route path="/overview" element={<JupebPages.Overview.Overview />} />
        <Route
          path="/programs"
          element={<JupebPages.Programs />}
        />
        <Route
          path="/leaderboard"
          element={<JupebPages.Overview.Leaderboard />}
        />

        {/* Exam */}
        {/* <Route
          path="/exam-practice"
          element={<JupebPages.Exam.ExamPractice />}
        /> */}
        <Route path="/exam-history" element={<JupebPages.Exam.ExamHistory />} />
        <Route
          path="/exam-instruction"
          element={<JupebPages.Exam.ExamInstruction />}
        />
        <Route path="/exam-form" element={<JupebPages.Exam.ExamForm />} />
        <Route
          path="/exam-complete"
          element={<JupebPages.Exam.ExamComplete />}
        />
        <Route path="/exam-question" element={<JupebPages.Exam.Question />} />
        <Route path="/exam-answer" element={<JupebPages.Exam.Answer />} />
        <Route
          path="/exam-solution-answer"
          element={<JupebPages.Exam.ExamsSolutionsAnswer />}
        />

        {/* TextBook */}
        <Route
          path="/textbook"
          element={
            <JambGuard>
              <JupebPages.Textbook.Textbook />
            </JambGuard>
          }
        />
        <Route
          path="/topic/:bookId/:textBookName"
          element={
            <JambGuard>
              <JupebPages.Textbook.TopicSingle />
            </JambGuard>
          }
        />
        <Route
          path="/topic/reader/:bookId/:sectionId"
          element={
            <JambGuard>
              <JupebPages.Textbook.DocumentReader />
            </JambGuard>
          }
        />
        <Route
          path="/past-question/reader/:bookId/:sectionId"
          element={
            <JambGuard>
              <JupebPages.Textbook.DocumentReader />
            </JambGuard>
          }
        />
        <Route
          path="/analytics/:id"
          element={<JupebPages.Textbook.ViewAnalytics />}
        />
        <Route
          path="/past-Question"
          element={
            <JambGuard>
              <JupebPages.PastQuestion.PastQuestion />
            </JambGuard>
          }
        />
        <Route
          path="/past-Question/single/:bookId/:textBookName"
          element={
            <JambGuard>
              <JupebPages.PastQuestion.SinglePastQuestion />
            </JambGuard>
          }
        />

        {/* Live Class */}
        <Route
          path="/live-class"
          element={<JupebPages.LiveClass.LiveClass />}
        />

        {/* Others */}
        <Route path="/help-center" element={<JupebPages.Others.HelpCenter />} />
        <Route
          path="/referral-points"
          element={<JupebPages.Others.Referral />}
        />
        <Route
          path="/user-profile"
          element={<JupebPages.Others.UserProfile />}
        />

        {/* Transactions and Subscriptions */}
        <Route
          path="/subscriptions"
          element={<JupebPages.Subscription.Subscription />}
        />
        <Route path="/history" element={<JupebPages.Subscription.History />} />

        {/* Quiz */}

        <Route path="/quiz-answer" element={<JupebPages.Quiz.Answer />} />

        <Route path="/quiz" element={<JupebPages.Quiz.Quiz />} />
        <Route path="/quiz-question" element={<JupebPages.Quiz.Question />} />

        {/* Video Tutorial */}
        <Route
          path="/video-tutorial"
          element={<JupebPages.VideoTutorial.VideoTutorial />}
        />
        <Route
          path="/video-topics/:id/:title"
          element={<JupebPages.VideoTutorial.TopicVideoSingle />}
        />
        <Route
          path="/topic/video-player/:sectionId/:videoId"
          element={<JupebPages.VideoTutorial.VideoPlayer />}
        />

        {/* Analytics */}
        <Route path="/analytics" element={<JupebPages.Analytics.Analytics />} />
      </Routes>
    </>
  );
};

export default AuthRoutes;
