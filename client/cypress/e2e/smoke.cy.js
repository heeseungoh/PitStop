/// <reference types="cypress" />

describe("Smoke Test", () => {
  it("displays Roadmap on the landing page", () => {
    cy.visit("/");

    // Check that the main heading appears
    cy.contains("Roadmap", { timeout: 10000 }).should("be.visible");
  });
});