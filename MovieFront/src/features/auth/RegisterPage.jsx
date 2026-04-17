// page inscription
import RegisterView from "./components/RegisterView";
import { useRegister } from "./hooks/useRegister";

export default function RegisterPage() {
  const s = useRegister();
  return <RegisterView {...s} />;
}
