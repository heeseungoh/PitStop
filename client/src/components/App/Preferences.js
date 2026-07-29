import * as React from 'react';
import { useState } from 'react';
import PreferenceSelect from './PreferenceSelect';

const Preferences = ({goToHome}) => {
    const handleSavePreferences = (selectedPrefs) => {
        console.log("Saved preferences:", selectedPrefs);
    };
    const prefOptions = ["Food and Drink", "Nature Spots", "Landmarks", "Museums", "Hikes"];

    return (
        <PreferenceSelect
      prefOptions={prefOptions}
      onSave={handleSavePreferences}
      goToHome={goToHome}
    />
    );
}

export default Preferences;