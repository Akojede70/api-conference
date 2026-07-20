import type { ReactNode } from "react";
import {
  Overview,
  Program as ProgramIcon,
  Analytics,
  Exam,
  Logout,
  Others,
  Past,
  // Live,
  Textbook,
  Video,
  Subscription,
  IconForReferral,
} from "../../assets/icon";
// import { clearCredentials } from "../../redux/auth-slice";
// import { store } from "../../redux/store";
interface Path {
  id: number;
  icon: React.ReactNode;
  name: ReactNode;
  path?: string;
  hasSubmenu?: boolean;
  // onClick?: () => void;
  submenu?: {
    id: number;
    name: string;
    path: string;
  }[];
}
//  const handleLogOut = () => {
//     store.dispatch(clearCredentials());
//     localStorage.clear()
//     console.log("clear")
//     window.location.href = '/'
//  }

const paths: Path[] = [
  {
    id: 1,
    icon: <Overview />,
    name: "Overview",
    path: "/overview",
  },
  {
    id: 13,
    icon: <ProgramIcon />,
    name: "Program",
    path: "/programs",
  },
  {
    id: 2,
    icon: <Textbook />,
    name: "Textbook",
    path: "/textbook",
  },
  {
    id: 3,
    icon: <Past />,
    name: "Past Questions",
    path: "/past-Question",
  },
  {
    id: 4,
    icon: <Video />,
    name: "Video Tutorials",
    path: "/video-tutorial",
  },
  // {
  //   id: 5,
  //   icon: <Live />,
  //   name: "Live Class",
  //   path: "/live-class",
  // },
  {
    id: 6,
    icon: <Exam />,
    name: "Exam Practice",
    path: "/exam-history",
  },
  {
    id: 7,
    icon: <Exam />,
    name: "Quiz",
    path: "/quiz",
  },

  {
    id: 8,
    icon: <Subscription />,
    name: "Subscriptions",
    path: "/subscriptions",
  },
  {
    id: 9,
    icon: <Analytics />,
    name: "Analytic",
    path: "/analytics",
  },
  {
    id: 10,
    icon: <IconForReferral />,
    name: "Refer & Earn",
    path: "/referral-points",
  },
  {
    id: 11,
    icon: <Others />,
    name: "Help Center",
    path: "/help-center",
  },

  {
    id: 12,
    icon: <Logout />,
    name: "logout",
    // path: '/',
    // onClick: handleLogOut
  },
];

export default paths;
