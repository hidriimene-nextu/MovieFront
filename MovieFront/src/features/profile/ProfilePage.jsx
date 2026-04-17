// profil user
import { useAuth } from "../../context/AuthContext";
import ProfilePageView from "./components/ProfilePageView";
import { useProfilePage } from "./hooks/useProfilePage";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const s = useProfilePage();

  return (
    <ProfilePageView
      {...s}
      userRole={user?.role}
      onLogout={logout}
    />
  );
}
