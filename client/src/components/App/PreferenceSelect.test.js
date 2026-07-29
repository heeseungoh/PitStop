import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";

import PreferenceSelect from './PreferenceSelect';
import Preferences from "./Preferences";

describe("Preference Selection", () => {
    const preferenceList = ['Cafes', 'Nature Spots', 'Landmarks']
    const emptyList = []

    test("shows preference list", () => {
        render(<PreferenceSelect prefOptions={preferenceList}/>);
        preferenceList.forEach((pref) => {
            expect(screen.getByRole("button", { name: new RegExp(pref, "i") })).toBeInTheDocument();
        });
    });

    test("clicking on a preference marks it selected", async () => {
        render(<PreferenceSelect prefOptions={preferenceList}/>);
        const cafesButton = screen.getByRole("button", { name: /Cafes/i });
        expect(cafesButton).not.toHaveClass("selected");
        await userEvent.click(cafesButton);
        expect(cafesButton).toHaveClass("selected");
        
    });

    test("clicking Save saves to list with selected preferences and gives confirmation message", async () => {
        const onSave = jest.fn();
        render(<PreferenceSelect prefOptions={preferenceList} onSave={onSave} />); //added onSave prop
        await userEvent.click(screen.getByRole("button", { name: /Cafes/i })); 
        await userEvent.click(screen.getByRole("button", { name: /Save/i }));
        expect(onSave).toHaveBeenCalledWith(["Cafes"]);
        expect(screen.getByText(/Saved Pref/)).toBeInTheDocument();
        const matches = screen.getAllByText(/Cafes/i);
        expect(matches).toHaveLength(2);
    });

    test("clicking save without selecting preferences", async () => {
        render(<PreferenceSelect prefOptions={preferenceList} />);
        await userEvent.click(screen.getByRole("button", { name: /Save/i })); 
        expect(screen.getByText("Please select at least one preference.")).toBeInTheDocument();
    });

    test("fail message if preferences fail to load", () => {     
        render(<PreferenceSelect prefOptions={emptyList}/>);
        expect(screen.getByText(/Failed to fetch preference list/i)).toBeInTheDocument();   
    });

    //test("editing and saving preferences", async () => {
    //    const onSave = jest.fn();
    //    render(<PreferenceSelect prefOptions={preferenceList} onSave={onSave} />);
    //})

});