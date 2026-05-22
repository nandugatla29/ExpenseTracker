import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../utils/api";

const Profile = () => {

  const { user } = useAuth();

  const [profile, setProfile] = useState(null);

  const [newPassword, setNewPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);
const fetchProfile = async () => {
    try {

      const res = await API.get("/users/profile");

      setProfile(res.data);

    } catch (error) {

      console.log(error);

    }

  };


  const handlePasswordChange = async () => {

    if (newPassword !== confirmPassword) {
      return setMessage("Passwords do not match");
    }

    try {

      const res = await API.put(
        "/users/change-password",
        {
          newPassword
        }
      );

      setMessage(res.data.message);

      setNewPassword("");
      setConfirmPassword("");

    } catch (error) {

      setMessage(error.response?.data?.message);

    }

  };
  if (!profile) {
    return <div className="p-10">Loading...</div>;
  }


  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-8">

        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          User Profile
        </h1>


        <div className="grid md:grid-cols-2 gap-6 mb-8">

          <div>
            <p className="text-gray-500">Name</p>
            <h2 className="text-xl font-semibold">
              {profile.name}
            </h2>
          </div>


          <div><p className="text-gray-500">Email</p>
            <h2 className="text-xl font-semibold">
              {profile.email}
            </h2>
          </div>


          <div>
            <p className="text-gray-500">Joined On</p>
            <h2 className="text-xl font-semibold">
              {new Date(profile.createdAt)
                .toLocaleDateString("en-IN")}
            </h2>
          </div>


          <div>
            <p className="text-gray-500">Total Expenses</p>
            <h2 className="text-2xl font-bold text-green-600">
              ₹{profile.totalExpenses}
            </h2>
          </div>

        </div><div className="border-t pt-6">

          <h2 className="text-2xl font-bold mb-4">
            Change Password
          </h2>


          <div className="space-y-4">

            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border p-3 rounded-lg"
            />


            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border p-3 rounded-lg"
            />


            <button
              onClick={handlePasswordChange}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg"
            >
              Update Password
            </button>


            {message && (
              <p className="text-green-600 font-semibold">
                {message}
              </p>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

export default Profile;