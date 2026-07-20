 interface Pattern {
  labels: string[];
  values: number[];
}

interface Summary {
  averageSession: string;
  peakTime: string;
  mostActive: string;
  preferredSubject: string;
  quizSuccessRate: string;
}

export interface StudyPatternData {
  weekly: Pattern;
  timePattern: Pattern;
  summary: Summary;
}

  export interface Insight {
  color?: string;
  title?: string;
  message?: string;
}

export interface InsightCard {
  type: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}