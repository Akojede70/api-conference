import { useEffect, useState } from "react";
import Layout from "../../../components/layout/layout";
import {
  DayStreak,
  ExamTaken,
  SmallVideo,
  StudyTime,
} from "../../../assets/icon";
import { MiniCard } from "../../../components/card";
import AnalyticsDashboard from "./analytics-dashboard";
import {GetStudentOverviewByStudentId} from "../../../service/analytics";
import { useSelector } from "react-redux";

const Analytics = () => {
  const studentId = useSelector((state: any) => state.auth.userId);
  const program = useSelector((state: any) => state.auth.program);

  const [overview, setOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const response = await GetStudentOverviewByStudentId(
          studentId,
          program
        );
        setOverview(response.data); 
      } catch (err) {
        void err;
      } finally {
        setLoading(false);
      }
    };

    if (studentId && program) {
      fetchOverview();
    }
  }, [studentId, program]);

  return (
    <Layout>
      <div className="w-full bg-white px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <p className="text-3xl font-bold pt-6">Analytics</p>
          <p className="text-base pt-2 pb-4">
            Track your progress and optimize your learning
          </p>
        </div>
      </div>

      {/* Cards */}
      <div className="pl-[3%] md:ml-0 md:flex flex-wrap gap-5 mt-5">
        <MiniCard
          icon={SmallVideo}
          title="Study Time"
          value={loading ? "..." : overview?.studyTime}
        />
        <MiniCard
          icon={ExamTaken}
          title="Average Score"
          value={loading ? "..." : overview?.averageScore}
        />
        <MiniCard
          icon={StudyTime}
          title="Quizzes Taken"
          value={loading ? "..." : overview?.quizzesTaken}
        />
        <MiniCard
          icon={DayStreak}
          title="Study Streak"
          value={loading ? "..." : overview?.studyStreak}
        />
      </div>

      <div className="w-full">
        <AnalyticsDashboard />
      </div>
    </Layout>
  );
};

export default Analytics;
