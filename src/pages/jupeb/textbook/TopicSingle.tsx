import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { ArrowLeft, TextbookIcon } from "../../../assets/icon";
import { Avatar2, Avatar1, CardImg } from "../../../assets/images";
import { Button } from "../../../components/shared";
import { TopicCard } from "../../../components/card";
import { useSelector } from "react-redux";
import type { ReduxStore } from "../../../redux/store";
import Pagination from "../../../components/Pagination";
import { GetTextBookSectionByTextBookId } from "../../../service/textbook";
import Spinner from "../../../components/helpers/spinner";
import type { Topic } from "../../../types/textbook";

const TopicSingle: React.FC = () => {
  const studentId = useSelector((state: ReduxStore) => state.auth.userId);
  const { bookId } = useParams<{ bookId: string }>();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Fetch book sections on component mount
  useEffect(() => {
    const fetchBookSections = async () => {
      try {
        setLoading(true);
        setError("");
        if (!studentId || !bookId) {
          throw new Error("Student ID or Book ID is missing.");
        }
        const data = await GetTextBookSectionByTextBookId(studentId, bookId);
        const mappedTopics: Topic[] = data.sections.map(
          (section: any, index: number) => ({
            id: index + 1,
            img: CardImg, // API doesn't provide image, use dummy
            title: section.sectionTitle,
            section: section.section,
            pages: `${section.page} Pages`,
            topics: section.description,
            rating: 10, // API doesn't provide rating, use dummy
            avatars: [Avatar1, Avatar2, Avatar1], // Use dummy avatars
            viewNumber: section.view,
            bookId: section.bookId,
            sectionId: section._id,
          }),
        );
        setTopics(mappedTopics);
      } catch (err) {
        void err;
        setError("Failed to load book sections. Please try again later.");
        setTopics([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBookSections();
  }, [studentId, bookId]);

  // Pagination logic
  const totalPages = Math.ceil(topics.length / itemsPerPage);
  const paginatedTopics = topics.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* 1. Header: Back Button (Responsive) */}
      <header className="w-full bg-white px-4 sm:px-6 lg:px-10 py-3 sm:py-4">
        <Button
          color="bg-white"
          textColor="text-gray-800"
          rounded="full"
          className="cursor-pointer w-auto sm:w-[108px] font-semibold flex items-center justify-center gap-1 border border-gray-800"
          onClick={() => window.history.back()}
        >
          <ArrowLeft />
          Back
        </Button>
      </header>

      {/* 2. Page Title + Textbook Badge (Stack on Mobile) */}
      <div className="px-4 sm:px-6 lg:px-10 pt-4 sm:pt-6 flex flex-col sm:flex-row sm:items-center gap-3">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800">
          {/* {textBookName || "unknown" } */}
        </h1>
        <div className="bg-[#25AF7C1A] rounded-full py-1 sm:py-2 px-3 sm:px-6 flex items-center gap-2 self-start sm:self-auto">
          <TextbookIcon />
          <h3 className="text-xs sm:text-sm font-semibold text-gray-700">
            Textbook
          </h3>
        </div>
      </div>

      {/* 3. Subheading (Scale Text) */}
      <div className="px-4 sm:px-6 lg:px-10 mt-2 sm:mt-3">
        <p className="text-xs sm:text-sm text-gray-600">
          Read Jupeb Textbooks covering all topics in sections 001/002/003 & 004
        </p>
      </div>

      {/* 4. Topics Grid (Responsive Columns) */}
      <main className="flex-grow px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
        {loading && (
          <div className="flex justify-center items-center h-64">
            <Spinner />
          </div>
        )}
        {error && <p className="text-red-500 text-center">{error}</p>}
        {!loading && !error && topics.length === 0 && (
          <p className="text-center text-gray-500">
            No sections found for this textbook.
          </p>
        )}
        {!loading && topics.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {paginatedTopics.map((topic) => (
              <TopicCard key={topic.id} topic={topic as any} />
            ))}
          </div>
        )}
        {topics.length > itemsPerPage && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </main>
    </div>
  );
};

export default TopicSingle;
