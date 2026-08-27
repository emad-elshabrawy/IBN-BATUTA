import star from "../img/star.png";
import share from "../img/share.png";
import face from "../img/Facebook.png";
import twit from "../img/Twitter.png";
import insta from "../img/Instagram.png";
import { useNavigate } from "react-router-dom";
import {
  getCurrentUser,
  clearCurrentUser,
  getUsers,
  setCurrentUser,
} from "../../Forms/Storage";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import axios from "axios";

function ProfileCard({ name, description }) {
  const [showAlert, setShowAlert] = useState(false);
  const [imageURL, setImageURL] = useState(null);
  const [currentUser, setCurrentUserState] = useState(getCurrentUser());
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFields, setEditFields] = useState({
    about: "",
    experience: "",
    skills: "",
    tourStyle: "",
    interests: "",
    facebook: "",
    twitter: "",
    instagram: ""
  });

  const navigate = useNavigate();

  const handleLogout = () => {
    clearCurrentUser();
    setCurrentUserState(null);
    navigate("/");
  };

  const handleShare = () => {
    setShowAlert(true);
  };

  useEffect(() => {
    if (!currentUser) {
      navigate("/");
    }
  }, [currentUser, navigate]);

  // Toast effect on showAlert change
  useEffect(() => {
    if (showAlert) {
      toast.success("Profile link is copied");
      setShowAlert(false);
    }
  }, [showAlert]);

  // Fetch initial profile details from API
  useEffect(() => {
    const fetchVisitorDetails = async () => {
      const user = getCurrentUser();
      if (!user) return;

      try {
        const res = await axios.get(`http://3lafin.runasp.net/api/visitors/${user.id}`);
        if (res.data) {
          const updated = {
            ...user,
            about: res.data.about || user.about || "",
            experience: res.data.experience || user.experience || "",
            skills: res.data.skills || user.skills || "",
            tourStyle: res.data.tourStyle || user.tourStyle || "",
            interests: res.data.interests || user.interests || ""
          };

          try {
            const socialRes = await axios.get(`http://3lafin.runasp.net/api/visitors/${user.id}/accounts`);
            if (socialRes.data && Array.isArray(socialRes.data)) {
              const facebook = socialRes.data.find(a => a.platform === 0 || a.platform === "Facebook")?.url || "";
              const twitter = socialRes.data.find(a => a.platform === 1 || a.platform === "Twitter")?.url || "";
              const instagram = socialRes.data.find(a => a.platform === 2 || a.platform === "Instagram")?.url || "";
              updated.socials = { facebook, twitter, instagram };
            }
          } catch (e) {
            console.warn("Failed to fetch social accounts:", e);
          }

          setCurrentUser(updated);
          setCurrentUserState(updated);
          window.dispatchEvent(new Event("storage"));
          window.dispatchEvent(new Event("userProfileUpdated"));
        }
      } catch (err) {
        console.warn("Failed to fetch visitor details from backend:", err);
      }
    };

    fetchVisitorDetails();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result;

        const user = getCurrentUser();
        if (user) {
          user.src = base64;

          localStorage.setItem("currentUser", JSON.stringify(user));

          const users = getUsers();
          const updatedUsers = users.map((u) =>
            u.email === user.email ? { ...u, src: base64 } : u
          );
          localStorage.setItem("users", JSON.stringify(updatedUsers));

          setCurrentUser(user);
          setCurrentUserState(user);
          setImageURL(base64);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenEdit = () => {
    setEditFields({
      about: currentUser?.about || "",
      experience: currentUser?.experience || "",
      skills: currentUser?.skills || "",
      tourStyle: currentUser?.tourStyle || "",
      interests: currentUser?.interests || "",
      facebook: currentUser?.socials?.facebook || "",
      twitter: currentUser?.socials?.twitter || "",
      instagram: currentUser?.socials?.instagram || ""
    });
    setShowEditModal(true);
  };

  const handleSaveProfile = async () => {
    if (!currentUser) return;

    const loadingToast = toast.loading("Saving profile details...");
    try {
      // 1. Update Profile Information
      try {
        await axios.put(`http://3lafin.runasp.net/api/visitors/${currentUser.id}`, {
          about: editFields.about || "Explorer Guide",
          experience: editFields.experience || "",
          skills: editFields.skills || "",
          tourStyle: editFields.tourStyle || "",
          interests: editFields.interests || ""
        });
      } catch (err) {
        console.warn("Backend PUT request failed:", err);
      }

      // 2. Add Social Accounts
      const platforms = [
        { id: 0, name: "Facebook", url: editFields.facebook },
        { id: 1, name: "Twitter", url: editFields.twitter },
        { id: 2, name: "Instagram", url: editFields.instagram }
      ];

      for (const p of platforms) {
        if (p.url.trim()) {
          try {
            await axios.post(`http://3lafin.runasp.net/api/visitors/${currentUser.id}/accounts`, {
              platform: p.id,
              url: p.url
            });
          } catch (err) {
            console.warn(`Failed to add social account ${p.name}:`, err);
          }
        }
      }

      // 3. Save locally
      const updatedUser = {
        ...currentUser,
        about: editFields.about,
        experience: editFields.experience,
        skills: editFields.skills,
        tourStyle: editFields.tourStyle,
        interests: editFields.interests,
        socials: {
          facebook: editFields.facebook,
          twitter: editFields.twitter,
          instagram: editFields.instagram
        }
      };

      setCurrentUser(updatedUser);
      setCurrentUserState(updatedUser);

      const users = getUsers();
      const updatedUsers = users.map((u) =>
        u.email === currentUser.email ? updatedUser : u
      );
      localStorage.setItem("users", JSON.stringify(updatedUsers));

      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new Event("userProfileUpdated"));

      toast.dismiss(loadingToast);
      toast.success("Profile saved successfully!");
      setShowEditModal(false);
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Failed to update profile.");
    }
  };

  const socials = currentUser?.socials || { facebook: "", twitter: "", instagram: "" };

  return (
    <div className="text-center p-3 prof-card position-relative">
      <div className="mx-auto py-3">
        {currentUser?.src ? (
          <img src={currentUser.src} alt={name} className="rounded-circle" />
        ) : (
          <div
            className="rounded-circle bg-secondary"
            style={{ width: "100px", height: "100px" }}
          ></div>
        )}
      </div>
      <h5 className="my-3">
        {currentUser?.email ? currentUser.email.split("@")[0] : ""}
      </h5>

      <div className="d-flex justify-content-center align-items-center">
        <img src={star} alt="star" />
        <span>4.9</span>
        <span className="text-muted">(256 reviews)</span>
      </div>

      <div className="d-flex justify-content-center gap-2 my-5 flex-wrap">
        <button
          className="btn-log px-3 py-2 text-white"
          onClick={() => {
            const confirmLogout = window.confirm("Are you sure to log out?");
            if (confirmLogout) {
              handleLogout();
            }
          }}
        >
          Log Out
        </button>
        <button type="button" className="btn btn-light" onClick={handleShare}>
          <img src={share} alt="share" width="20" />
        </button>
        <button 
          type="button" 
          className="btn btn-primary px-3 text-white" 
          onClick={handleOpenEdit}
          style={{ background: "#3fafc6", border: "none" }}
        >
          Edit Profile
        </button>

        <div
          style={{
            position: "relative",
            display: "inline-block",
          }}
        >
          <button
            className="btn btn-light"
            style={{ cursor: "default", position: "relative" }}
          >
            Update Image
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                cursor: "default",
                opacity: 0,
              }}
            />
          </button>
        </div>
      </div>

      <div className="d-flex justify-content-center gap-3 mb-5">
        <a
          href={socials.facebook || "https://www.facebook.com"}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-light"
        >
          <img src={face} alt="facebook" width="20" />
        </a>

        <a
          href={socials.twitter || "https://www.twitter.com"}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-light"
        >
          <img src={twit} alt="twitter" width="20" />
        </a>

        <a
          href={socials.instagram || "https://www.instagram.com"}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-light"
        >
          <img src={insta} alt="instagram" width="20" />
        </a>
      </div>

      <p className="text-muted fs-7">{currentUser?.about || description}</p>

      {/* Edit Profile Glassmorphic Custom Modal */}
      {showEditModal && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.4)",
          backdropFilter: "blur(6px)",
          zIndex: 10001,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px"
        }}>
          <div style={{
            background: "rgba(255, 255, 255, 0.95)",
            borderRadius: "24px",
            boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
            width: "100%",
            maxWidth: "500px",
            maxHeight: "85vh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.4)",
            textAlign: "left"
          }}>
            {/* Modal Header */}
            <div className="d-flex justify-content-between align-items-center p-4 border-bottom">
              <h5 className="m-0" style={{ fontWeight: 700, fontFamily: "Poppins", color: "#23262f" }}>Edit Profile Details</h5>
              <button 
                onClick={() => setShowEditModal(false)}
                style={{ background: "transparent", border: "none", fontSize: "1.2rem", color: "#777e90", cursor: "pointer" }}
              >✕</button>
            </div>
            {/* Modal Body */}
            <div className="p-4" style={{ overflowY: "auto", flex: 1 }}>
              <div className="mb-3">
                <label className="form-label text-muted fs-7" style={{ fontWeight: 600 }}>Bio / About</label>
                <textarea 
                  className="form-control"
                  rows="3"
                  value={editFields.about}
                  onChange={(e) => setEditFields({ ...editFields, about: e.target.value })}
                  placeholder="Tell travelers about yourself..."
                />
              </div>
              <div className="mb-3">
                <label className="form-label text-muted fs-7" style={{ fontWeight: 600 }}>Background & Experience</label>
                <input 
                  type="text"
                  className="form-control"
                  value={editFields.experience}
                  onChange={(e) => setEditFields({ ...editFields, experience: e.target.value })}
                  placeholder="e.g. Tour Guide since 2021 / Tourism Degree"
                />
              </div>
              <div className="mb-3">
                <label className="form-label text-muted fs-7" style={{ fontWeight: 600 }}>Specialization & Skills</label>
                <input 
                  type="text"
                  className="form-control"
                  value={editFields.skills}
                  onChange={(e) => setEditFields({ ...editFields, skills: e.target.value })}
                  placeholder="e.g. Historical sites, English, Spanish"
                />
              </div>
              <div className="mb-3">
                <label className="form-label text-muted fs-7" style={{ fontWeight: 600 }}>Tour Style</label>
                <input 
                  type="text"
                  className="form-control"
                  value={editFields.tourStyle}
                  onChange={(e) => setEditFields({ ...editFields, tourStyle: e.target.value })}
                  placeholder="e.g. Interactive facts, historical stories"
                />
              </div>
              <div className="mb-3">
                <label className="form-label text-muted fs-7" style={{ fontWeight: 600 }}>Personal Interests</label>
                <input 
                  type="text"
                  className="form-control"
                  value={editFields.interests}
                  onChange={(e) => setEditFields({ ...editFields, interests: e.target.value })}
                  placeholder="e.g. Books, Hiking, Cultural food"
                />
              </div>
              <hr />
              <h6 className="mb-3" style={{ fontWeight: 700, color: "#23262f" }}>Social Media Links</h6>
              <div className="mb-3">
                <label className="form-label text-muted fs-7" style={{ fontWeight: 600 }}>Facebook Link</label>
                <input 
                  type="text"
                  className="form-control"
                  value={editFields.facebook}
                  onChange={(e) => setEditFields({ ...editFields, facebook: e.target.value })}
                  placeholder="https://facebook.com/username"
                />
              </div>
              <div className="mb-3">
                <label className="form-label text-muted fs-7" style={{ fontWeight: 600 }}>Twitter Link</label>
                <input 
                  type="text"
                  className="form-control"
                  value={editFields.twitter}
                  onChange={(e) => setEditFields({ ...editFields, twitter: e.target.value })}
                  placeholder="https://twitter.com/username"
                />
              </div>
              <div className="mb-3">
                <label className="form-label text-muted fs-7" style={{ fontWeight: 600 }}>Instagram Link</label>
                <input 
                  type="text"
                  className="form-control"
                  value={editFields.instagram}
                  onChange={(e) => setEditFields({ ...editFields, instagram: e.target.value })}
                  placeholder="https://instagram.com/username"
                />
              </div>
            </div>
            {/* Modal Footer */}
            <div className="p-4 border-top d-flex gap-2 justify-content-end">
              <button 
                onClick={() => setShowEditModal(false)}
                className="btn btn-light px-4"
                style={{ borderRadius: "90px" }}
              >Cancel</button>
              <button 
                onClick={handleSaveProfile}
                className="btn btn-primary px-4 text-white"
                style={{ background: "#3fafc6", border: "none", borderRadius: "90px" }}
              >Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfileCard;
