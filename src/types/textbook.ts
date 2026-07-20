export interface Chapter {
  _id: string;
  chapterTitle: string;
}

/** Line items sent with hard-copy / book-order payments (metadata.subjects). */
export interface BookOrderSubjectItem {
  name: string;
  quantity: number;
  valuePrice: number;
}

export interface GetHardCopyModalProps {
  open: boolean;
  onClose: () => void;
  type: string;
  onPaymentResult: (message: string, status: "success" | "error") => void;
}

export interface PaymentOptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string | null;
  subject: any;
  userId: number | null;
  userName?: string;
  onPaymentResult?: (message: string, status: "success" | "error") => void;
}

export interface BlockData {
  data: {
    bookNumber: number;
    progress: number;
    readTime: string;
    completed: number;
  };
}

export interface Subject {
  id: number;
  img: string;
  type: string;
  title: string;
  isExpired: boolean;
  daysLeft?: number;
  topics?: string;
  rating: number;
  progress: number;
  avatars: string[];
  starRating: number;
  bookId: string;
  status: string;
  subscriptionType: string;
  priceList: { period: string; amount: number; type: string }[];
  benefits: string[];
  learn: string[];
}

export interface Topic {
  id: number;
  img: string;
  title: string;
  pages: string;
  topics: string;
  rating: number;
  avatars: string[];
  viewNumber: number;
}

export interface RecommendationItem {
  text: string;
  action: string;
}

export interface SubjectDetails {
  reading: {
    percentage: number;
    description: string;
  };
  exam: {
    percentage: number;
    score: string;
    description: string;
  };
  recommendations: RecommendationItem[];
}

export interface SubjectData {
  _id: number;
  chapterTitle: string;
  subjectId: string;
  chapter: string;
  percentage: number;
  chapterProgress: number;
  correctAnswers: number;
  totalQuestions: number;
  totalScore: number;
  status: "weak" | "strong";
  details: SubjectDetails;
}