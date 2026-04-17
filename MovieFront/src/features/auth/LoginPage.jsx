// page connexion
import LoginView from "./components/LoginView";
import { useLogin } from "./hooks/useLogin";

export default function LoginPage() {
  const s = useLogin();
  return <LoginView {...s} />;
}
