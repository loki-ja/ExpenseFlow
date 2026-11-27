import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  UserRound,
  ShieldCheck,
  Settings,
  Trash2,
  ArrowLeft,
  Mail,
  Phone,
  Edit3,
  Save,
  Eye,
  EyeOff,
  LockKeyhole,
  X,
} from "lucide-react";

import API from "../services/api";

function Account() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
  });
   const [passwordData, setPasswordData] = useState({
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});

const [showPasswords, setShowPasswords] = useState({
  current: false,
  new: false,
  confirm: false,
});

const [passwordMessage, setPasswordMessage] = useState("");
const [passwordError, setPasswordError] = useState("");
const [passwordLoading, setPasswordLoading] = useState(false);

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [currency, setCurrency] = useState(
  localStorage.getItem("currency") || "₹"
);

  // GET USER PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get("/profile");

        setProfile(response.data.user);

        setFormData({
          name: response.data.user.name || "",
          phone: response.data.user.phone || "",
        });
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // UPDATE INPUT FIELDS
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // SAVE PROFILE
  const handleSave = async () => {
    if (!formData.name.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await API.put("/profile", {
        name: formData.name,
        phone: formData.phone,
      });

      setProfile(response.data.user);
      setEditMode(false);
      setSuccess("Profile updated successfully!");
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // HANDLE PASSWORD INPUTS
const handlePasswordChange = (e) => {
  setPasswordData({
    ...passwordData,
    [e.target.name]: e.target.value,
  });
};

// CHANGE PASSWORD
const handleChangePassword = async (e) => {
  e.preventDefault();

  setPasswordMessage("");
  setPasswordError("");

  if (
    !passwordData.currentPassword ||
    !passwordData.newPassword ||
    !passwordData.confirmPassword
  ) {
    setPasswordError("Please fill in all fields.");
    return;
  }

  if (passwordData.newPassword.length < 6) {
    setPasswordError("Password must contain at least 6 characters.");
    return;
  }

  if (passwordData.newPassword !== passwordData.confirmPassword) {
    setPasswordError("New passwords do not match.");
    return;
  }

  try {
    setPasswordLoading(true);

    const response = await API.put(
      "/auth/change-password",
      passwordData
    );

    setPasswordMessage(response.data.message);

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  } catch (error) {
    setPasswordError(
      error.response?.data?.message || "Unable to change password."
    );
  } finally {
    setPasswordLoading(false);
  }
};

// DELETE USER ACCOUNT
const handleDeleteAccount = async () => {
  try {
    setDeleteLoading(true);
    setDeleteError("");

    await API.delete("/profile");

    localStorage.removeItem("token");

    navigate("/");
  } catch (error) {
    setDeleteError(
      error.response?.data?.message || "Unable to delete account."
    );
  } finally {
    setDeleteLoading(false);
  }
};

  const initials = profile.name
    ? profile.name
        .split(" ")
        .filter(Boolean)
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <div className="account-page">

      <button
        className="account-back-button"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={20} />
        <span>Back</span>
      </button>

      <div className="account-page-header">
        <h1>Account Settings</h1>
        <p>Manage your personal information and preferences.</p>
      </div>

      {/* PROFILE INFORMATION */}
      <section className="account-section">

        <h2>
          <UserRound />
          Profile Information
        </h2>

        {loading ? (
          <p>Loading profile...</p>
        ) : (
          <div className="profile-details">

            <div className="profile-avatar-large">
              {initials}
            </div>

            <div className="profile-info-content">

              {editMode ? (
                <>
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                  />

                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                  />

                  <div className="profile-actions">
                    <button
                      className="profile-save-button"
                      onClick={handleSave}
                      disabled={saving}
                    >
                      <Save size={17} />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      className="profile-cancel-button"
                      onClick={() => {
                        setFormData({
                          name: profile.name,
                          phone: profile.phone || "",
                        });
                        setEditMode(false);
                        setError("");
                      }}
                    >
                      <X size={17} />
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3>{profile.name}</h3>

                  <p>
                    <Mail size={16} />
                    {profile.email}
                  </p>

                  <p>
                    <Phone size={16} />
                    {profile.phone || "Phone number not added"}
                  </p>

                  <button
                    className="profile-edit-button"
                    onClick={() => {
                      setEditMode(true);
                      setSuccess("");
                      setError("");
                    }}
                  >
                    <Edit3 size={17} />
                    Edit Profile
                  </button>
                </>
              )}

              {error && (
                <p className="profile-error">{error}</p>
              )}

              {success && (
                <p className="profile-success">{success}</p>
              )}

            </div>
          </div>
        )}

      </section>

      {/* SECURITY */}
      <section className="account-section">
  <h2>
    <ShieldCheck />
    Security
  </h2>

  <div className="security-content">
    <h3>Change Password</h3>
    <p>Keep your account secure by updating your password.</p>

    <form onSubmit={handleChangePassword}>
      {[
        { name: "currentPassword", label: "Current Password", key: "current" },
        { name: "newPassword", label: "New Password", key: "new" },
        { name: "confirmPassword", label: "Confirm New Password", key: "confirm" },
      ].map((field) => (
        <div className="password-field" key={field.name}>
          <label>{field.label}</label>

          <div className="password-input-wrapper">
            <input
              type={showPasswords[field.key] ? "text" : "password"}
              name={field.name}
              value={passwordData[field.name]}
              onChange={handlePasswordChange}
              placeholder={`Enter ${field.label.toLowerCase()}`}
            />

            <button
              type="button"
              onClick={() =>
                setShowPasswords({
                  ...showPasswords,
                  [field.key]: !showPasswords[field.key],
                })
              }
            >
              {showPasswords[field.key] ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>
      ))}

      {passwordError && (
        <p className="profile-error">{passwordError}</p>
      )}

      {passwordMessage && (
        <p className="profile-success">{passwordMessage}</p>
      )}

      <button
        type="submit"
        className="profile-save-button"
        disabled={passwordLoading}
      >
        <LockKeyhole size={17} />
        {passwordLoading ? "Updating..." : "Update Password"}
      </button>
    </form>
  </div>
</section>

      {/* PREFERENCES */}
      <section className="account-section">
  <h2>
    <Settings />
    Preferences
  </h2>

  <div className="preferences-content">
    <div className="preference-item">
      <div>
        <h3>Default Currency</h3>
        <p>Choose your preferred currency symbol.</p>
      </div>

      <select
          value={currency}
          onChange={(e) => {
          setCurrency(e.target.value);
          localStorage.setItem("currency", e.target.value);
          }}
        >
        <option value="₹">₹ - INR</option>
        <option value="$">$ - USD</option>
        <option value="€">€ - EUR</option>
        <option value="£">£ - GBP</option>
        <option value="¥">¥ - JPY</option>
        <option value="C$">C$ - CAD</option>
        <option value="A$">A$ - AUD</option>
        <option value="د.إ">د.إ - AED</option>
        <option value="Fr">Fr - CHF</option>
        <option value="S$">S$ - SGD</option>
      </select>
    </div>
  </div>
</section>

      {/* ACCOUNT MANAGEMENT */}
<section className="account-section">
  <h2>
    <Trash2 />
    Account Management
  </h2>

  <div className="delete-account-content">
    <div>
      <h3>Delete Account</h3>
      <p>
        Permanently delete your account and all associated data.
        This action cannot be undone.
      </p>
    </div>

    <button
  className="delete-account-button"
  onClick={() => setShowDeleteConfirm(true)}
>
      <Trash2 size={17} />
      Delete Account
    </button>
  </div>
</section>
     
     {/* DELETE ACCOUNT CONFIRMATION */}
{showDeleteConfirm && (
  <div className="delete-modal-overlay">
    <div className="delete-modal">
      <div className="delete-modal-icon">
        <Trash2 size={28} />
      </div>

      <h2>Delete Account?</h2>

      <p>
        Are you sure you want to permanently delete your account?
        All your transactions and budgets will also be deleted.
        This action cannot be undone.
      </p>

      {deleteError && (
  <p className="profile-error">{deleteError}</p>
)}

      <div className="delete-modal-actions">
        <button
          className="delete-cancel-button"
          onClick={() => setShowDeleteConfirm(false)}
        >
          Cancel
        </button>

        <button
  className="delete-confirm-button"
  onClick={handleDeleteAccount}
  disabled={deleteLoading}
>
  {deleteLoading ? "Deleting..." : "Yes, Delete My Account"}
</button>
      </div>
    </div>
  </div>
)}

    </div>
    
     

  );
}

export default Account;