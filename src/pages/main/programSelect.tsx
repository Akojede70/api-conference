import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { ReduxStore } from "../../redux/store";
import { setProgram } from "../../redux/auth-slice";
import DecorBookLeft from "../../assets/icon/decorBookLeft";
import DecorStudyRight from "../../assets/icon/decorStudyRight";
import DecorGlobeTop from "../../assets/icon/decorGlobeTop";
import { getMyDiscounts } from "../../service/discount";
import { setDiscounts } from "../../redux/discount.slice";
import { useState } from "react";

interface UserProfile {
  program: string;
  level: number;
  subjectsEnrolled: number;
}

interface AvailableProgram {
  id: number;
  name: string;
  initial: string;
}

const programConfig: Record<
  string,
  {
    color: string;
    dotColor: string;
    barColor: string;
    description: string;
    scoreLabel: string;
  }
> = {
  JUPEB: {
    color: "#F5A623",
    dotColor: "#F5A623",
    barColor: "#F5A623",
    description:
      "Access lecture notes, textbooks and practice tests for your JUPEB subjects.",
    scoreLabel: "Tests Score",
  },
};

function getConfig(program: string) {
  const key = Object.keys(programConfig).find((k) =>
    program.toUpperCase().includes(k),
  );
  if (key) return programConfig[key];
  return {
    color: "#106EBE",
    dotColor: "#106EBE",
    barColor: "#106EBE",
    description:
      "Practice past questions, CBT mocks exams and track your performance.",
    scoreLabel: "Mock Score",
  };
}

const ProgramSelect = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const firstName = useSelector((state: ReduxStore) => state.auth.firstName);
  const allProfiles = useSelector(
    (state: ReduxStore) => state.auth.allProfiles,
  ) as UserProfile[] | null;
  const userId = useSelector((state: ReduxStore) => state.auth.userId);
  const [loading, setLoading] = useState(false);
  const availablePrograms = useSelector(
    (state: ReduxStore) => state.auth.availablePrograms,
  ) as AvailableProgram[] | null;

  const handleContinue = (profile: UserProfile) => {
    setLoading(true);
    dispatch(setProgram({ program: profile.program }));
    const payload = {
      userId: userId,
      program: profile.program,
    };
    const fetchDiscounts = async () => {
      try {
        const discounts = await getMyDiscounts(payload);
        dispatch(setDiscounts(discounts));
        setLoading(false);
      } catch {
        setLoading(false);
      }
    };
    fetchDiscounts();

    navigate("/overview");
  };

  const handleRegisterNew = () => {
    navigate("/register-program");
  };

  const progress = (level: number) => Math.min(level * 10, 100);

  return (
    <div className="min-h-screen bg-[#f0f4f8] relative overflow-hidden">
      {/* Decorative icons — hidden on mobile */}
      <div className="hidden sm:block absolute top-16 left-0 pointer-events-none opacity-80">
        <DecorGlobeTop />
      </div>
      <div className="hidden sm:block absolute bottom-0 left-0 pointer-events-none opacity-80">
        <DecorBookLeft />
      </div>
      <div className="hidden sm:block absolute bottom-0 right-0 pointer-events-none opacity-80">
        <DecorStudyRight />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center px-4 pt-8 sm:pt-12 pb-20">
        <h2 className="text-xl sm:text-3xl font-bold text-gray-800 mb-2 text-center">
          Welcome back {firstName} 👋
        </h2>
        <p className="text-gray-500 mb-6 sm:mb-10 text-sm sm:text-base text-center">
          Select the program you want to continue
        </p>

        {/* Available Programs Section */}
        {availablePrograms && availablePrograms.length > 0 && (
          <div className="w-full max-w-5xl mb-8 p-5 sm:p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-[15px] border border-blue-200 shadow-sm">
            <h3 className="text-[#106EBE] font-bold text-sm sm:text-base mb-4 flex items-center gap-2">
              <span className="text-xl">✨</span> Programs You Can Create
            </h3>
            <div className="flex flex-wrap gap-3">
              {availablePrograms.map((prog) => (
                <div
                  key={prog.id}
                  className="flex items-center gap-3 px-4 py-3 bg-white rounded-full shadow-sm border border-blue-200 hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                  onClick={handleRegisterNew}
                >
                  <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
                    {prog.initial.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-gray-800 font-semibold text-sm">
                      {prog.name}
                    </p>
                    <p className="text-gray-500 text-xs truncate max-w-[150px]">
                      {prog.initial}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Program Cards */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-4 sm:gap-6 w-full max-w-5xl">
          {allProfiles && allProfiles.length > 0 ? (
            allProfiles.map((profile, index) => {
              const cfg = getConfig(profile.program);
              const pct = progress(profile.level);
              return (
                <div
                  key={index}
                  className="bg-white rounded-2xl shadow-md w-full sm:w-[300px] overflow-hidden flex flex-col"
                >
                  {/* Card header */}
                  <div
                    className="px-5 py-4"
                    style={{ backgroundColor: cfg.color }}
                  >
                    <h3 className="text-white font-bold text-xl">
                      {profile.program}
                    </h3>
                  </div>

                  {/* Card body */}
                  <div className="px-5 py-4 flex flex-col flex-1">
                    <p className="text-gray-500 text-sm mb-4">
                      {cfg.description}
                    </p>

                    <div className="border-t border-gray-100 mb-4" />

                    <ul className="space-y-2 mb-4">
                      <li className="flex items-center gap-2 text-gray-700 text-sm">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: cfg.dotColor }}
                        />
                        Progress - <span className="font-semibold">{pct}%</span>
                      </li>
                      <li className="flex items-center gap-2 text-gray-700 text-sm">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: cfg.dotColor }}
                        />
                        Subjects Enrolled -{" "}
                        <span className="font-semibold">
                          {profile.subjectsEnrolled}
                        </span>
                      </li>
                      <li className="flex items-center gap-2 text-gray-700 text-sm">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: cfg.dotColor }}
                        />
                        {cfg.scoreLabel} -{" "}
                        <span className="font-semibold">
                          Level {profile.level}
                        </span>
                      </li>
                    </ul>

                    {/* Progress bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-5">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: cfg.barColor,
                        }}
                      />
                    </div>

                    <button
                      onClick={() => handleContinue(profile)}
                      className={`w-full py-3 rounded-lg text-white font-semibold text-sm mt-auto transition-opacity hover:opacity-90 cursor-pointer ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                      style={{ backgroundColor: cfg.color }}
                      disabled={loading}
                    >
                      {loading ? "Loading..." : "Continue"}
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-gray-500">
              No programs found. Please register a new program.
            </p>
          )}
        </div>

        {/* Register New Program */}
        <button
          onClick={handleRegisterNew}
          disabled={
            availablePrograms && availablePrograms.length > 0 ? false : true
          }
          className={`mt-8 sm:mt-10 flex items-center justify-center gap-2 border-2 border-dashed border-[#106EBE] text-[#106EBE] font-semibold w-full sm:w-auto px-8 py-4 rounded-xl bg-white hover:bg-blue-50 transition-colors cursor-pointer ${availablePrograms && availablePrograms.length > 0 ? "opacity-100 cursor-pointer" : "opacity-50 cursor-not-allowed"}`}
        >
          <span className="text-2xl leading-none">+</span>
          Register New Program
        </button>
      </div>
    </div>
  );
};

export default ProgramSelect;
