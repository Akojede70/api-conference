import { useState, useEffect } from "react";
import Layout from "../../../components/layout/layout";
import { Avatar2, Avatar1, CardImg } from "../../../assets/images";
import { SubjectCard } from "../../../components/card";
import SearchFilter from "../../../components/SearchFilter";
import Pagination from "../../../components/Pagination";
import { GetPastQuestionBystudentId } from "../../../service/textbook";
import { useSelector } from "react-redux";
import type { ReduxStore } from "../../../redux/store";
import Alert from "../../../components/helpers/alert";
import Spinner from "../../../components/helpers/spinner";
import { GetHardCopyModal } from "../textbook/GetHardCopyModal";

const PastQuestion = () => {
  const studentId = useSelector((state: ReduxStore) => state.auth.userId);
  const program = useSelector((state: ReduxStore) => state.auth.program);
  const [pastQuestions, setPastQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [openHardCopyModal, setOpenHardCopyModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [reload, setReload] = useState(false);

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

  // Fetch past questions and derive filter options
  useEffect(() => {
    const fetchPastQuestions = async () => {
      try {
        setLoading(true);
        setError("");
        if (!studentId || !program) {
          throw new Error("Student ID or program is missing.");
        }
        const data = await GetPastQuestionBystudentId(studentId, program);
        const mappedPastQuestions = data.textbooks.map(
          (textbook: any, _index: number) => ({
            id: textbook.book._id,
            img: textbook.book.coverImage || CardImg,
            title: textbook.book.title,
            type: textbook.book.type,
            topics: textbook.book.firstDescription,
            rating: 10, // API doesn't provide, use dummy
            progress: textbook.streak?.progress || 20, // Use streak if available, else dummy
            avatars: [Avatar1, Avatar2, Avatar1], // Use dummy
            starRating: 4.5, // API doesn't provide, use dummy
            hasTaken: false, // API doesn't provide, use dummy
            isExpired: textbook.subscription.status === "expired",
            priceList: textbook.book.price,
            benefits: textbook.book.benefits,
            daysLeft:
              textbook.subscription.status !== "expired"
                ? Math.max(
                    0,
                    Math.ceil(
                      (new Date(textbook.subscription.endDate).getTime() -
                        new Date().getTime()) /
                        (1000 * 60 * 60 * 24),
                    ),
                  )
                : undefined,
            category: textbook.book.subcategory, // For filtering
            bookId: textbook.book._id,
          }),
        );
        setPastQuestions(mappedPastQuestions);
      } catch (err) {
        void err;
        setPastQuestions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPastQuestions();
  }, [studentId, program, reload]);

  // Derive filter options from unique subcategories
  const filterOptions = [
    ...Array.from(new Set(pastQuestions.map((q: any) => q.category))).map(
      (category: string) => ({
        value: category,
        label: category,
      }),
    ),
  ];

  // Filter logic
  const filteredPastQuestions = pastQuestions.filter((question: any) => {
    const matchesSearch = question.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory
      ? question.category === selectedCategory
      : true;
    return matchesSearch && matchesCategory;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredPastQuestions.length / itemsPerPage);
  const paginatedPastQuestions = filteredPastQuestions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <Layout>
      {alert && <Alert message={alert.message} status={alert.status} />}

      <div className="w-full bg-white px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <p className="text-3xl font-bold pt-6">Past Question</p>
          <p className="text-base pt-2 pb-4">
            Practice exam questions and track your performance.
          </p>
        </div>
        <div className="pb-4 sm:pb-0">
          {/* <Button
            color="bg-green-500"
            textColor="text-white"
            rounded="full"
            className="sm:w-[227px] h-12"
          >
            Whatsapp Community
          </Button> */}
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

      <div className="mt-6 lg:mx-10 space-y-2 lg:space-y-0 flex flex-col lg:flex-row items-center justify-between">
        <div>
          <SearchFilter
            placeholder="Search Past Questions"
            onSearchChange={setSearchTerm}
            onFilterChange={setSelectedCategory}
            filterOptions={filterOptions}
            filterLabel="Categories"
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
            <Spinner paddingTop={2} marginLeft={7} />
          </div>
        )}
        {error && <p className="text-red-500 text-center">{error}</p>}
        {!loading && !error && filteredPastQuestions.length === 0 && (
          <p className="text-center text-gray-500">
            No past questions found for your search.
          </p>
        )}
        {!loading && filteredPastQuestions.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6 mb-20">
            {paginatedPastQuestions.map((subject: any) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                variant="past-question"
                setReload={setReload}
                type="pastquestion"
              />
            ))}
          </div>
        )}
        {filteredPastQuestions.length > itemsPerPage && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}

        <GetHardCopyModal
          open={openHardCopyModal}
          onClose={() => setOpenHardCopyModal(false)}
          onPaymentResult={handlePaymentResult}
          type="pastquestion"
        />
      </div>
    </Layout>
  );
};

export default PastQuestion;
