import { useEffect } from "react";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import toast from "react-hot-toast";
import axios from "axios";

import Style from "./Sign.module.css";
import InputBox from "../../Componets/Forms/InputBox";
import { getUsers, setCurrentUser } from "../../Componets/Forms/Storage";
import { GOOGLE_CLIENT_ID } from "../../config";

function SignIn() {
  const navigate = useNavigate();

  const handleGoogleCredentialResponse = async (response) => {
    try {
      const idToken = response.credential;
      const apiRes = await axios.post("http://3lafin.runasp.net/api/auth/google", {
        idToken: idToken
      });

      const userObj = {
        email: apiRes.data.email || "google-user@gmail.com",
        id: apiRes.data.id || apiRes.data.visitorId || "dummy-google-id",
        token: apiRes.data.token || apiRes.data.accessToken || "",
        src: apiRes.data.imageUrl || "/profile/deafult.jpg",
      };
      setCurrentUser(userObj);

      toast.success("Signed in with Google successfully!", {
        position: "bottom-center",
        duration: 1500,
      });
      navigate("/");
    } catch (error) {
      console.error("Google signin API error:", error);
      toast.error("Google Sign-In failed.", {
        position: "bottom-center",
        duration: 1500,
      });
    }
  };

  useEffect(() => {
    if (window.google) {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredentialResponse
      });
      window.google.accounts.id.renderButton(
        document.getElementById("googleBtnContainer"),
        { theme: "outline", size: "large", width: 280 }
      );
    }
  }, []);

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },

    onSubmit: async (values) => {
      try {
        const response = await axios.post("http://3lafin.runasp.net/api/auth/signin", {
          email: values.email,
          password: values.password,
        });

        // Backend login success
        const userObj = {
          email: values.email,
          id: response.data.id || response.data.visitorId || "dummy-id",
          token: response.data.token || response.data.accessToken || "",
          src: "/profile/deafult.jpg",
        };
        setCurrentUser(userObj);

        toast.success("Signed in successfully!", {
          position: "bottom-center",
          duration: 1500,
        });
        navigate("/");
      } catch (error) {
        console.error("Login API error:", error);
        
        // Fallback to local storage verification if backend fails/is offline
        const users = getUsers();
        const found = users.find(
          (u) => u.email === values.email && u.password === values.password
        );

        if (found) {
          setCurrentUser(found);
          toast.success("Signed in successfully (local backup)!", {
            position: "bottom-center",
            duration: 1500,
          });
          navigate("/");
        } else {
          const errMsg = error.response?.data?.message || "Invalid email or password.";
          toast.error(errMsg, {
            position: "bottom-center",
            duration: 1500,
          });
        }
      }
    },
  });

  return (
    <div className={`container-fluid vh-100 ${Style.containerFluid}`}>
      <div className="row h-100">
        <div className="col-lg-4 d-none d-lg-block">
          <img
            src="/background.png"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              marginLeft: "-15px",
            }}
            alt="background"
          />
        </div>

        <div className="col-lg-8 col-md-12 d-flex justify-content-center align-items-center">
          <div className={`${Style.content} text-center w-100 px-3 px-md-5`}>
            <div className="logo mb-5">
              <img className={Style.logoImg} src="/logo.png" />
            </div>

            <h2 className="mb-4">Sign In</h2>
            <p className="text-secondary mb-5">Use your email and password</p>

            <div className="d-flex justify-content-center mb-5">
              <div id="googleBtnContainer"></div>
            </div>

            <form onSubmit={formik.handleSubmit}>
              <div className="mb-4">
                <InputBox
                  type="email"
                  name="email"
                  id="Inemail"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Enter your email"
                />
              </div>

              <div className="mb-4">
                <InputBox
                  type="password"
                  name="password"
                  id="Inpassword"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Enter your password"
                />
              </div>

              <button type="submit" className={`${Style.mainBtn} mb-3`}>
                Login
              </button>
            </form>

            <p className="text-center mt-3">
              Don't have an account? <Link to="/signup">Sign Up</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignIn;
