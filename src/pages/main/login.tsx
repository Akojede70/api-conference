import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lady } from "../../assets/images";
import { ClosePassword, OpenPassword, Email, Padlock } from "../../assets/icon";
import { Button } from "../../components/shared";
import Alert from "../../components/helpers/alert";
import { setCredentials } from "../../redux/auth-slice";
import { useDispatch } from "react-redux";
import { loginUser } from "../../service/auth";
import type { LoginFormData } from "../../types/auth";
import ComponentLoader from "../../components/helpers/componentLoader";
import { Modal } from "../../components/shared";
import GoogleAuthButton from "./googleAuth";
import { getMyDiscounts } from "../../service/discount";
import { setDiscounts } from "../../redux/discount.slice";

const Login = () => {
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertStatus, setAlertStatus] = useState("");
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showLoadingModal, setShowLoadingModal] = useState(false);

  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });

  const r = {
    onChange({
      target,
    }: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >) {
      const { name, value } = target;

      setFormData((prev: LoginFormData) => ({
        ...prev,
        [name]: value,
      }));
    },

    async submitLogin(e: React.FormEvent) {
      e.preventDefault();
      //  e.stopPropagation();
      try {
        setLoading(true);
        const payload = {
          email: formData.email,
          password: formData.password,
        };
        const response = await loginUser(payload);

        dispatch(
          setCredentials({
            email: response.data.email,
            firstName: response.data.firstName,
            lastName: response.data.lastName,
            accessToken: response.data.accessToken,
            userId: response.data.userId,
            program: response.data.program,
            refPoint: response.data.refPoints,
            refCode: response.data.refCode,
            level: response.data.level,
            subjectsEnrolled: response.data.subjectsEnrolled,
            allProfiles: response.data.allProfiles,
            hasMoreProfile: response.data.hasMoreProfile,
          }),
        );
        const step = response?.data?.step;
        const hasMoreProfile = response?.data?.hasMoreProfile;
        if (step === 1) {
          navigate("/auth/verification");
        } else if (step === 2) {
          navigate("/auth/student");
        } else if (hasMoreProfile) {
          navigate("/select-program");
        } else {
          try {
            const payload = {
              userId: response.data.userId,
              program: response.data.program,
            };

            const discounts = await getMyDiscounts(payload);
            dispatch(setDiscounts(discounts));
          } catch {
            // Ignore discount fetch errors; user can still proceed to overview
          }

          navigate("/overview");
        }
      } catch (error: any) {
        if (error.response) {
          setShowAlert(true);
          setAlertMessage(
            error.response?.data?.message || "Something went wrong",
          );
          setAlertStatus("error");
          setTimeout(() => setShowAlert(false), 4000);
        }
      } finally {
        setLoading(false);
      }
    },

    //   handleKeyPress(e: React.KeyboardEvent<HTMLInputElement>) {
    //   if (e.key === 'Enter') {
    //     r.submitLogin(e);
    //   }
    // },
  };

  return (
    <div className="w-full h-screen flex">
      <div className="w-[40%] relative hidden sm:block">
        <img src={Lady} alt="image" className="w-full h-screen object-cover" />
        <div className="absolute top-0 left-0 w-[105%] h-full bg-gradient-to-r from-black/72  via-black/75 to-transparent  flex items-end p-6">
          <div>
            <h3 className=" absolute text-primaryWhite text-2xl font-bold top-[4%] pl-[1%]">
              Easereads
            </h3>
            <p className="text-primaryWhite text-2xl">
              We're thrilled to have you with us!{" "}
              <span className="text-primaryYellow">
                {" "}
                Let's get started together!{" "}
              </span>
            </p>
          </div>
        </div>
      </div>
      <div className="w-full  sm:w-[60%] bg-[#f5f5f5] flex items-center justify-center overflow-y-auto h-screen ">
        <div className="w-[94%] lg:w-[80%] bg-primaryWhite  mx-auto rounded-[10px] px-[18px] lg:px-[41px] py-[25px] sm:py-[30px] shadow-lg">
          <h2 className="text-primaryBlue text-2xl font-bold mb-[10px]">
            Log In
          </h2>
          <p className="text-primaryGrey mb-4 text-sm sm:text-[18px]">
            Log in to continue your learning journey and explore a world of
            endless possibilities with Easereads.
          </p>
          <div className="my-[30px]">
            <GoogleAuthButton
              setShowAlert={setShowAlert}
              setAlertMessage={setAlertMessage}
              setAlertStatus={setAlertStatus}
              setShowLoadingModal={setShowLoadingModal}
            />
          </div>

          <div className="flex gap-[15%]">
            <div className="border-t border-borderColor w-[35%] mt-[1.1%]"></div>
            <div>
              {" "}
              <p> or</p>{" "}
            </div>
            <div className="border-t border-borderColor w-[35%] mt-[1.1%]"></div>
          </div>
          <form className="space-y-3" onSubmit={r.submitLogin} noValidate>
            <div>
              <label className="block text-primaryGrey text-[16px] mb-1">
                Email
              </label>
              <div className="w-full p-2 border h-[58px] border-borderColor rounded-[10px] flex items-center">
                <Email />
                <input
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => r.onChange(e)}
                  className="w-full outline-none pl-3"
                />
              </div>
            </div>
            <div>
              <label className="block text-primaryGrey text-[16px] mb-1">
                Password
              </label>
              <div className="w-full p-2 border border-borderColor h-[58px] rounded-[10px] flex items-center">
                <Padlock />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => r.onChange(e)}
                  className="w-full outline-none pl-3"
                />
                <span
                  className="cursor-pointer"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <OpenPassword /> : <ClosePassword />}
                </span>
              </div>
              <div className="flex justify-end pt-[20px]">
                <p
                  onClick={() => navigate("/auth/reset-password")}
                  className="font-bold text-primaryBlue cursor-pointer"
                >
                  Forget Password ?
                </p>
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
                  // type='button'
                  //  onClick={(e) => r.submitLogin(e)}
                  disabled={!formData.email || !formData.password || loading}
                  className="w-full"
                >
                  {" "}
                  Log In
                </Button>
              )}
            </div>
            <p className="text-primaryGrey text-[16px] text-center my-[20px] sm:my-[3%]">
              By signing up, you agree to the{" "}
              <span className="text-primaryBlue"> Terms of Service </span> and{" "}
              <span className="text-primaryBlue"> Privacy Policy </span>
            </p>
            <p className="text-primaryGrey text-[16px] text-center mt-2">
              New to easeread ?{" "}
              <span
                className="text-primaryBlue cursor-pointer"
                onClick={() => navigate("../sign-up")}
              >
                {" "}
                Sign Up{" "}
              </span>
            </p>
          </form>
        </div>
      </div>
      {showAlert && <Alert message={alertMessage} status={alertStatus} />}
      <Modal
        open={showLoadingModal}
        onClose={() => setShowLoadingModal(false)}
        className="w-[95%] md:w-[90%] lg:w-[45%]"
      >
        <div className="flex flex-col items-center justify-center gap-[20px] mt-[15%] mb-[10%]">
          {/* Spinner */}
          <div className="w-16 h-16 border-4 border-primaryBlue border-t-transparent rounded-full animate-spin" />
          <p className="text-2xl font-semibold text-[#333333] text-center">
            Wait While we log you in
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default Login;
