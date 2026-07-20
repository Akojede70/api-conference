export interface Section {
  id: number;
  title: string;
  videoId: string;
  description: string;
  section: string;
  rating: number;
  avatars: string[];
  viewNumber: number;
  sectionId: string;
}

export interface Video {
  id: number;
  url: string;
  title: string;
  description: string;
  views: number;
  uploadDate: string;
  likes: number;
  dislikes: number;
  commentsCount: number;
  channel: string;
  channelAvatar: string;
  duration: string;
  thumbnail: string;
  liked?: boolean;
  disliked?: boolean;
}

export interface ActiveVideo {
  _id: string;
  videoId: string;
  videoSection: string;
  videoTitle: string;
  view: number;
  likes: number;
  disLikes: number;
  link: string;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: number;
  userName: string;
  userImage: string;
  userId: string;
  avatar: string;
  message: string;
  updatedAt: string;
}

export interface CreateComment {
  userId: string;
  videoId: string;
  program: string;
  chapterId: string;
  message: string;
}

export interface AllVideos {
  id: number;
  title: string;
  previewLink: string;
  description: string;
  price: { period: string; amount: number; type: string }[];
  subscriber: number;
  isExpired: boolean;
  progress: number;
  avatars: string[];
  daysLeft?: number;
  starRating: number;
}
