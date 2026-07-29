import { render, screen, fireEvent } from "@testing-library/react"
import "@testing-library/jest-dom"
import POICard from "./POICard"

const mockPOI = {
  id: 1,
  name: "CN Tower",
  city: "Toronto",
  neighborhood: "Downtown",
  rating: 4.7,
  category: "Adventure"
}

describe("POICard Component", () => {

  test("renders rating when available", () => {
    render(<POICard poi={mockPOI} explanation="Test explanation" />)

    expect(screen.getByText(/4.7/)).toBeInTheDocument()
  })

  test("hides rating when missing", () => {
    const poiWithoutRating = { ...mockPOI }
    delete poiWithoutRating.rating

    render(<POICard poi={poiWithoutRating} explanation="Test explanation" />)

    expect(screen.queryByText(/Rating:/)).not.toBeInTheDocument()
  })

  test("toggles details when clicking More info", () => {
    render(<POICard poi={mockPOI} explanation="Test explanation" />)

    const button = screen.getByRole("button", { name: /more info/i })
    fireEvent.click(button)

    expect(
      screen.getByText(/selected because it fits naturally/i)
    ).toBeInTheDocument()
  })

})