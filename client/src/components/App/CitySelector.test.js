import { render, screen, fireEvent } from "@testing-library/react"
import "@testing-library/jest-dom"
import CitySelector from "./CitySelector"

const mockSetSelectedCity = jest.fn()
const mockCities = ["Toronto", "Waterloo", "Ottawa"]

describe("CitySelector Component", () => {

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test("renders all city options", () => {
    render(
      <CitySelector
        cities={mockCities}
        selectedCity="Toronto"
        setSelectedCity={mockSetSelectedCity}
      />
    )

    expect(screen.getByText("Toronto")).toBeInTheDocument()
    expect(screen.getByText("Waterloo")).toBeInTheDocument()
    expect(screen.getByText("Ottawa")).toBeInTheDocument()
  })

  test("shows selected city correctly", () => {
    render(
      <CitySelector
        cities={mockCities}
        selectedCity="Waterloo"
        setSelectedCity={mockSetSelectedCity}
      />
    )

    const select = screen.getByRole("combobox")
    expect(select.value).toBe("Waterloo")
  })

  test("calls setSelectedCity when a new city is selected", () => {
    render(
      <CitySelector
        cities={mockCities}
        selectedCity="Toronto"
        setSelectedCity={mockSetSelectedCity}
      />
    )

    const select = screen.getByRole("combobox")

    fireEvent.change(select, { target: { value: "Ottawa" } })

    expect(mockSetSelectedCity).toHaveBeenCalledWith("Ottawa")
  })

})