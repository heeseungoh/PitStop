import { render, screen, fireEvent } from "@testing-library/react"
import "@testing-library/jest-dom"
import CreateItinerary from "./CreateItinerary"

const mockGoToHome = jest.fn()

describe("CreateItinerary Component", () => {

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test("renders main title and buttons", () => {
    render(<CreateItinerary goToHome={mockGoToHome} />)

    expect(
      screen.getByRole("heading", { name: /create day itinerary/i })
    ).toBeInTheDocument()

    expect(
      screen.getByRole("button", { name: /my itineraries/i })
    ).toBeInTheDocument()

    expect(
      screen.getByRole("button", { name: /save itinerary/i })
    ).toBeInTheDocument()
  })

  test("calls goToHome when back button is clicked", () => {
    render(<CreateItinerary goToHome={mockGoToHome} />)

    fireEvent.click(
      screen.getByRole("button", { name: /back to homepage/i })
    )

    expect(mockGoToHome).toHaveBeenCalled()
  })

  test("shows error when trying to save without required fields", async () => {
    render(<CreateItinerary goToHome={mockGoToHome} />)

    fireEvent.click(
      screen.getByRole("button", { name: /save itinerary/i })
    )

    expect(
      await screen.findByText(/please log in to save itineraries/i)
    ).toBeInTheDocument()
  })

})