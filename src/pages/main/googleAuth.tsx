import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setCredentials } from "../../redux/auth-slice";
import { useNavigate } from "react-router-dom";

const API_URL = `${import.meta.env.VITE_API_URL}`;

interface GoogleAuthButtonProps {
  setShowAlert: (show: boolean) => void;
  setShowLoadingModal: (show: boolean) => void;
  setAlertMessage: (message: string) => void;
  setAlertStatus: (message: string) => void;
}

const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({
  setShowAlert,
  setAlertMessage,
  setAlertStatus,
  setShowLoadingModal,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return (
    <GoogleLogin
      onSuccess={async (credentialResponse) => {
        try {
          setShowLoadingModal(true);
          const response = await axios.post(`${API_URL}/student/google-auth`, {
            token: credentialResponse.credential,
            ref: localStorage.getItem("ref") || "H0q73G",
          });
          dispatch(
            setCredentials({
              email: response.data.data.email,
              accessToken: response.data.data.accessToken,
              firstName: response.data.data.firstName,
              lastName: response.data.data.lastName,
              userId: response.data.data.userId,
              program: response.data.data.program || null,
              streak: response.data.data.streak ?? 1,
              level: response.data.data.level ?? 1,
              refPoint: response.data.data.refPoints,
              refCode: response.data.data.refCode,
            }),
          );
          localStorage.setItem("token", response.data.data.accessToken);
          const step = response?.data?.data?.step;
          const hasMoreProfile = response?.data?.data?.hasMoreProfile;
          setShowAlert(true);
          setAlertMessage("Registration Successful");
          setAlertStatus("success");
          localStorage.removeItem("ref");
          setTimeout(() => setShowAlert(false), 2000);
          setShowLoadingModal(false);
          if (step === 2) {
            navigate("/auth/student");
          } else if (step === 3) {
            navigate(hasMoreProfile ? "/select-program" : "/overview");
          } else {
            navigate("/");
          }
        } catch (err) {
          void err;
          setShowLoadingModal(false);
          setAlertStatus("error");
          setShowAlert(true);
          setAlertMessage(
            "Google Login fail. Please use default email login below",
          );
        }
      }}
      onError={() => {
        setShowLoadingModal(false);
        setAlertStatus("error");
        setShowAlert(true);
        setAlertMessage(
          "Google Login fail. Please use default email login below",
        );
      }}
    />
  );
};

export default GoogleAuthButton;
