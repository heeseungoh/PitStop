import * as React from 'react';
import { useState, useEffect } from 'react';

const PreferenceSelect = ({ goToHome, prefOptions, onSave, firstTime = false }) => {
    const [selected, setSelected] = useState([]);
    const [error, setError] = useState();
    const [savedPrefs, setSavedPrefs] = useState([]);
    const [justSaved, setJustSaved] = useState(false);

    useEffect(() => {
        const loadExistingPreferences = async () => {
            try {
                const user_id = localStorage.getItem("user_id");
                if (!user_id) return;

                const response = await fetch(`/api/preferences/${user_id}`);
                if (response.ok) {
                    const data = await response.json();
                    let existingPrefs = data.preference_list || [];
                    if (typeof existingPrefs === "string") {
                        try { existingPrefs = JSON.parse(existingPrefs); } catch (_) { existingPrefs = []; }
                    }

                    existingPrefs = existingPrefs.map((item) =>
                        item === "Cafes" ? "Food and Drink" : item
                    );

                    setSavedPrefs(existingPrefs);
                    setSelected(existingPrefs);
                }
            } catch (err) {
                console.error("Error loading existing preferences:", err);
            }
        };

        loadExistingPreferences();
    }, [firstTime]);

    const handleClick = (pref) => {
        setJustSaved(false);
        if (selected.includes(pref)) {
            setSelected(selected.filter(item => item !== pref));
        } else {
            setSelected([...selected, pref]);
        }
    };

    const handleSave = async () => {
        if (selected.length === 0) {
            setError("Please select at least one preference.");
            return;
        }

        try {
            const user_id = localStorage.getItem("user_id");

            if (!user_id) {
                onSave(selected);
                setSavedPrefs([...selected]);
                setError("");
                setJustSaved(true);
                return;
            }

            const response = await fetch("/api/preferences", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    user_id: parseInt(user_id),
                    preference_list: selected,
                }),
            });

            if (!response.ok) throw new Error("Failed to save preferences");

            const data = await response.json();
            console.log("Saved successfully:", data);

            onSave(selected);
            setSavedPrefs([...selected]);

            window.dispatchEvent(new CustomEvent("preferencesUpdated", { detail: selected }));

            setError("");
            setJustSaved(true);

        } catch (err) {
            console.error("Error saving preferences:", err);
            setError("Error saving preferences. Please try again.");
        }
    };

    return (
        <div className='flex flex-col justify-center items-center w-screen h-screen p-20 bg-slate-100'>
            <div className='flex flex-col gap-8 justify-center p-8 bg-white rounded-xl shadow-lg'>

                <button
                    onClick={goToHome}
                    className='flex gap-2 rounded-full bg-slate-100/50 px-4 py-2 hover:scale-105 hover:bg-slate-300'>
                    <p>Go Home</p>
                </button>

                <h3 className='font-bold text-lg'>Select your preferences.</h3>

                {(!prefOptions || prefOptions.length === 0) && (
                    <p>Failed to fetch preference list</p>
                )}

                <div className='grid grid-cols-2 md:grid-cols-3 gap-4'>
                    {prefOptions.map((pref) => (
                        <button
                            key={pref}
                            onClick={() => handleClick(pref)}
                            className={`px-8 py-4 rounded-xl shadow-md
                                ${selected.includes(pref) ? "selected outline outline-3 outline-purple-500" : ""}`}>
                            <p>{pref}</p>
                        </button>
                    ))}
                </div>

                {error && <p>{error}</p>}

                {justSaved ? (
                    <div className="px-4 py-2 bg-green-100 text-green-700 font-bold rounded-xl text-center">
                        Saved ✓
                    </div>
                ) : (
                    <button
                        data-cy="save-preferences"
                        className="px-4 py-2 bg-green-400 rounded-xl font-bold hover:bg-green-500 transition duration-200"
                        onClick={handleSave}
                    >
                        Save
                    </button>
                )}

                {savedPrefs.length > 0 && (
                    <ul>
                        {savedPrefs.map((pref) => (
                            <li key={pref}>{pref}</li>
                        ))}
                    </ul>
                )}

            </div>
        </div>
    );
};

export default PreferenceSelect;
