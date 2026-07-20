import React from "react";
import { useNavigate } from "react-router-dom";
import type { Section } from "../../types/video";

const TopicVideoCard: React.FC<{ topic: Section }> = ({ topic }) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/topic/video-player/${topic.sectionId}/${topic.videoId}`);
  };

  return (
    <div
      className="w-full h-auto min-h-[200px] sm:min-h-[200px] bg-white shadow-lg rounded-xl flex flex-col justify-between transition-all duration-300 hover:shadow-xl cursor-pointer"
      onClick={handleCardClick}
    >
      <div>
        <div className="px-4 sm:px-6 lg:px-7">
          {/* Title + Page Count or Question Count */}
          <div className="flex justify-between items-center mt-3 sm:mt-4">
            <div className="flex-1 min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold truncate">
                {topic.section}: {topic.title}
              </h2>
            </div>
          </div>

          {/* Topics Description */}
          <p className="text-sm sm:text-base text-gray-600 mt-2 line-clamp-2">
            {topic.description}
          </p>

          {/* Avatars + View Count or Practice Count */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mt-3 sm:mt-4 gap-2 sm:gap-0">
            <div className="flex items-center">
              <div className="flex -space-x-2">
                {topic.avatars.slice(0, 3).map((avatar, index) => (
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
                  {topic.rating}
                </span>
              </div>
            </div>

            <div className="flex items-center">
              <h2 className="text-xs sm:text-sm text-gray-800 font-semibold font-sans">
                {topic.viewNumber !== undefined
                  ? `Viewed by ${topic.viewNumber.toLocaleString()} people`
                  : `Practiced by 0 people`}
              </h2>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopicVideoCard;
