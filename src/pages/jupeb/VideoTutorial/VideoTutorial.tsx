import {
  DayStreak,
  ExamTaken,
  SmallVideo,
  StudyTime,
} from "../../../assets/icon";
import { MiniCard } from "../../../components/card";
import Layout from "../../../components/layout/layout";
import { Avatar2, Avatar1, CardImg } from "../../../assets/images";
import VideoCard from "../../../components/card/VideoCard";
import { GetVideosBystudentId } from "../../../service/video";
import { useSelector } from "react-redux";
import type { ReduxStore } from "../../../redux/store";
import Spinner from "../../../components/helpers/spinner";
import { useEffect, useState } from "react";
import type { AllVideos } from "../../../types/video";
import Pagination from "../../../components/Pagination";

const VideoTutorial = () => {
  const studentId = useSelector((state: ReduxStore) => state.auth.userId);
  const program = useSelector((state: ReduxStore) => state.auth.program);
  const [reload, setReload] = useState(false);
  const [videos, setVideos] = useState<AllVideos[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [_Bloading, _setBLoading] = useState(true);
  const [searchTerm, _setSearchTerm] = useState("");
  const [selectedSubject, _setSelectedSubject] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [_alert, setAlert] = useState<{
    message: string;
    status: "success" | "error";
  } | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handlePaymentResult = (
    message: string,
    status: "success" | "error",
  ) => {
    setAlert({ message, status });
  };

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await GetVideosBystudentId(studentId, program);
        const mappedSubjects = data.videos.map((video: any): AllVideos => {
          const endDate = new Date(video.expiredDate);
          const today = new Date();
          const timeDiff = endDate.getTime() - today.getTime();
          const daysLeft = Math.max(
            0,
            Math.ceil(timeDiff / (1000 * 60 * 60 * 24)),
          );

          return {
            id: video._id,
            previewLink: video.previewLink || CardImg,
            title: video.title,
            isExpired: video.subscriptionValid !== true,
            daysLeft: video.subscriptionValid === true ? daysLeft : undefined,
            description: video.firstDescription,
            subscriber: video.subscriber,
            progress: video.percentage || 0,
            avatars: [Avatar1, Avatar2],
            starRating: video.enrolled ? 4.0 : 0.0,
            price: video.price,
          };
        });

        setVideos(mappedSubjects);
      } catch (_err) {
        setError("Failed to load videos. Please try again later.");
        setVideos([]);
      } finally {
        setLoading(false);
      }
    };

    if (studentId && program) {
      fetchVideos();
    } else {
      setError("User ID or program is missing.");
      setVideos([]);
      setLoading(false);
    }
  }, [studentId, program, reload]);

  const filteredSubjects = videos.filter((video) => {
    const matchesSearch = video?.title
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesFilter = !selectedSubject || video.title === selectedSubject;
    return matchesSearch && matchesFilter;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredSubjects.length / itemsPerPage);
  const paginatedSubjects = filteredSubjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <Layout>
      <div className="w-full bg-white px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <p className="text-3xl font-bold pt-6">Video Tutorials</p>
          <p className="text-base pt-2 pb-4">
            Complete your Video Tutorial and upgrade your expired Videos
          </p>
        </div>
        <div className="pb-4 sm:pb-0">
          <a
            href="https://chat.whatsapp.com/H0FZiBTxTkb51LWxJ0OjDv"
            target="_blank"
            rel="noopener noreferrer"
          >
            <button className="cursor-pointer text-[#fff] px-[10px] md:px-5 text-[13px] md:text-[15px] lg:text-[18px] rounded-[15px] p-[8px] md:p-auto md:h-auto  bg-green-500 sm:w-[227px] h-12">
              WhatsApp Community
            </button>
          </a>
        </div>
      </div>
      {/* <div className="mb-6">
          <SearchFilter
            placeholder="Search Textbook"
            onSearchChange={setSearchTerm}
            onFilterChange={setSelectedChapter}
            filterOptions={chapters}
            filterLabel="Chapters"
          />
        </div> */}
      <div className="pl-[3%] md:ml-0 md:flex flex-wrap gap-[20px] mt-[20px]">
        <MiniCard icon={SmallVideo} title="Total Video" value={0} />
        <MiniCard icon={ExamTaken} title="Completed" value={0} />
        <MiniCard icon={StudyTime} title="Watch Time" value="0m" />
        <MiniCard icon={DayStreak} title="Progress" value="0%" />
      </div>
      <div className="px-4 sm:px-6 lg:px-10 py-6">
        {/* video */}
        {loading && (
          <div className="flex justify-center items-center h-64">
            <Spinner paddingTop={-20} />
          </div>
        )}
        {error && <p className="text-red-500 text-center">{error}</p>}
        {!loading && !error && filteredSubjects.length === 0 && (
          <p className="text-center text-gray-500">
            No video found for your search.
          </p>
        )}
        {!loading && filteredSubjects.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6 mb-20">
            {paginatedSubjects.map((video) => (
              <VideoCard key={video.id} video={video} setReload={setReload} />
            ))}
            {filteredSubjects.length > itemsPerPage && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default VideoTutorial;
