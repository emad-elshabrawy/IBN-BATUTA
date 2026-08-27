import { useEffect, useState } from "react";
import PublicGroupsPage from "./publicGroupsPage";
import publicGroupsData from "./PublicGroupsData";
import Nav from "../../Componets/Nav/Nav";
import Footer from "../../Componets/Footer/Footer";
import axios from "axios";

const PublicGroupFullPage = () => {
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);

    const fetchTrips = async () => {
      try {
        const res = await axios.get("http://3lafin.runasp.net/api/trips");
        const apiTrips = res.data;

        if (apiTrips && Array.isArray(apiTrips) && apiTrips.length > 0) {
          const mapped = apiTrips.map((trip, idx) => ({
            id: trip.tripId,
            name: trip.name || `Trip to Destination`,
            category: "Adventure",
            rating: trip.rate || 4.5,
            visitors: trip.membersCount || 10,
            adminPic: "/profile/deafult.jpg",
            adminName: "Guide",
            currentMembers: trip.currentMembers || 1,
            maxMembers: trip.maxMembers || 10,
            image: trip.imageUrl || publicGroupsData[idx % publicGroupsData.length].image,
          }));
          setGroups(mapped);
        } else {
          setGroups(publicGroupsData);
        }
      } catch (err) {
        console.error("Failed to fetch trips from API, falling back:", err);
        setGroups(publicGroupsData);
      }
    };

    fetchTrips();
  }, []);

  return (
    <div>
      <Nav />
      <PublicGroupsPage groups={groups} />
      <Footer />
    </div>
  );
};

export default PublicGroupFullPage;
