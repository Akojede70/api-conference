import { useState, useEffect } from "react";
import Layout from "../../../components/layout/layout";
import { MiniCard } from "../../../components/card";
import { SubjectCard } from "../../../components/card";
import {
  DayStreak,
  ExamTaken,
  SmallVideo,
  StudyTime,
} from "../../../assets/icon";
import { Avatar2, Avatar1, CardImg } from "../../../assets/images";
import SearchFilter from "../../../components/SearchFilter";
import {
  GetTextBookBystudentId,
  GetTextBookBlockBystudentId,
} from "../../../service/textbook";
import { useSelector } from "react-redux";
import type { ReduxStore } from "../../../redux/store";
import Pagination from "../../../components/Pagination";
import Alert from "../../../components/helpers/alert";
import { GetHardCopyModal } from "./GetHardCopyModal";
import Spinner from "../../../components/helpers/spinner";
// import type { BlockData, Subject } from "../../../types/textbook";

interface BlockData {
  data: {
    bookNumber: number;
    progress: number;
    readTime: string;
    completed: number;
  };
}

interface Subject {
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

const Textbook = () => {
  const studentId = useSelector((state: ReduxStore) => state.auth.userId);
  const program = useSelector((state: ReduxStore) => state.auth.program);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [openHardCopyModal, setOpenHardCopyModal] = useState(false);
  const [reload, setReload] = useState(false);

  const [block, setBlock] = useState<BlockData | null>(null);
  const [loading, setLoading] = useState(true);
  const [Bloading, setBLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6; // Adjust as needed

  const [alert, setAlert] = useState<{
    message: string;
    status: "success" | "error";
  } | null>(null);

  const handlePaymentResult = (
    message: string,
    status: "success" | "error",
  ) => {
    setAlert({ message, status });
  };

  // Generate subjects list dynamically for filter dropdown
  const subjectOptions =
    subjects.length > 0
      ? Array.from(
          new Map(
            subjects.map((subject) => [
              subject.title,
              { value: subject.title, label: subject.title },
            ]),
          ).values(),
        )
      : [];

  // Fetch textbooks on component mount

  useEffect(() => {
    const fetchTextbooks = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await GetTextBookBystudentId(studentId, program);
        const mappedSubjects = data.textbooks
          .filter(
            (textbook: any) =>
              textbook.book !== null && textbook.book !== undefined,
          )
          .map((textbook: any): Subject => {
            const sub = textbook.subscription;
            const book = textbook.book;

            const endDate = new Date(sub.endDate);
            const today = new Date();
            const timeDiff = endDate.getTime() - today.getTime();
            const daysLeft = Math.max(
              0,
              Math.ceil(timeDiff / (1000 * 60 * 60 * 24)),
            );
            return {
              id: book._id,
              type: book.type,
              img: book.coverImage || CardImg,
              title: book.title,
              isExpired: sub.status === "expired",
              daysLeft: sub.status !== "expired" ? daysLeft : undefined,
              topics: book.firstDescription,
              rating: book.enrolled,
              progress: textbook.percentage || 0,
              avatars: [Avatar1, Avatar2],
              starRating: book.enrolled ? 4.0 : 0.0,
              bookId: book._id,
              status: sub.status,
              subscriptionType: sub.period,
              priceList: book.price,
              benefits: book.benefits,
              learn: book.learn,
            };
          });

        setSubjects(mappedSubjects);
      } catch (_err) {
        setError("Failed to load textbooks. Please try again later.");
        setSubjects([]);
      } finally {
        setLoading(false);
      }
    };

    if (studentId && program) {
      fetchTextbooks();
    } else {
      setError("User ID or program is missing.");
      setSubjects([]);
      setLoading(false);
    }
  }, [studentId, program, reload]);

  // fetch students blocks
  useEffect(() => {
    const fetchTextbooksBlocks = async () => {
      try {
        setBLoading(true);
        setError("");
        const data = await GetTextBookBlockBystudentId(
          String(studentId),
          String(program),
        );
        setBlock(data);
      } catch (err) {
        void err;
        setError("Failed to load textbooks block. Please try again later.");
      } finally {
        setBLoading(false);
      }
    };

    if (studentId && program) {
      fetchTextbooksBlocks();
    } else {
      setError("User ID or program is missing.");
      setSubjects([]);
      setLoading(false);
    }
  }, [studentId, program, reload]);

  // Filter logic
  const filteredSubjects = subjects.filter((subject) => {
    const matchesSearch = subject?.title
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesFilter = !selectedSubject || subject.title === selectedSubject;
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
      {alert && <Alert message={alert.message} status={alert.status} />}

      <div className="w-full bg-white px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <p className="text-3xl font-bold pt-6">Textbook</p>
          <p className="text-base pt-2 pb-4">
            Complete your textbook reading and upgrade your expired textbooks!
          </p>
        </div>
        <div className="pb-4 sm:pb-0">
          <a
            href="https://chat.whatsapp.com/H0FZiBTxTkb51LWxJ0OjDv"
            target="_blank"
            rel="noopener noreferrer"
          >
            <button className="cursor-pointer text-[#fff] px-[10px] md:px-5 text-[20px] md:text-[15px] lg:text-[18px] rounded-[15px] p-[8px] md:p-auto md:h-auto  bg-green-500 sm:w-[227px] h-12">
              WhatsApp Community
            </button>
          </a>
        </div>
      </div>

      <div className="pl-[3%] md:ml-0 md:flex flex-wrap gap-[20px] mt-[20px]">
        <MiniCard
          icon={SmallVideo}
          title="Total Textbooks"
          value={Bloading ? 0 : block?.data.bookNumber}
        />
        <MiniCard
          icon={ExamTaken}
          title="Completed"
          value={Bloading ? 0 : block?.data.completed}
        />
        <MiniCard
          icon={StudyTime}
          title="Read Time"
          value={Bloading ? 0 : block?.data.readTime}
        />
        <MiniCard
          icon={DayStreak}
          title="Progress"
          value={`${Bloading ? 0 : (block?.data?.progress ?? 0).toFixed(2)}%`}
        />
      </div>

      <div className="mt-6 lg:mx-10 space-y-2 lg:space-y-0 flex flex-col lg:flex-row items-center justify-between">
        <div>
          <SearchFilter
            placeholder="Search Textbook"
            onSearchChange={setSearchTerm}
            onFilterChange={setSelectedSubject}
            filterOptions={subjectOptions}
            filterLabel="Subjects"
          />
        </div>
        <div>
          <button
            onClick={() => setOpenHardCopyModal(true)}
            className="whitespace-nowrap p-3 px-10 lg:px-0 mt-5 lg:mt-0 rounded-lg lg:ml-2 bg-primaryYellow text-primaryBlack text-lg lg:text-sm hover:bg-primaryYellow/95 hover:cursor-pointer w-full"
          >
            Get Hard Copy
          </button>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-10 py-6">
        {loading && (
          <div className="flex justify-center items-center h-64">
            <Spinner paddingTop={-20} />
          </div>
        )}
        {error && <p className="text-red-500 text-center">{error}</p>}
        {!loading && !error && filteredSubjects.length === 0 && (
          <p className="text-center text-gray-500">
            No textbooks found for your search.
          </p>
        )}
        {!loading && filteredSubjects.length > 0 && (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6 mb-20"
            onClick={(e) => e.stopPropagation()}
          >
            {paginatedSubjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                variant="textbook"
                setReload={setReload}
                type="textbook"
              />
            ))}
          </div>
        )}
        {filteredSubjects.length > itemsPerPage && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      <GetHardCopyModal
        open={openHardCopyModal}
        onClose={() => setOpenHardCopyModal(false)}
        onPaymentResult={handlePaymentResult}
        type="book"
      />
    </Layout>
  );
};

export default Textbook;
