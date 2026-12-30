import useFetch from "../hooks/useFetch";
import { getProfile } from "../services/userService";
import LoadStatus from "./common/loadStatus";

const Profile = () => {
  const { data: profile, error } = useFetch(getProfile);

  if (!profile) return <LoadStatus error={error} />;

  return (
    <>
      <h1>Profile</h1>
      <dl>
        <dt>Name</dt>
        <dd>{profile.name}</dd>
        <dt>Email</dt>
        <dd>{profile.email}</dd>
        <dt>Role</dt>
        <dd>{profile.isAdmin ? "Admin" : "User"}</dd>
      </dl>
    </>
  );
};

export default Profile;
