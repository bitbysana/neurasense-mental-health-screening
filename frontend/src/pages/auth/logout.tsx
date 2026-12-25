import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { authRepository } from "../../repositories/auth";

const LogoutPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const logout = async () => {
      try {
        const refresh = localStorage.getItem("refreshToken");
        if (refresh) {
          await authRepository.logout(refresh);
        }
      } catch (error) {
        console.error("Logout failed", error);
      } finally {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        navigate("/login");
      }
    };

    logout();
  }, [navigate]);

  return (
    <div className="d-flex justify-content-center align-items-center vh-100">
      <h4>Logging out...</h4>
    </div>
  );
};

export default LogoutPage;
