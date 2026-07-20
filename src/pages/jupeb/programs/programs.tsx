import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import Layout from "../../../components/layout/layout";
import type { ReduxStore } from "../../../redux/store";
import { setProgram } from "../../../redux/auth-slice";
import { setDiscounts } from "../../../redux/discount.slice";
import { getMyDiscounts } from "../../../service/discount";
import DecorBookLeft from "../../../assets/icon/decorBookLeft";
import DecorStudyRight from "../../../assets/icon/decorStudyRight";
import DecorGlobeTop from "../../../assets/icon/decorGlobeTop";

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

const accentGradients = [
  "from-[#106EBE] to-[#0a5a9e]",
  "from-[#2563eb] to-[#1d4ed8]",
  "from-[#0891b2] to-[#0e7490]",
  "from-[#7c3aed] to-[#6d28d9]",
  "from-[#059669] to-[#047857]",
];

function accentForIndex(i: number) {
  return accentGradients[i % accentGradients.length];
}

function ProgramsPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const firstName = useSelector((state: ReduxStore) => state.auth.firstName);
  const allProfiles = useSelector(
    (state: ReduxStore) => state.auth.allProfiles,
  ) as UserProfile[] | null;
  const userId = useSelector((state: ReduxStore) => state.auth.userId);
  const availablePrograms = useSelector(
    (state: ReduxStore) => state.auth.availablePrograms,
  ) as AvailableProgram[] | null;
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  const progress = (level: number) => Math.min(level * 10, 100);

  const handleContinue = (profile: UserProfile) => {
    setLoadingKey(profile.program);
    dispatch(setProgram({ program: profile.program }));
    const payload = { userId, program: profile.program };
    const fetchDiscounts = async () => {
      try {
        const discounts = await getMyDiscounts(payload);
        dispatch(setDiscounts(discounts));
      } finally {
        setLoadingKey(null);
      }
    };
    fetchDiscounts();
    navigate("/overview");
  };

  const handleRegisterNew = () => {
    navigate("/register-program");
  };

  return (
    <Layout>
      <div className="min-h-full bg-creamWhite relative overflow-hidden">
        <div className="hidden sm:block absolute top-8 left-0 pointer-events-none opacity-70 z-0">
          <DecorGlobeTop />
        </div>
        <div className="hidden lg:block absolute bottom-0 left-0 pointer-events-none opacity-60 z-0">
          <DecorBookLeft />
        </div>
        <div className="hidden lg:block absolute bottom-0 right-0 pointer-events-none opacity-60 z-0">
          <DecorStudyRight />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 pb-16">
          {/* Hero */}
          <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#106EBE] via-[#0d5aa7] to-indigo-800 text-white shadow-xl overflow-hidden mb-8 sm:mb-10">
            <div className="px-5 sm:px-8 py-7 sm:py-10">
              <p className="text-white/90 text-sm sm:text-base font-medium mb-1">
                Hello {firstName || "there"}
              </p>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight mb-2">
                Program
              </h1>
              <p className="text-white/85 text-sm sm:text-lg max-w-2xl">
                Switch between your enrolled programs or start a new one from the
                options your account can create.
              </p>
            </div>
            <div className="h-1.5 bg-gradient-to-r from-amber-400/90 via-white/40 to-cyan-300/80" />
          </div>

          {/* Active programs */}
          <section className="mb-10 sm:mb-12">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-5">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                  Your active programs
                </h2>
                <p className="text-gray-500 text-sm mt-0.5">
                  Continue where you left off or switch your working program.
                </p>
              </div>
            </div>

            {allProfiles && allProfiles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                {allProfiles.map((profile, index) => {
                  const cfg = getConfig(profile.program);
                  const pct = progress(profile.level);
                  const loading = loadingKey === profile.program;
                  return (
                    <div
                      key={`${profile.program}-${index}`}
                      className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
                    >
                      <div
                        className="px-5 py-4"
                        style={{ backgroundColor: cfg.color }}
                      >
                        <h3 className="text-white font-bold text-lg sm:text-xl">
                          {profile.program}
                        </h3>
                      </div>
                      <div className="px-5 py-4 flex flex-col flex-1">
                        <p className="text-gray-500 text-sm mb-4 line-clamp-3">
                          {cfg.description}
                        </p>
                        <div className="border-t border-gray-100 mb-4" />
                        <ul className="space-y-2 mb-4 text-sm">
                          <li className="flex items-center gap-2 text-gray-700">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: cfg.dotColor }}
                            />
                            Progress —{" "}
                            <span className="font-semibold">{pct}%</span>
                          </li>
                          <li className="flex items-center gap-2 text-gray-700">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: cfg.dotColor }}
                            />
                            Subjects —{" "}
                            <span className="font-semibold">
                              {profile.subjectsEnrolled}
                            </span>
                          </li>
                          <li className="flex items-center gap-2 text-gray-700">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: cfg.dotColor }}
                            />
                            {cfg.scoreLabel} —{" "}
                            <span className="font-semibold">
                              Level {profile.level}
                            </span>
                          </li>
                        </ul>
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
                          type="button"
                          onClick={() => handleContinue(profile)}
                          className={`w-full py-3 rounded-xl text-white font-semibold text-sm mt-auto transition-opacity hover:opacity-90 ${loading ? "opacity-60 cursor-wait" : "cursor-pointer"}`}
                          style={{ backgroundColor: cfg.color }}
                          disabled={!!loadingKey}
                        >
                          {loading ? "Opening…" : "Continue"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-primaryBlue/30 bg-white/80 px-6 py-12 text-center">
                <p className="text-gray-600 mb-4">
                  You don&apos;t have an active program yet.
                </p>
                <button
                  type="button"
                  onClick={handleRegisterNew}
                  className="inline-flex items-center justify-center rounded-xl bg-primaryBlue text-white font-semibold px-6 py-3 text-sm hover:opacity-90 transition-opacity"
                >
                  Register a program
                </button>
              </div>
            )}
          </section>

          {/* Available to create */}
          <section>
            <div className="mb-5">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                Programs you can create
              </h2>
              <p className="text-gray-500 text-sm mt-0.5">
                These tracks are available on your account — tap to start
                registration.
              </p>
            </div>

            {availablePrograms && availablePrograms.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {availablePrograms.map((prog, i) => (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={handleRegisterNew}
                    className="group text-left rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-md hover:border-primaryBlue/40 transition-all overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-primaryBlue focus-visible:ring-offset-2"
                  >
                    <div
                      className={`h-2 bg-gradient-to-r ${accentForIndex(i)}`}
                    />
                    <div className="p-5 flex gap-4">
                      <div
                        className={`flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br ${accentForIndex(i)} flex items-center justify-center text-white font-bold text-sm shadow-inner`}
                      >
                        {prog.initial.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-gray-900 group-hover:text-primaryBlue transition-colors">
                          {prog.name}
                        </p>
                        <p className="text-gray-500 text-xs mt-1 truncate">
                          {prog.initial}
                        </p>
                        <p className="text-primaryBlue text-sm font-semibold mt-3 inline-flex items-center gap-1">
                          Create
                          <span
                            aria-hidden
                            className="inline-block transition-transform group-hover:translate-x-0.5"
                          >
                            →
                          </span>
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/80 border border-blue-100 px-6 py-10 text-center">
                <p className="text-gray-600 text-sm sm:text-base">
                  No additional program types are available to create right now.
                  Contact support if you need access to another program.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleRegisterNew}
              disabled={availablePrograms && availablePrograms.length > 0 ? false : true}
              className={`mt-8 mb-20 w-full sm:w-auto flex items-center justify-center gap-2 border-2 border-dashed border-primaryBlue text-primaryBlue font-semibold px-8 py-4 rounded-2xl bg-white hover:bg-blue-50/80 transition-colors cursor-pointer ${availablePrograms && availablePrograms.length > 0 ? "opacity-100 cursor-pointer" : "opacity-50 cursor-not-allowed"}`}
            >
              <span className="text-2xl leading-none">+</span>
              Register new program
            </button>
          </section>
        </div>
      </div>
    </Layout>
  );
}

export default ProgramsPage;
