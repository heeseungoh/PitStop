import { render, screen, fireEvent } from "@testing-library/react"
import "@testing-library/jest-dom"
import LoginPage from "./LoginPage"
import { FirebaseContext } from "../Firebase"

const mockGoToRegister = jest.fn()
const mockGoToHome = jest.fn()
const mockSignIn = jest.fn()

const renderComponent = () => {
  render(
    <FirebaseContext.Provider
      value={{ doSignInWithEmailAndPassword: mockSignIn }}
    >
      <LoginPage
        goToRegister={mockGoToRegister}
        goToHome={mockGoToHome}
      />
    </FirebaseContext.Provider>
  )
}

describe("LoginPage Component", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test("renders page title, text, and inputs", () => {
    renderComponent()

    expect(
      screen.getByRole("heading", { name: /welcome back/i })
    ).toBeInTheDocument()

    expect(
      screen.getByText(/log in to continue your journey/i)
    ).toBeInTheDocument()

    expect(screen.getByPlaceholderText("you@example.com")).toBeInTheDocument()
    expect(screen.getByPlaceholderText("Enter password")).toBeInTheDocument()

    expect(
      screen.getByRole("button", { name: /^log in$/i })
    ).toBeInTheDocument()
  })

  test("calls navigation functions when buttons are clicked", () => {
    renderComponent()

    fireEvent.click(
      screen.getByRole("button", { name: /create an account/i })
    )
    expect(mockGoToRegister).toHaveBeenCalled()

    fireEvent.click(
      screen.getByRole("button", { name: /return to home page/i })
    )
    expect(mockGoToHome).toHaveBeenCalled()
  })

  test("shows error when email and password are empty", async () => {
    renderComponent()

    fireEvent.click(
      screen.getByRole("button", { name: /^log in$/i })
    )

    expect(
      await screen.findByText("Please enter your email and password.")
    ).toBeInTheDocument()
  })
})