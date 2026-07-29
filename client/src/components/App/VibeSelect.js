import * as React from 'react';
import { useState, useEffect } from 'react';

const VibeSelect = ({ vibeOptions, goToHome }) => {
    const [selected, setSelected] = useState([]);
    const [error, setError] = useState();
    const [savedVibe, setSavedVibe] = useState();

    // Load existing user vibes on component mount
    useEffect(() => {
        const loadExistingVibe = async () => {
            try {
                const user_id = localStorage.getItem("user_id");
                if (!user_id) return;

                const response = await fetch(`/api/vibes/${user_id}`);
                if (response.ok) {
                    const data = await response.json();
                    let vibes = data.selected_vibe || [];
                    if (typeof vibes === "string") {
                        try { vibes = JSON.parse(vibes); } catch (_) {
                            vibes = vibes ? [vibes] : [];
                        }
                    }
                    if (!Array.isArray(vibes)) vibes = [];
                    setSavedVibe(vibes);
                    setSelected(vibes);
                }
            } catch (err) {
                console.error("Error loading existing vibe:", err);
            }
        };

        loadExistingVibe();
    }, []);

    const handleClick = (vibe) => {
        setSelected(prev =>
            prev.includes(vibe) ? prev.filter(v => v !== vibe) : [...prev, vibe]
        );
    };

    const handleRandom = () => {
        const count = Math.random() < 0.5 ? 1 : 2;
        const shuffled = [...vibeOptions].sort(() => Math.random() - 0.5);
        setSelected(shuffled.slice(0, count));
    };

    const handleSave = async () => {
        try {
            const user_id = localStorage.getItem("user_id");
            if (!user_id) {
                setError("User not logged in. Please log in first.");
                return;
            }

            const response = await fetch("/api/vibes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    user_id: parseInt(user_id),
                    selected_vibe: selected,
                }),
            });

            if (!response.ok) throw new Error("Failed to save vibe selection.");

            const data = await response.json();
            console.log("Saved vibes successfully:", data);

            setSavedVibe(selected);
            if (goToHome) goToHome();

        } catch (err) {
            console.error("Error saving vibe:", err);
            setError("Error saving vibe. Please try again.");
        }
    };

    const handleNext = async () => {
        setSelected([]);
        const user_id = localStorage.getItem("user_id");
        if (user_id) {
            try {
                await fetch("/api/vibes", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ user_id: parseInt(user_id), selected_vibe: [] }),
                });
            } catch (err) {
                console.error("Error clearing vibes:", err);
            }
        }
        setSavedVibe(null);
    };

    return (
        <>
            <div className='flex flex-col gap-8 justify-center p-8 bg-white rounded-xl shadow-lg'>
                <div className='flex flex-col gap-2'>
                    <h3 className='font-bold text-lg'>What vibe are you going for?</h3>
                    <p className='text-gray-400'>This helps set the tone of the trip and POIs along the way.</p>
                </div>
                {!vibeOptions || vibeOptions.length === 0 && (
                    <p>Failed to fetch Vibe list</p>
                )}
                <div className='grid grid-cols-2 md:grid-cols-3 gap-4'>
                    {vibeOptions.map((vibe) => (
                        <button
                            key={vibe}
                            onClick={() => handleClick(vibe)}
                            className={`${selected.includes(vibe) ? "selected outline outline-3 outline-purple-500" : "notSelected"} flex justify-center items-center p-4 rounded-xl bg-white shadow-md transition duration-200 hover:bg-purple-200 hover:scale-110`}>
                            <p>{vibe}</p>
                        </button>
                    ))}
                </div>
                <div className='flex flex-col justify-between items-center gap-4 w-full'>
                    <p className='text-slate-600'>Not sure what to pick?</p>
                    <button
                        onClick={handleRandom}
                        className='p-4 bg-white flex gap-4 justify-between items-center shadow-md rounded-xl transition duration-200 hover:bg-purple-200 hover:scale-110'
                    >
                        <img src={`/images/Dice.svg`} alt="Dice" className="w-9 h-9" />
                        <p>I'm feeling lucky!</p>
                    </button>
                </div>
                <div className='flex gap-4 w-full justify-between'>
                    <button className='w-full p-4 bg-slate-200 rounded-xl transition duration-200 hover:bg-slate-500 hover:text-white' onClick={handleNext}>
                        No particular vibe today
                    </button>
                    <button className='w-full px-4 py-2 transition duration-200 hover:bg-[#1B8F58] hover:text-white bg-[#52BF90] font-bold rounded-xl' onClick={handleSave}>
                        Save
                    </button>
                </div>
                {savedVibe && Array.isArray(savedVibe) && savedVibe.length > 0 && (
                    <div>
                        <p>Your vibes: {savedVibe.join(", ")}</p>
                    </div>
                )}
                {error && <p className="text-red-500 text-sm">{error}</p>}
            </div>
        </>
    );
}

export default VibeSelect;
