import * as React from "react";
import VibeSelect from "./VibeSelect";

// Temporary vibe options for rendering
const testVibes = [
  "Cozy",
  "Adventurous",
  "Romantic",
  "Scenic",
  "Vibrant",
  "Vintage",
];

const LandingPage = ({
  goToPreferences,
  goToItinerary,
  goToLogin,
  goToNavigation,
  goToDiscover,
  user,
  handleLogout
}) => {
  return (
    <div className="h-screen w-screen flex flex-col gap-8 justify-center items-center bg-slate-100">
      <div className="p-4 w-screen max-w-[1000px] flex flex-col gap-4">
        <div className="flex justify-between items-center gap-2 bg-gradient-to-tl from-[#1D244F] to-[#10197B] shadow-lg p-8 rounded-2xl">
          <div className="flex flex-col items-start gap-3 text-white">
            <h1 className="font-bold text-5xl">Roadmap</h1>
            <h3>Keeping roadtrips random.</h3>
          </div>

          <button
            className="px-8 py-3 rounded-xl font-bold bg-blue-700 text-white transition duration-200 hover:bg-blue-900 hover:scale-105"
            onClick={user ? handleLogout : goToLogin}
          >
            {user ? "Log Out" : "Login"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col items-center relative overflow-hidden p-16 gap-8 rounded-xl shadow-lg">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-30"
              style={{ backgroundImage: "url('/images/map.png')" }}
            />
            <div className="absolute inset-0 bg-white/10" />

            <div className="relative z-10 gap-3 flex flex-col items-center h-full justify-center">
              <div className="flex justify-center">
                <button
                  className="font-bold bg-orange-500 px-8 py-3 rounded-lg transition duration-200 hover:bg-orange-600 hover:scale-110 text-white text-lg"
                  onClick={goToNavigation}
                >
                  Map!
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  className="bg-white shadow-md font-bold p-4 rounded-xl transition duration-200 hover:scale-110 hover:bg-blue-800 hover:text-white"
                  onClick={goToPreferences}
                >
                  My Preferences
                </button>

                <button
                  className="bg-white shadow-md font-bold p-4 rounded-xl transition duration-200 hover:scale-105 hover:bg-blue-800 hover:text-white"
                  onClick={goToItinerary}
                >
                  My Itineraries
                </button>

                <button
                  className="bg-white shadow-md font-bold p-4 rounded-xl transition duration-200 hover:scale-105 hover:bg-blue-800 hover:text-white col-span-2"
                  onClick={goToDiscover}
                >
                  Discovery Mode
                </button>
              </div>

              <p className="text-slate-400">Copyright Team 10, 2026</p>
            </div>
          </div>

          <VibeSelect vibeOptions={testVibes} />
        </div>
      </div>
    </div>
  );
};

export default LandingPage;