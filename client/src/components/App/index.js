import React, { useState, useContext, useEffect } from "react";
import { FirebaseContext } from "./Firebase";
import Navigation from "./Navigation/Navigation";
import LoginPage from "./Login/LoginPage";
import RegisterPage from "./Login/RegisterPage";
import LandingPage from "./LandingPage";
import Preferences from "./Preferences";
import CreateItinerary from "./CreateItinerary";
import ExplorePOIs from "./ExplorePOIs";

function App() {
  const firebase = useContext(FirebaseContext);
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("home");

  useEffect(() => {
    const unsubscribe = firebase.auth.onAuthStateChanged((authUser) => {
      setUser(authUser);
    });

    return () => unsubscribe();
  }, [firebase]);

  const handleLogout = () => {
    firebase.doSignOut();
    localStorage.removeItem("user_id");
    localStorage.removeItem("firebase_uid");
    localStorage.removeItem("email");
    setPage("home");
  };

  return (
    <div>
      {page === "home" ? (
        <LandingPage
          goToPreferences={() => setPage("preferences")}
          goToItinerary={() => setPage("itinerary")}
          goToLogin={() => setPage("login")}
          goToNavigation={() => setPage("navigation")}
          goToDiscover={() => setPage("discover")}
          user={user}
          handleLogout={handleLogout}
        />
      ) : page === "discover" ? (
        <ExplorePOIs
          goToHome={() => setPage("home")}
          goToNavigation={() => setPage("navigation")}
          user={user}
        />
      ) : page === "preferences" ? (
        <Preferences goToHome={() => setPage("home")} />
      ) : page === "itinerary" ? (
        <CreateItinerary goToHome={() => setPage("home")} />
      ) : page === "login" ? (
        <LoginPage
          goToRegister={() => setPage("register")}
          goToHome={() => setPage("home")}
        />
      ) : page === "register" ? (
        <RegisterPage
          goToLogin={() => setPage("login")}
          goToHome={() => setPage("home")}
        />
      ) : page === "navigation" ? (
        <Navigation setPage={setPage} />
      ) : null}
    </div>
  );
}

export default App;