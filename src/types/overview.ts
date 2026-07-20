  export interface Overviews {
  textBooksRead: number;
  examsTaken: number;
  studyTime: number;
  dayStreak: number;
}

interface progressType {
  title: string;
  progress: number;
}

export type  ProgressData = {
   textbooks: progressType[]
   videos: progressType[]
   exams: progressType[]
}

 export interface LeaderboardUser {
            name: string;
            points: string;
            level: number;
            _id: number;
            period: string;
            title: string;
            participants: number;
            questions: number;
            timePeriod: number;
            date: string;
            totalQuestion: number | string;
            createdAt: string;
            updatedAt: string;
            answers: string [];
            attemptId: string;
            program: string;
            quizType: string;
            quizDate: string;
            percentage: string;
            student: {
            firstName: string;
            lastName: string;
            imageUrl: string | null;
          };
 }

 interface TextbookProgress {
  bookName: string;
  progressPercentage: number;
}

export interface PerformanceOverview {
  totalQuestions: number;
  totalCorrect: number;
  averageScore: number;
  textbooks: TextbookProgress[];
  period: "all-time" | "weekly" | "monthly" | "yearly";
}

