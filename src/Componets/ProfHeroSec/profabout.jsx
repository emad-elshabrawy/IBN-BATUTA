import { aboutData } from "./herodata";
import { useState, useEffect } from "react";
import { getCurrentUser } from "../Forms/Storage";

function ProfAboutCard() {
  const [currentUser, setCurrentUser] = useState(getCurrentUser());

  useEffect(() => {
    const handleStorageChange = () => {
      setCurrentUser(getCurrentUser());
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("userProfileUpdated", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("userProfileUpdated", handleStorageChange);
    };
  }, []);

  const defaultItem = aboutData[0];
  const name = currentUser?.email ? currentUser.email.split("@")[0] : "Explorer";
  const bio = currentUser?.about || defaultItem.description;
  const background = currentUser?.experience || defaultItem.background;
  const specialization = currentUser?.skills || defaultItem.specialization;
  const style = currentUser?.tourStyle || defaultItem.style;
  const interests = currentUser?.interests || defaultItem.interests;

  return (
    <div className="container my-4 about-prof">
      <div className="row justify-content-end">
        <div className="col-12 col-lg-6 about-card-prof">
          <div className="mb-4 p-4 ">
            <h3 className="mb-3">About {name}</h3>
            <p>{bio}</p>

            <table className="prof-table table-borderless mt-3">
              <tbody>
                {background && (
                  <tr>
                    <td>Background & Experience</td>
                    <th className="px-5">{background}</th>
                  </tr>
                )}
                {specialization && (
                  <tr>
                    <td>Specialization & Skills</td>
                    <th className="px-5">{specialization}</th>
                  </tr>
                )}
                {style && (
                  <tr>
                    <td>Tour Style</td>
                    <th className="px-5">{style}</th>
                  </tr>
                )}
                {interests && (
                  <tr>
                    <td>Personal Interests</td>
                    <th className="px-5">{interests}</th>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfAboutCard;
