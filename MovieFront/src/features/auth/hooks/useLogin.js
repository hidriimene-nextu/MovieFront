// formulaire login -> token + user dans le context
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../../../api/axios";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../hooks/useToast";

export function useLogin() {
  const { t } = useTranslation("common");
  const navigate = useNavigate();
  const { login } = useAuth();
  const { toast, showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      login(res.data.user, res.data.token);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || t("auth.errorInvalidCredentials"));
    } finally {
      setLoading(false);
    }
  }

  return {
    email,
    password,
    onEmailChange: setEmail,
    onPasswordChange: setPassword,
    error,
    loading,
    onSubmit: handleSubmit,
    toast,
  };
}
