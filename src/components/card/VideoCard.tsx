import React from "react";
import { ProgressBar } from "../progressbar/progressbar";
import { Stars } from "../../assets/icon/star";
import { useNavigate } from "react-router-dom";
import { Button } from "../shared";
import type { AllVideos } from "../../types/video";
import PaymentOptionModal from "../../pages/jupeb/textbook/PaymentOptionModal";
import { useSelector } from "react-redux";
import type { ReduxStore } from "../../redux/store";
import { useState } from "react";

interface Props {
  video: AllVideos;
  setReload: (value: boolean) => void;
}

const VideoCard: React.FC<Props> = ({ video, setReload }) => {
  const navigate = useNavigate();
  const [showPayment, setShowPayment] = useState(false);
  const { email, userId, firstName, lastName } = useSelector(
    (state: ReduxStore) => state.auth,
  );

  const renderStars = () => {
    const totalStars = 5;
    const fullStars = Math.floor(video.starRating || 0);
    const hasHalfStar = (video.starRating || 0) % 1 !== 0;
    const emptyStars = totalStars - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <>
        {[...Array(fullStars)].map((_, index) => (
          <Stars key={`full-${index}`} fill="full" />
        ))}
        {hasHalfStar && <Stars key="half" fill="half" />}
        {[...Array(emptyStars)].map((_, index) => (
          <Stars key={`empty-${index}`} fill="none" />
        ))}
      </>
    );
  };

  const handleCardClick = () => {
    navigate(`/video-topics/${video.id}/${video.title}`);
  };

  return (
    <div className="w-full h-auto min-h-[450px] sm:min-h-[450px] bg-white shadow-lg rounded-xl flex flex-col justify-between transition-all duration-300 hover:shadow-xl cursor-pointer">
      <div>
        <div className="relative w-full h-40 sm:h-48">
          <div className="absolute bg-gray-100 rounded-3xl top-3 sm:top-4 left-3 sm:left-4 py-1 sm:py-2 px-4 sm:px-6 z-10">
            <h3 className="text-sm sm:text-base font-semibold text-gray-700">
              Subject
            </h3>
          </div>
          <div className="relative w-full h-full">
            <img
              src={video.previewLink}
              alt={`${video.title}`}
              className="w-full h-full object-cover rounded-tl-xl rounded-tr-xl"
            />
            <div className="absolute inset-0 bg-black opacity-50 rounded-tl-xl rounded-tr-xl"></div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-white"
            >
              <circle cx="12" cy="12" r="10" fill="white" opacity="0.75" />
              <path d="M9 8L15 12L9 16V8Z" fill="currentColor" />
            </svg>
          </div>
        </div>

        <div className="px-4 sm:px-7">
          <div className="flex justify-between items-start sm:items-center mt-3">
            <h2 className="text-xl sm:text-2xl font-bold truncate">
              {video.title}
            </h2>

            <div className="flex flex-col items-end space-y-1">
              {video.isExpired ? (
                <p className="text-xs font-bold bg-[#4CB8514D] py-1 px-3 rounded-full">
                  Expired
                </p>
              ) : (
                <p className="text-xs font-bold bg-[#4CB8514D] py-1 px-3 rounded-full">
                  {video.daysLeft} days left
                </p>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-gray-600 mt-2 line-clamp-2">
            {video.description}
          </p>

          <div className="flex justify-between items-center mt-4">
            <div className="flex items-center">
              <div className="flex -space-x-2">
                {video.avatars.slice(0, 3).map((avatar, index) => (
                  <img
                    key={index}
                    src={avatar}
                    alt="Avatar"
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-white"
                  />
                ))}
              </div>
              <div className="flex items-center bg-gray-200 rounded-lg py-1 px-2 ml-2">
                <span className="text-xs sm:text-sm text-gray-600">
                  {video.subscriber}
                </span>
              </div>
            </div>
            <div className="flex items-center">{renderStars()}</div>
          </div>

          <div className="w-full my-3 sm:my-4">
            <ProgressBar
              label=""
              progress={video.progress}
              currentLevel={video.progress}
            />
          </div>

          {/* Buttons Section */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mt-4 mb-6">
            <>
              {/* <Button
                color="bg-white"
                textColor="text-gray-800"
                className="w-full sm:flex-1 border border-blue-600"
                rounded="full"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/analytics/${video.id}`);
                }}
              >
                View Analytics
              </Button> */}
              {video.isExpired ? (
                <Button
                  color="bg-gray-400"
                  textColor="text-white"
                  className="w-full sm:flex-1"
                  rounded="full"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPayment(true);
                  }}
                >
                  Upgrade
                </Button>
              ) : video.progress === 0 ? (
                <Button
                  color="bg-blue-600"
                  textColor="text-white"
                  className="w-full sm:flex-1"
                  rounded="full"
                  onClick={handleCardClick}
                >
                  Watch Tutorial
                </Button>
              ) : (
                <Button
                  color="bg-blue-600"
                  textColor="text-white"
                  className="w-full sm:flex-1"
                  rounded="full"
                  onClick={handleCardClick}
                >
                  Continue Watching
                </Button>
              )}
            </>
          </div>
        </div>
      </div>
      <PaymentOptionModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        subject={video}
        userEmail={email}
        userId={userId}
        userName={`${firstName} ${lastName}`}
        setReload={setReload}
        type="video"
      />
    </div>
  );
};

export default VideoCard;
