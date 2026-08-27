import { useEffect, useState } from "react";
import { useLocation } from "../../Context/UserContext.jsx";
import Restaurant from "./Restaurant";
import axios from "axios";
import toast from "react-hot-toast";
import Style from "./Restaurant.module.css";
import categoriesData from "../categoriessec/categorisedata.jsx";
import { useParams } from "react-router-dom";
import CardDDetailes from "../CardDetails/CardDDetailes.jsx";
import { motion, AnimatePresence } from "framer-motion";

const GEOAPIFY_KEY = "1aba76b022024730abfcd18e5a1df166";
const UNSPLASH_ACCESS_KEY = "3BWQ42HBNbBOe4Ts9vX85aZ7aicVZQXmBPBbUHV7ebQ";
const fallbackData = {
  name: "Fallback Restaurant",
  location: "Unknown Location",
  rating: 4.5,
  visitors: "200+",
  image: "/background.png",
};

// Haversine formula to calculate distance in km
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function RestaurantPage() {
  const { id } = useParams();
  const category = categoriesData.find((cat) => String(cat.id) === id) || {
    title: id === "1" || id === 1 ? "Restaurants" : id === "2" || id === 2 ? "Hotels" : "Places",
    description: "Explore top-rated places near you.",
    geoCategory: id === "1" || id === 1 ? "catering.restaurant" : "catering.hotel"
  };
  const { title, description, geoCategory } = category;

  const [restaurants, setRestaurants] = useState([]);
  const [originalRestaurants, setOriginalRestaurants] = useState([]);
  const [visibleCards, setVisibleCards] = useState(12);
  const [filter, setFilter] = useState("Default");
  const [loading, setLoading] = useState(false);

  const { location } = useLocation();

  useEffect(() => {
    setRestaurants([]);
    setOriginalRestaurants([]);

    const fetchRestaurants = async () => {
      if (!location && !localStorage.getItem("lastLocation")) {
        toast.error("Please select a location first.");
        return;
      }

      setLoading(true);

      try {
        let backendPlaces = [];
        let geoResults = [];

        // 1. Fetch from Swagger backend if category matches
        try {
          const catNum = id === "restaurant" ? 1 : id === "hotel" || id === "cafe" ? 2 : parseInt(id);
          const backendRes = await axios.get("http://3lafin.runasp.net/api/places", {
            params: {
              CategoryId: isNaN(catNum) ? 999 : catNum, // Avoid query defaulting if page has non-numeric category id
              UserLat: location.lat,
              UserLon: location.lon
            }
          });
          if (backendRes.data && Array.isArray(backendRes.data)) {
            backendPlaces = backendRes.data;
          }
        } catch (e) {
          console.warn("Backend places fetch failed:", e);
        }

        // 2. Fetch from Geoapify for local places
        try {
          const geoRes = await axios.get(
            `https://api.geoapify.com/v2/places?categories=${geoCategory}&filter=circle:${location.lon},${location.lat},30000&limit=24&apiKey=${GEOAPIFY_KEY}`
          );
          if (geoRes.data && geoRes.data.features) {
            geoResults = geoRes.data.features;
          }
        } catch (error) {
          console.error("Error fetching data from Geoapify:", error);
        }

        // 3. Map backend results
        const mappedBackend = await Promise.all(
          backendPlaces.map(async (place) => {
            const distance = getDistanceFromLatLonInKm(
              location.lat,
              location.lon,
              place.latitude || location.lat,
              place.longitude || location.lon
            ).toFixed(2);

            const query = `${place.name} travel`;
            let image = place.mainImageUrl || "/background.png";

            if (!place.mainImageUrl) {
              try {
                const imgRes = await axios.get(
                  `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
                    query
                  )}&per_page=5&client_id=${UNSPLASH_ACCESS_KEY}`
                );
                const imgResults = imgRes.data.results;
                if (imgResults.length > 0) {
                  const randomIndex = Math.floor(Math.random() * imgResults.length);
                  image = imgResults[randomIndex]?.urls?.small || "/background.png";
                }
              } catch (err) {
                console.warn("Unsplash fetch failed for place image.");
              }
            }

            return {
              name: place.name || "Unnamed Place",
              location: `${distance} km away (Featured)`,
              distance: parseFloat(distance),
              rating: place.rate || parseFloat((Math.random() * 2 + 3).toFixed(1)),
              visitors: place.totalReviews || Math.floor(Math.random() * 1000) + 100,
              image,
              category,
              address: place.description || "Featured destination details",
              city: "Featured",
              state: "",
              country: "",
              postcode: "",
              coordinates: { lat: place.latitude || location.lat, lon: place.longitude || location.lon },
            };
          })
        );

        // 4. Map Geoapify results
        const mappedGeo = await Promise.all(
          geoResults.map(async (place) => {
            const name = place.properties.name || "Unnamed Place";
            const city = place.properties.city || "";
            const address = place.properties.address_line1 || "No address";
            const country = place.properties.country || "";
            const postcode = place.properties.postcode || "";
            const state = place.properties.state || "";

            const restLat = place.geometry.coordinates[1];
            const restLon = place.geometry.coordinates[0];

            const distance = getDistanceFromLatLonInKm(
              location.lat,
              location.lon,
              restLat,
              restLon
            ).toFixed(2);

            const randomWords = ["view", "landscape", "scenery", "explore"];
            const randomWord = randomWords[Math.floor(Math.random() * randomWords.length)];
            const query = `${city} ${title} ${randomWord}`;

            let image = "/background.png";

            try {
              const imgRes = await axios.get(
                `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
                  query
                )}&per_page=5&client_id=${UNSPLASH_ACCESS_KEY}`
              );

              const imgResults = imgRes.data.results;
              if (imgResults.length > 0) {
                const randomIndex = Math.floor(Math.random() * imgResults.length);
                const imgData = imgResults[randomIndex];
                image = imgData?.urls?.small || "/background.png";
              }
            } catch (err) {
              console.warn("Unsplash fetch failed, using fallback.");
            }

            return {
              name,
              location: `${distance} km away`,
              distance: parseFloat(distance),
              rating: parseFloat((Math.random() * 2 + 3).toFixed(1)),
              visitors: Math.floor(Math.random() * 1000) + 100,
              image,
              category,
              address,
              city,
              state,
              country,
              postcode,
              coordinates: { lat: restLat, lon: restLon },
            };
          })
        );

        // 5. Merge lists (featured backend places first)
        const finalData = [...mappedBackend, ...mappedGeo];

        const outputData =
          finalData.length === 0
            ? new Array(24).fill(null).map(() => fallbackData)
            : finalData;

        setRestaurants(outputData);
        setOriginalRestaurants(outputData);
        setFilter("Default");
      } catch (error) {
        console.error("Error fetching data:", error);
        const fallback = new Array(24).fill(null).map(() => fallbackData);
        setRestaurants(fallback);
        setOriginalRestaurants(fallback);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, [location, id]);

  const sortRestaurants = (type) => {
    setFilter(type);

    switch (type) {
      case "Popular":
        setRestaurants(
          [...restaurants].sort((a, b) => b.visitors - a.visitors)
        );
        break;
      case "Nearest":
        setRestaurants(
          [...restaurants].sort((a, b) => a.distance - b.distance)
        );
        break;
      case "Best":
        setRestaurants([...restaurants].sort((a, b) => b.rating - a.rating));
        break;
      default:
        setRestaurants([...originalRestaurants]);
        break;
    }
  };

  const showAll = () => setVisibleCards(restaurants.length);
  const showLess = () => setVisibleCards(12);

  const [showCard, setShowCard] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

  return (
    <div className={`${Style.RestPage} d-flex flex-column`}>
      <div className="d-flex align-items-center flex-column text-center px-2">
        <h1 className={`${Style.title} mb-3`}>{title}</h1>
        <p className={`${Style.description}`}>{description}</p>
      </div>

      <div className="container py-4">
        <div className={`${Style.filterBtnContainer} justify-content-center`}>
          {["Default", "Popular", "Nearest", "Best"].map((type) => (
            <button
              key={type}
              className={`${Style.filterBtn} ${
                filter === type ? Style.active : ""
              }`}
              onClick={() => sortRestaurants(type)}
            >
              {type}
            </button>
          ))}
        </div>

        <div
          className={`${Style.cardsWrapper} d-flex flex-wrap justify-content-center gap-4`}
        >
          {loading && (
            <div className={Style.loadingOverlay}>
              <div className={Style.loadingSpinner} />
            </div>
          )}
          {!loading &&
            restaurants.slice(0, visibleCards).map((rest, index) => (
              <div
                key={index}
                onClick={() => {
                  console.log(rest);
                  setSelectedRestaurant(rest);
                  setShowCard(true);
                }}
                style={{ cursor: "pointer" }}
              >
                <Restaurant {...rest} />
              </div>
            ))}
        </div>
        <AnimatePresence>
          {showCard && (
            <CardDDetailes
              data={selectedRestaurant}
              onClose={() => setShowCard(false)}
            />
          )}
        </AnimatePresence>
      </div>

      <div className="d-flex justify-content-center align-items-center mt-4">
        {visibleCards < restaurants.length ? (
          <button className={Style.ShowMoreButton} onClick={showAll}>
            Show All
          </button>
        ) : (
          <button className={Style.ShowMoreButton} onClick={showLess}>
            Show Less
          </button>
        )}
      </div>
    </div>
  );
}
