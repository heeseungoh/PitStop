import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import "@testing-library/jest-dom"
import VibeSelect from "./VibeSelect"

const mockGoToHome = jest.fn()
const mockVibeOptions = ["Chill", "Adventure", "Romantic"]

describe("VibeSelect Component", () => {
  beforeEach(() => {
    jest.clearAllMocks()

    Storage.prototype.getItem = jest.fn(() => "1")

    global.fetch = jest.fn((url, options) => {
      if (url === "/api/vibes/1" && !options) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ selected_vibe: [] })
        })
      }

      if (url === "/api/vibes" && options?.method === "POST") {
        return Promise.resolve({
          ok: true,
          json: async () => ({ success: true })
        })
      }

      return Promise.resolve({
        ok: true,
        json: async () => ({})
      })
    })
  })

  test("renders heading and vibe options", async () => {
    render(<VibeSelect vibeOptions={mockVibeOptions} goToHome={mockGoToHome} />)

    // ✅ wait for useEffect to finish
    await screen.findByRole("heading", {
      name: /what vibe are you going for/i
    })

    expect(screen.getByText("Chill")).toBeInTheDocument()
    expect(screen.getByText("Adventure")).toBeInTheDocument()
    expect(screen.getByText("Romantic")).toBeInTheDocument()
  })

  test("selects a vibe when clicked", async () => {
    render(<VibeSelect vibeOptions={mockVibeOptions} goToHome={mockGoToHome} />)

    await screen.findByText("Chill") // wait for load

    const chillButton = screen.getByRole("button", { name: /chill/i })
    fireEvent.click(chillButton)

    expect(chillButton.className).toMatch(/selected/)
  })

  test("saves vibe and calls goToHome", async () => {
    render(<VibeSelect vibeOptions={mockVibeOptions} goToHome={mockGoToHome} />)

    await screen.findByText("Adventure") // wait for load

    fireEvent.click(screen.getByRole("button", { name: /adventure/i }))
    fireEvent.click(screen.getByRole("button", { name: /^save$/i }))

    await waitFor(() => {
      expect(mockGoToHome).toHaveBeenCalled()
    })
  })
})