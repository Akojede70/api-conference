import React, { useState } from "react";
import { Laptop } from "../../assets/images";
import { Call, Program, Cap, Subject, Email } from "../../assets/icon";
import { Button } from "../../components/shared";
import Alert from "../../components/helpers/alert";
import { studentProfile } from "../../service/auth";
import type { StudentProfileFormData } from "../../types/auth";
import { useNavigate } from "react-router-dom";
import ComponentLoader from "../../components/helpers/componentLoader";
import Select, { type SingleValue, type MultiValue } from "react-select";
import {
  universityGroupedOptions,
  federalUniversityOptions,
  stateUniversityOptions,
  programOptions,
  jambSubjectOptions,
  weacSubjectOptions,
  subjectOptions,
  type Option,
} from "../../utils/profile-data";
import { useSelector } from "react-redux";
import type { ReduxStore } from "../../redux/store";
import { setProgram, addProfile } from "../../redux/auth-slice";
import { useDispatch } from "react-redux";

const RegisterProgram = () => {
  const [loading, setLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertStatus, setAlertStatus] = useState("");
  const navigate = useNavigate();
  const [formData, setFormData] = useState<StudentProfileFormData>({
    program: "",
    university: [],
    phoneNumber: "",
    subject: [],
  });
  const userEmail = useSelector((state: ReduxStore) => state.auth.email);
  const dispatch = useDispatch();

  const [selectedSubjects, setSelectedSubjects] = useState<MultiValue<Option>>(
    [],
  );
  const [selectedUniversity, setSelectedUniversity] =
    useState<SingleValue<Option>>();
  const [selectedFederalUniversity, setSelectedFederalUniversity] =
    useState<SingleValue<Option>>();
  const [selectedStateUniversity, setSelectedStateUniversity] =
    useState<SingleValue<Option>>();
  const [selectedProgram, setSelectedProgram] = useState<SingleValue<Option>>();

  const USE_OF_ENGLISH: Option = {
    value: "Use-Of-English",
    label: "Use-Of-English",
  };
  const isJamb = selectedProgram?.value === "Jamb";
  const isWaec = selectedProgram?.value === "Waec";

  const handleSubjectsChange = (selected: MultiValue<Option>) => {
    if (isJamb) {
      // Keep Use of English locked, allow up to 3 additional subjects
      const withoutFixed = selected.filter(
        (s) => s.value !== USE_OF_ENGLISH.value,
      );
      if (withoutFixed.length <= 3) {
        const next = [USE_OF_ENGLISH, ...withoutFixed];
        setSelectedSubjects(next);
        setFormData((prev) => ({
          ...prev,
          subject: next.map((s) => s.value),
        }));
      }
    } else if (isWaec) {
      // allow minimum of 6 subjects for waec users, no fixed subject

      if (selected.length <= 10) {
        setSelectedSubjects(selected);
        setFormData((prev) => ({
          ...prev,
          subject: selected.map((s) => s.value),
        }));
      }
    } else {
      // For other programs, allow up to 3 subjects without any fixed subject
      if (selected.length <= 3) {
        setSelectedSubjects(selected);
        setFormData((prev) => ({
          ...prev,
          subject: selected.map((s) => s.value),
        }));
      }
    }
  };

  const handleUniversityChange = (selected: SingleValue<Option>) => {
    setSelectedUniversity(selected);
    setFormData((prev) => ({
      ...prev,
      university: selected ? [selected.value] : [],
    }));
  };

  const handleFederalUniversityChange = (selected: SingleValue<Option>) => {
    setSelectedFederalUniversity(selected);
    setFormData((prev) => ({
      ...prev,
      university: [
        selected?.value ?? "",
        selectedStateUniversity?.value ?? "",
      ].filter(Boolean),
    }));
  };

  const handleStateUniversityChange = (selected: SingleValue<Option>) => {
    setSelectedStateUniversity(selected);
    setFormData((prev) => ({
      ...prev,
      university: [
        selectedFederalUniversity?.value ?? "",
        selected?.value ?? "",
      ].filter(Boolean),
    }));
  };

  const handleSelectedProgram = (selected: SingleValue<Option>) => {
    setSelectedProgram(selected);
    setFormData((prev) => ({
      ...prev,
      program: selected ? selected.value : "",
    }));
    if (selected?.value === "Jamb") {
      const fixed: Option = {
        value: "Use-Of-English",
        label: "Use-Of-English",
      };
      setSelectedSubjects([fixed]);
      setFormData((prev) => ({
        ...prev,
        program: selected.value,
        subject: [fixed.value],
      }));
    } else {
      setSelectedSubjects([]);
      setSelectedFederalUniversity(null);
      setSelectedStateUniversity(null);
      setFormData((prev) => ({
        ...prev,
        subject: [],
        university: [],
      }));
    }
  };

  const r = {
    onChange({
      target,
    }: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >) {
      const { name, value } = target;
      const onlyNumbers = /^[0-9]*$/;

      if (name === "phoneNumber") {
        if (!onlyNumbers.test(value)) return;
        if (value.length > 11) return;
      }
      setFormData((prev: StudentProfileFormData) => ({
        ...prev,
        [name]: value,
      }));
    },

    async studentDetails(
      e:
        | React.KeyboardEvent<HTMLInputElement>
        | React.FormEvent<HTMLFormElement>
        | React.MouseEvent<HTMLDivElement, MouseEvent>
        | React.ChangeEvent<HTMLInputElement>,
    ) {
      e.preventDefault();
      const requiredSubjects = isJamb ? 4 : isWaec ? 6 : 3;
      if (selectedSubjects.length < requiredSubjects) {
        setShowAlert(true);
        setAlertMessage(`Subject Combination must be ${requiredSubjects}`);
        setAlertStatus("error");
        setTimeout(() => setShowAlert(false), 4000);
        return;
      }
      try {
        setLoading(true);
        const payload = {
          program: formData.program,
          email: userEmail || "",
          university: formData.university,
          phoneNumber: formData.phoneNumber,
          subject: formData.subject,
        };
        const response = await studentProfile(payload);
        setShowAlert(true);
        setAlertMessage(response?.message);
        setAlertStatus("success");
        dispatch(setProgram({ program: response.data.program }));
        dispatch(
          addProfile({
            program: response.data.program,
            level: response.data.level ?? 0,
            subjectsEnrolled: formData.subject.length,
          }),
        );
        setTimeout(() => {
          setShowAlert(false);
          navigate("/overview");
        }, 2000);
      } catch (error: any) {
        if (error.response) {
          setShowAlert(true);
          setAlertMessage(
            error?.response?.data?.message || "Something went wrong",
          );
          setAlertStatus("error");
          setTimeout(() => setShowAlert(false), 4000);
        }
      } finally {
        setLoading(false);
      }
    },

    handleKeyPress(e: React.KeyboardEvent<HTMLInputElement>) {
      if (e.key === "Enter") {
        r.studentDetails(e);
      }
    },
  };

  return (
    <div>
      <div className="w-full relative">
        <img src={Laptop} alt="image" className="w-full h-screen" />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-black/32  via-black/45 to-transparent  flex justify-center items-center">
          <div className="w-[94%] sm:w-[90%] lg:w-[36%] bg-[#f5f5f5] h-[97%] sm:h-[88%]  sm:rounded-[20px] px-[18px] sm:px-[50px] lg:px-[100px]  sm:py-[30px] lg:py-[5px] sm:shadow-lg overflow-y-auto">
            <div className=" mt-[50px] lg:mt-[2px]">
              <h2 className="text-primaryBlue text-3xl font-bold mb-[10px]">
                Student Information
              </h2>
              <p className="text-primaryGrey mb-4 text-sm sm:text-[18px]">
                Select your preferred and submit
              </p>
            </div>

            <form className="space-y-3" onSubmit={r.studentDetails}>
              <div className="mt-[50px] lg:mt-[10px]">
                <label className="block text-primaryGrey text-[16px] mb-1">
                  Email
                </label>
                <div className="w-[99%] p-2 border h-[58px] bg-primaryWhite border-borderColor rounded-[10px] flex items-center">
                  <Email />
                  <input
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    className="w-full outline-none pl-3 text-center h-[45px]"
                    value={userEmail ?? ""}
                    disabled
                  />
                </div>
              </div>

              <div>
                <label className="block text-primaryGrey text-[16px] mb-1">
                  Program
                </label>
                <div className="w-[99%] p-2 border h-[58px] bg-primaryWhite border-borderColor rounded-[10px] flex items-center">
                  <Program />
                  <div className="w-full pl-3">
                    <Select
                      options={programOptions}
                      value={selectedProgram}
                      onChange={handleSelectedProgram}
                      placeholder="Selects your program"
                      classNames={{
                        control: () =>
                          "bg-transparent border-none shadow-none min-h-[40px] flex items-center justify-center cursor-pointer",
                        valueContainer: () =>
                          "p-0 flex gap-2 justify-center w-full text-center",
                        placeholder: () =>
                          "text-gray-400 text-sm text-center w-full",
                        menu: () => "bg-white rounded-lg shadow-md mt-2 p-1",
                        option: ({ isFocused, isSelected }) =>
                          `text-sm px-3 py-2 cursor-pointer text-center ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : isFocused
                                ? "bg-gray-100"
                                : "bg-white"
                          }`,
                      }}
                      styles={{
                        control: (base) => ({
                          ...base,
                          border: "none",
                          boxShadow: "none",
                          backgroundColor: "transparent",
                        }),
                        valueContainer: (base) => ({
                          ...base,
                          padding: 0,
                        }),
                      }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-primaryGrey text-[16px] mb-1">
                  Subjects
                </label>
                <div className="w-[99%] p-2 border bg-primaryWhite border-borderColor rounded-[10px] flex items-center">
                  <Subject />
                  <div className="w-full pl-3">
                    <Select
                      isMulti
                      options={
                        isJamb
                          ? jambSubjectOptions
                          : isWaec
                            ? weacSubjectOptions
                            : subjectOptions
                      }
                      value={selectedSubjects}
                      onChange={handleSubjectsChange}
                      isClearable={false}
                      placeholder={
                        isJamb
                          ? "Select 3 additional subjects"
                          : isWaec
                            ? "Select all your weac subjects"
                            : "You can only select 3 subjects combination"
                      }
                      classNames={{
                        control: () =>
                          "bg-transparent border-none shadow-none min-h-[40px] flex items-center justify-center cursor-pointer",
                        valueContainer: () =>
                          "p-0 flex gap-2 flex-wrap justify-center w-full text-center",
                        multiValue: ({ data }: any) =>
                          `rounded-lg px-2 py-1 flex items-center ${isJamb && data.value === "Use-Of-English" ? "bg-blue-100" : "bg-gray-100"}`,
                        multiValueLabel: () =>
                          "text-gray-800 text-sm font-medium",
                        multiValueRemove: ({ data }: any) =>
                          isJamb && data.value === "Use-Of-English"
                            ? "hidden"
                            : "text-gray-500 hover:bg-red-500 hover:text-white rounded-full p-1 cursor-pointer",
                        placeholder: () =>
                          "text-gray-400 text-sm text-center w-full",
                        menu: () => "bg-white rounded-lg shadow-md mt-2 p-1",
                        option: ({ isFocused, isSelected }) =>
                          `text-sm px-3 py-2 cursor-pointer text-center ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : isFocused
                                ? "bg-gray-100"
                                : "bg-white"
                          }`,
                      }}
                      styles={{
                        control: (base) => ({
                          ...base,
                          border: "none",
                          boxShadow: "none",
                          backgroundColor: "transparent",
                        }),
                        valueContainer: (base) => ({
                          ...base,
                          padding: 0,
                        }),
                      }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-primaryGrey text-[16px] mb-1">
                  {isJamb || isWaec ? "Federal University" : "University"}
                </label>
                <div className="w-[99%] p-2 border h-[58px] bg-primaryWhite border-borderColor rounded-[10px] flex items-center">
                  <Cap />
                  <div className="w-full pl-3">
                    <Select
                      options={
                        isJamb || isWaec
                          ? federalUniversityOptions
                          : universityGroupedOptions
                      }
                      value={
                        isJamb || isWaec
                          ? selectedFederalUniversity
                          : selectedUniversity
                      }
                      onChange={
                        isJamb || isWaec
                          ? handleFederalUniversityChange
                          : handleUniversityChange
                      }
                      placeholder={
                        isJamb || isWaec
                          ? "Select your federal university"
                          : "Select your university"
                      }
                      classNames={{
                        control: () =>
                          "bg-transparent border-none shadow-none min-h-[40px] flex items-center justify-center cursor-pointer",
                        valueContainer: () =>
                          "p-0 flex gap-2 justify-center w-full text-center",
                        placeholder: () =>
                          "text-gray-400 text-sm text-center w-full",
                        menu: () => "bg-white rounded-lg shadow-md mt-2 p-1",
                        option: ({ isFocused, isSelected }) =>
                          `text-sm px-3 py-2 cursor-pointer text-center ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : isFocused
                                ? "bg-gray-100"
                                : "bg-white"
                          }`,
                      }}
                      styles={{
                        control: (base) => ({
                          ...base,
                          border: "none",
                          boxShadow: "none",
                          backgroundColor: "transparent",
                        }),
                        valueContainer: (base) => ({
                          ...base,
                          padding: 0,
                        }),
                      }}
                    />
                  </div>
                </div>
              </div>

              {(isJamb || isWaec) && (
                <div>
                  <label className="block text-primaryGrey text-[16px] mb-1">
                    State University
                  </label>
                  <div className="w-[99%] p-2 border h-[58px] bg-primaryWhite border-borderColor rounded-[10px] flex items-center">
                    <Cap />
                    <div className="w-full pl-3">
                      <Select
                        options={stateUniversityOptions}
                        value={selectedStateUniversity}
                        onChange={handleStateUniversityChange}
                        placeholder="Select your state university"
                        classNames={{
                          control: () =>
                            "bg-transparent border-none shadow-none min-h-[40px] flex items-center justify-center cursor-pointer",
                          valueContainer: () =>
                            "p-0 flex gap-2 justify-center w-full text-center",
                          placeholder: () =>
                            "text-gray-400 text-sm text-center w-full",
                          menu: () => "bg-white rounded-lg shadow-md mt-2 p-1",
                          option: ({ isFocused, isSelected }) =>
                            `text-sm px-3 py-2 cursor-pointer text-center ${
                              isSelected
                                ? "bg-blue-600 text-white"
                                : isFocused
                                  ? "bg-gray-100"
                                  : "bg-white"
                            }`,
                        }}
                        styles={{
                          control: (base) => ({
                            ...base,
                            border: "none",
                            boxShadow: "none",
                            backgroundColor: "transparent",
                          }),
                          valueContainer: (base) => ({
                            ...base,
                            padding: 0,
                          }),
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-5">
                <label className="block text-primaryGrey text-[16px] mb-1">
                  Phone Number (Whatsapp)
                </label>
                <div className="w-[99%] p-2 border h-[58px] bg-primaryWhite border-borderColor rounded-[10px] flex items-center">
                  <Call />
                  <input
                    name="phoneNumber"
                    placeholder="Enter 11 digits Phone Number"
                    type="text"
                    className="w-full outline-none pl-3 text-center h-[45px]"
                    value={formData.phoneNumber}
                    onChange={(e) => r.onChange(e)}
                  />
                </div>
              </div>

              <div className="mt-[32px]">
                {loading ? (
                  <Button>
                    <ComponentLoader color={"#fff"} />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={
                      !formData.program ||
                      !formData.subject ||
                      !formData.university ||
                      !formData.phoneNumber ||
                      formData.phoneNumber.length !== 11 ||
                      ((isJamb || isWaec) &&
                        (!selectedFederalUniversity ||
                          !selectedStateUniversity))
                    }
                    className="w-full bg-primaryBlue text-white p-2 rounded-[10px] mb-2 h-[48px]"
                  >
                    {" "}
                    Submit
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
      {showAlert && <Alert message={alertMessage} status={alertStatus} />}
    </div>
  );
};

export default RegisterProgram;
