export interface QuizData {
  _id: number;
  id: number;
  title: string;
  weekNumber: number;
  participants: number;
  quizType: string;
  program: string;
  period: string;
  attemptId: string;
  percentage: string;
  topics: string[];
  questions: number | number;
  assignedTo: string[];
  answers: string[];
  timePeriod: number;
  totalQuestion: number | string;
  status: boolean;
  createdAt: string;
  updatedAt: string;
  quizDate: string;
}

export interface QuizHistoryItem {
  _id: number;
  id: number;
  userId: number;
  quizId: string;
  program: string;
  quizType: string;
  title: string;
  attemptId: string;
  score: number;
  percentage: string;
  questions: number | number;
  totalQuestion: number | string;
  createdAt: string;
  updatedAt: string;
  period: string;
  timePeriod: string | number;
  participants: number;
  answers: string[];
  quizDate: string;
}

export type submitQuizInterface = {
  userId: number | null | undefined;
  quizId: number | null | undefined;
  program: string | null | undefined;
  totalTime: number | null | undefined;
  questionDetails: {
    questionContent: string;
    userAnswer: string;
  }[];
};

export type quizType = {
  questionContent: string;
  userAnswer: string[];
  content: string;
  answers_suggestion: string[];
  question_type: string;
};

export type quizDataType = {
  timePeriod: number;
  title: string;
};

export type quizAnswer = {
  question: string;
  topic: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
};

export type quizResult = {
  totalQuestion: number;
  correctAnswers: number;
  wrongAnswers: number;
  quizQuestions: {
    _id: string;
    userId: string;
    quizId: string;
    program: string;
    answers: {
      question: string;
      topic: string;
      selectedAnswer: string;
      correctAnswer: string;
      isCorrect: boolean;
    }[];
    score: number;
    percentage: number;
    timePeriod: number;
    quizDate: string;
    __v: number;
  };
};

export type modalQuizType = {
  correctAnswers: number;
  score: number;
  percentage: number;
};

export interface PerformanceData {
  totalCorrect: number;
  totalQuestions: number;
  averagePercentage: number;
  attempts: number;
}

export type joinClass = {
  userId: number;
  classId: string;
};
