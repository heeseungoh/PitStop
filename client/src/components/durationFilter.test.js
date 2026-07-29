import mockPOIs from "../data/mockPOIs"

describe("POI visit duration filtering", () => {

  test("POIs within duration range are returned", () => {
    const maxDuration = 60

    const filtered = mockPOIs.filter(
      (poi) => poi.visitDuration <= maxDuration
    )

    expect(filtered.every(poi => poi.visitDuration <= 60)).toBe(true)
  })


  test("POIs longer than selected duration are removed", () => {
    const maxDuration = 45

    const filtered = mockPOIs.filter(
      (poi) => poi.visitDuration <= maxDuration
    )

    expect(filtered.some(poi => poi.visitDuration > 45)).toBe(false)
  })


  test("empty result when no POIs match duration", () => {
    const maxDuration = 5

    const filtered = mockPOIs.filter(
      (poi) => poi.visitDuration <= maxDuration
    )

    expect(filtered.length).toBe(0)
  })

})