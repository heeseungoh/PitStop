import { render, screen, fireEvent } from "@testing-library/react"
import "@testing-library/jest-dom"
import RegisterPage from "./RegisterPage"
import { FirebaseContext } from "../Firebase"

const mockGoToLogin = jest.fn()
const mockGoToHome = jest.fn()
const mockCreateUser = jest.fn()

const renderComponent = () => {
  render(
    <FirebaseContext.Provider
      value={{ doCreateUserWithEmailAndPassword: mockCreateUser }}
    >
      <RegisterPage
        goToLogin={mockGoToLogin}
        goToHome={mockGoToHome}
      />
    </FirebaseContext.Provider>
  )
}

describe("RegisterPage Component", () => {

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test("renders page title and description", () => {
    renderComponent()

    expect(
      screen.getByRole("heading", { name: /create account/i })
    ).toBeInTheDocument()

    expect(
      screen.getByText(/make an account to save your trips/i)
    ).toBeInTheDocument()
  })

  test("renders input fields", () => {
    renderComponent()

    expect(screen.getByPlaceholderText("you@example.com")).toBeInTheDocument()
    expect(screen.getByPlaceholderText("Create a password")).toBeInTheDocument()
    expect(screen.getByPlaceholderText("Re-enter password")).toBeInTheDocument()
  })

  test("calls goToLogin when login button is clicked", () => {
    renderComponent()

    fireEvent.click(
      screen.getByRole("button", { name: /already have an account\? log in/i })
    )

    expect(mockGoToLogin).toHaveBeenCalled()
  })

  test("calls goToHome when home button is clicked", () => {
    renderComponent()

    fireEvent.click(
      screen.getByRole("button", { name: /return to home page/i })
    )

    expect(mockGoToHome).toHaveBeenCalled()
  })

  test("shows error when fields are empty", async () => {
    renderComponent()

    fireEvent.click(
      screen.getByRole("button", { name: /create account/i })
    )

    expect(
      await screen.findByText("Please fill out all fields.")
    ).toBeInTheDocument()
  })

})