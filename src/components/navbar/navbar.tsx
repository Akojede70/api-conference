import { Link, useLocation } from "react-router-dom";
import { Notification, Dp, HamburgerMenu } from "../../assets/icon";
import { useSelector, useDispatch } from "react-redux";
import type { ReduxStore } from "../../redux/store";
import { setProgram } from "../../redux/auth-slice";
import { useState, useRef, useEffect } from "react";

interface NavbarProps {
  onMenuToggle: () => void;
}

interface UserProfile {
  program: string;
  level: number;
  subjectsEnrolled: number;
}

function Navbar({ onMenuToggle }: NavbarProps) {
  const dispatch = useDispatch();
  const location = useLocation();
  const allProfiles = useSelector(
    (state: ReduxStore) => state.auth.allProfiles,
  ) as UserProfile[] | null;
  const currentProgram = useSelector((state: ReduxStore) => state.auth.program);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectProgram = (profile: UserProfile) => {
    dispatch(setProgram({ program: profile.program }));
    setDropdownOpen(false);
    window.location.reload();
  };

  return (
    <div className="w-full h-[75px] bg-white border-b border-gray-200">
      <div className="w-full flex justify-between items-center px-4 md:px-6 pt-[15px]">
        {/* Left: Hamburger Menu (mobile) */}
        <button
          className="lg:hidden p-2 rounded-md hover:bg-gray-100 transition-colors"
          onClick={onMenuToggle}
          aria-label="Toggle menu"
        >
          <HamburgerMenu />
        </button>

        {/* Middle: Program Dropdown */}
        <div className="relative mx-auto" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 rounded-lg px-4 py-2 transition-colors cursor-pointer border-4 border-gray-950"
          >
            <span className="font-semibold text-sm text-gray-800">
              {currentProgram || "Select Program"}
            </span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={`text-gray-500 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          {dropdownOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-50">
              {allProfiles && allProfiles.length > 0 && (
                <>
                  {allProfiles.map((profile, index) => {
                    const isActive = profile.program === currentProgram;
                    return (
                      <div key={index}>
                        <button
                          onClick={() => handleSelectProgram(profile)}
                          className={`w-full flex items-center justify-between px-4 py-3.5 text-sm font-bold transition-colors cursor-pointer ${isActive ? "bg-blue-50 text-[#106EBE]" : "text-gray-700 hover:bg-blue-50 hover:text-[#106EBE]"}`}
                        >
                          <span className="flex-1 text-center">
                            {profile.program}
                          </span>
                          {isActive && (
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              className="text-[#106EBE] shrink-0"
                            >
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          )}
                        </button>
                        {index < allProfiles.length - 1 && (
                          <div className="border-t border-gray-100" />
                        )}
                      </div>
                    );
                  })}
                  <div className="border-t border-gray-100" />
                </>
              )}

              <div className="px-4 py-3">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    window.location.href = "/register-program";
                  }}
                  className="w-full py-2.5 rounded-lg border-2 border-dashed border-[#106EBE] text-[#106EBE] text-sm font-bold hover:bg-blue-50 transition-colors cursor-pointer"
                >
                  + Add New Program
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Program link + Notification + Avatar */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/programs"
            className={`text-sm font-semibold px-2 py-1.5 rounded-lg transition-colors ${
              location.pathname === "/programs"
                ? "text-primaryBlue bg-blue-50"
                : "text-primaryBlue hover:bg-gray-100"
            }`}
          >
            Program
          </Link>
          <Notification />
          <Link to="/user-profile">
            <Dp />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Navbar;
