import { expect, test, type Locator, type Page } from '@playwright/test'

const PET_NAMES = ['Luna', 'Copito', 'Toby', 'Rocky', 'Michi', 'Canela'] as const
const FREE_LOT_LABEL = 'Lote libre'
const MOBILE_VIEWPORT = { width: 390, height: 844 }

type Point = { x: number; y: number }

function petLabel(page: Page, name: string): Locator {
  return page.getByText(name, { exact: true })
}

function freeLotLabels(page: Page): Locator {
  return page.getByText(FREE_LOT_LABEL, { exact: true })
}

function allLabels(page: Page): Locator[] {
  const pets = PET_NAMES.map((name) => petLabel(page, name))
  const freeLots = [0, 1, 2].map((index) => freeLotLabels(page).nth(index))
  return [...pets, ...freeLots]
}

async function centerOf(locator: Locator): Promise<Point> {
  const box = await locator.boundingBox()
  if (!box) throw new Error('Label has no bounding box on screen')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

async function centersOf(labels: Locator[]): Promise<Point[]> {
  return Promise.all(labels.map(centerOf))
}

async function distanceBetween(first: Locator, second: Locator): Promise<number> {
  const [a, b] = await Promise.all([centerOf(first), centerOf(second)])
  return Math.hypot(a.x - b.x, a.y - b.y)
}

async function isInsideViewport(page: Page, locator: Locator): Promise<boolean> {
  const box = await locator.boundingBox()
  const viewport = page.viewportSize()
  if (!box || !viewport) return false
  return (
    box.x >= 0 &&
    box.y >= 0 &&
    box.x + box.width <= viewport.width &&
    box.y + box.height <= viewport.height
  )
}

async function countInsideViewport(page: Page, labels: Locator[]): Promise<number> {
  const results = await Promise.all(labels.map((label) => isInsideViewport(page, label)))
  return results.filter(Boolean).length
}

async function openNeighborhood(page: Page): Promise<void> {
  await page.goto('/')
  await expect(petLabel(page, 'Luna')).toBeVisible()
  await expect(freeLotLabels(page)).toHaveCount(3)
}

function emptyGroundPoint(page: Page): Point {
  const viewport = page.viewportSize()
  if (!viewport) throw new Error('Viewport size is unknown')
  return { x: viewport.width * 0.5, y: viewport.height * 0.92 }
}

async function dragWithMouse(page: Page, from: Point, delta: Point): Promise<void> {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + delta.x, from.y + delta.y, { steps: 15 })
  await page.mouse.up()
}

async function dragWithFinger(page: Page, from: Point, delta: Point): Promise<void> {
  const session = await page.context().newCDPSession(page)
  const steps = 15
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: from.x, y: from.y }],
  })
  for (let step = 1; step <= steps; step++) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [
        { x: from.x + (delta.x * step) / steps, y: from.y + (delta.y * step) / steps },
      ],
    })
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await session.detach()
}

async function expectEveryLabelMovedAlong(
  labels: Locator[],
  before: Point[],
  delta: Point,
): Promise<void> {
  await expect
    .poll(async () => {
      const after = await centersOf(labels)
      return after.every((point, index) => {
        const moved = { x: point.x - before[index].x, y: point.y - before[index].y }
        return moved.x * Math.sign(delta.x) > Math.abs(delta.x) * 0.3 &&
          moved.y * Math.sign(delta.y) > Math.abs(delta.y) * 0.3
      })
    })
    .toBe(true)
}

test.describe('Issue #2: isometric voxel placeholder neighborhood', () => {
  test('AC1: the page shows the title "Barrio Peludo" and the subtitle "Arrastra para pasear"', async ({
    page,
  }) => {
    await page.goto('/')

    await expect(page.getByText('Barrio Peludo', { exact: true })).toBeVisible()
    await expect(page.getByText('Arrastra para pasear', { exact: true })).toBeVisible()
  })

  test('AC2: exactly six pet name labels and exactly three "Lote libre" labels are shown as HTML', async ({
    page,
  }) => {
    await page.goto('/')

    for (const name of PET_NAMES) {
      await expect(petLabel(page, name)).toHaveCount(1)
      await expect(petLabel(page, name)).toBeVisible()
    }
    await expect(freeLotLabels(page)).toHaveCount(3)
    for (const label of await freeLotLabels(page).all()) {
      await expect(label).toBeVisible()
    }
  })

  test('AC3: "Acercar" spreads Luna and Canela apart on screen and "Alejar" brings them closer', async ({
    page,
  }) => {
    await openNeighborhood(page)
    const luna = petLabel(page, 'Luna')
    const canela = petLabel(page, 'Canela')
    const zoomIn = page.getByRole('button', { name: 'Acercar' })
    const zoomOut = page.getByRole('button', { name: 'Alejar' })
    await expect(zoomIn).toBeVisible()
    await expect(zoomOut).toBeVisible()

    const initialDistance = await distanceBetween(luna, canela)
    await zoomIn.click()
    await expect.poll(() => distanceBetween(luna, canela)).toBeGreaterThan(initialDistance)

    const zoomedInDistance = await distanceBetween(luna, canela)
    await zoomOut.click()
    await expect.poll(() => distanceBetween(luna, canela)).toBeLessThan(zoomedInDistance)
  })

  test('AC4: after pressing "Alejar" 20 times all nine labels stay inside the window', async ({
    page,
  }) => {
    await openNeighborhood(page)
    const zoomOut = page.getByRole('button', { name: 'Alejar' })

    for (let press = 0; press < 20; press++) {
      await zoomOut.click()
    }

    const labels = allLabels(page)
    await expect.poll(() => countInsideViewport(page, labels)).toBe(9)
    for (const label of labels) {
      await expect(label).toBeVisible()
    }
  })

  test('AC5: dragging the scene with the mouse moves every label in the drag direction', async ({
    page,
  }) => {
    await openNeighborhood(page)
    const labels = allLabels(page)
    const before = await centersOf(labels)
    const delta = { x: 120, y: 60 }

    await dragWithMouse(page, emptyGroundPoint(page), delta)

    await expectEveryLabelMovedAlong(labels, before, delta)
  })

  test('AC5: panning is bounded so the neighborhood never leaves the view entirely', async ({
    page,
  }) => {
    await openNeighborhood(page)
    const labels = allLabels(page)
    const viewport = page.viewportSize()
    if (!viewport) throw new Error('Viewport size is unknown')
    const directions: Point[] = [
      { x: -300, y: 0 },
      { x: 300, y: 0 },
      { x: 0, y: -300 },
      { x: 0, y: 300 },
    ]

    for (const direction of directions) {
      for (let drag = 0; drag < 15; drag++) {
        const start = {
          x: viewport.width / 2 - direction.x / 2,
          y: viewport.height / 2 - direction.y / 2,
        }
        await dragWithMouse(page, start, direction)
      }
      await expect
        .poll(() => countInsideViewport(page, labels), {
          message: `after dragging repeatedly by (${direction.x}, ${direction.y})`,
        })
        .toBeGreaterThan(0)
    }
  })

  test.describe('on a phone', () => {
    test.use({ viewport: MOBILE_VIEWPORT, hasTouch: true, isMobile: true })

    test('AC5: dragging the scene with a finger moves every label in the drag direction', async ({
      page,
    }) => {
      await openNeighborhood(page)
      const labels = allLabels(page)
      const before = await centersOf(labels)
      const delta = { x: 80, y: 60 }

      await dragWithFinger(page, emptyGroundPoint(page), delta)

      await expectEveryLabelMovedAlong(labels, before, delta)
    })

    test('AC6: title, zoom buttons and at least half of the labels fit a 390x844 screen without page scroll', async ({
      page,
    }) => {
      await openNeighborhood(page)

      const title = page.getByText('Barrio Peludo', { exact: true })
      const zoomIn = page.getByRole('button', { name: 'Acercar' })
      const zoomOut = page.getByRole('button', { name: 'Alejar' })
      for (const element of [title, zoomIn, zoomOut]) {
        await expect(element).toBeVisible()
        expect(await isInsideViewport(page, element)).toBe(true)
      }

      expect(await countInsideViewport(page, allLabels(page))).toBeGreaterThanOrEqual(5)

      const pageSize = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
      }))
      expect(pageSize.scrollWidth).toBeLessThanOrEqual(pageSize.innerWidth)
      expect(pageSize.scrollHeight).toBeLessThanOrEqual(pageSize.innerHeight)
    })
  })
})
