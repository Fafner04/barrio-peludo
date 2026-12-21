import { expect, test, type Locator, type Page } from '@playwright/test'

const OPEN_BUTTON = 'Muda a tu mascota'
const PANEL_TITLE = 'Muda a tu mascota al barrio'
const NAME_FIELD = 'Nombre de la mascota'
const NAME_ERROR = 'Usa de 1 a 20 letras o números'
const COLOR_LABELS = ['Color principal', 'Color secundario', 'Color de detalle'] as const
const TEMPLATES = ['Perro', 'Gato', 'Conejo', 'Hámster'] as const
const PATTERNS = ['Liso', 'Manchas', 'Calcetines', 'Tricolor'] as const
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const HEX_COLOR = /^#[0-9a-f]{6}$/

type Option = (typeof TEMPLATES)[number] | (typeof PATTERNS)[number]

function panelTitle(page: Page): Locator {
  return page.getByRole('heading', { name: PANEL_TITLE, exact: true })
}

function closeButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Cerrar', exact: true })
}

/** Innermost element that holds both the panel title and its "Cerrar" button. */
function panel(page: Page): Locator {
  return page
    .locator('dialog, section, aside, form, div')
    .filter({ has: panelTitle(page) })
    .filter({ has: closeButton(page) })
    .last()
}

function preview(page: Page): Locator {
  return page.locator('[data-template][data-pattern][data-colors]')
}

function colorInputs(page: Page): Locator {
  return panel(page).locator('input[type="color"]')
}

function nameField(page: Page): Locator {
  return page.getByLabel(NAME_FIELD, { exact: true })
}

/**
 * Template and pattern selectors may be radio buttons (native or visually hidden
 * behind their label) or a native <select>. The test uses whichever exists and
 * returns the element a user actually sees and touches.
 */
async function visibleOptionControl(page: Page, option: Option): Promise<Locator> {
  const radio = panel(page).getByRole('radio', { name: option, exact: true })
  if ((await radio.count()) > 0) {
    if (await radio.isVisible()) return radio
    return panel(page).locator('label').filter({ hasText: option }).first()
  }
  return panel(page)
    .locator('select')
    .filter({ has: page.getByRole('option', { name: option, exact: true }) })
}

async function chooseOption(page: Page, option: Option): Promise<void> {
  const radio = panel(page).getByRole('radio', { name: option, exact: true })
  if ((await radio.count()) > 0) {
    await (await visibleOptionControl(page, option)).click()
    await expect(radio).toBeChecked()
    return
  }
  await (await visibleOptionControl(page, option)).selectOption({ label: option })
}

async function selectedOptionIs(page: Page, option: Option): Promise<boolean> {
  const radio = panel(page).getByRole('radio', { name: option, exact: true })
  if ((await radio.count()) > 0) return radio.isChecked()
  const select = panel(page)
    .locator('select')
    .filter({ has: page.getByRole('option', { name: option, exact: true }) })
  return select.evaluate(
    (element, label) => {
      const selectElement = element as HTMLSelectElement
      return selectElement.selectedOptions[0]?.textContent?.trim() === label
    },
    option,
  )
}

async function expectOptionsOffered(page: Page, options: readonly Option[]): Promise<void> {
  for (const option of options) {
    const radios = panel(page).getByRole('radio', { name: option, exact: true })
    const selectOptions = panel(page).locator('select').getByRole('option', {
      name: option,
      exact: true,
    })
    expect(
      (await radios.count()) + (await selectOptions.count()),
      `option "${option}" is offered once`,
    ).toBe(1)
  }
}

async function previewColors(page: Page): Promise<string[]> {
  const raw = (await preview(page).getAttribute('data-colors')) ?? ''
  return raw
    .split(',')
    .map((color) => color.trim().toLowerCase())
    .filter((color) => color.length > 0)
}

async function openCreator(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByRole('button', { name: OPEN_BUTTON, exact: true }).click()
  await expect(panelTitle(page)).toBeVisible()
}

async function typeName(page: Page, value: string): Promise<void> {
  await nameField(page).fill(value)
  await nameField(page).blur()
}

async function expectNameAccepted(page: Page, value: string): Promise<void> {
  await typeName(page, value)
  await expect(nameField(page), `"${value}" is accepted`).not.toHaveAttribute(
    'aria-invalid',
    'true',
  )
  await expect(page.getByText(NAME_ERROR, { exact: true })).toBeHidden()
}

async function expectNameRejected(page: Page, value: string): Promise<void> {
  await typeName(page, value)
  await expect(nameField(page), `"${value}" is rejected`).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByText(NAME_ERROR, { exact: true })).toBeVisible()
}

async function isInsideViewport(page: Page, locator: Locator): Promise<boolean> {
  const box = await locator.boundingBox()
  const viewport = page.viewportSize()
  if (!box || !viewport) return false
  return (
    box.x >= 0 &&
    box.y >= 0 &&
    box.x + box.width <= viewport.width + 0.5 &&
    box.y + box.height <= viewport.height + 0.5
  )
}

test.describe('Issue #7: pet creator with name, template, pattern, colors and live preview', () => {
  test('AC1: "Muda a tu mascota" opens the panel titled "Muda a tu mascota al barrio" and "Cerrar" hides it', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(panelTitle(page)).toHaveCount(0)

    await page.getByRole('button', { name: OPEN_BUTTON, exact: true }).click()
    await expect(panelTitle(page)).toBeVisible()
    await expect(nameField(page)).toBeVisible()
    await expect(preview(page)).toBeVisible()
    await expectOptionsOffered(page, TEMPLATES)
    await expectOptionsOffered(page, PATTERNS)

    await closeButton(page).click()
    await expect(panelTitle(page)).toBeHidden()
    await expect(preview(page)).toBeHidden()
  })

  test('AC2: Perro and Liso are selected by default with one color selector holding an initial color', async ({
    page,
  }) => {
    await openCreator(page)

    expect(await selectedOptionIs(page, 'Perro')).toBe(true)
    expect(await selectedOptionIs(page, 'Liso')).toBe(true)
    await expect(colorInputs(page)).toHaveCount(1)
    await expect(page.getByLabel(COLOR_LABELS[0], { exact: true })).toBeVisible()
    expect((await colorInputs(page).first().inputValue()).toLowerCase()).toMatch(HEX_COLOR)
  })

  test('AC3: Manchas and Calcetines show 2 color selectors, Tricolor shows 3, and back to Liso keeps the chosen main color', async ({
    page,
  }) => {
    await openCreator(page)
    const mainColor = page.getByLabel(COLOR_LABELS[0], { exact: true })
    await mainColor.fill('#123456')

    await chooseOption(page, 'Manchas')
    await expect(colorInputs(page)).toHaveCount(2)
    await expect(page.getByLabel(COLOR_LABELS[1], { exact: true })).toBeVisible()

    await chooseOption(page, 'Calcetines')
    await expect(colorInputs(page)).toHaveCount(2)
    await expect(page.getByLabel(COLOR_LABELS[1], { exact: true })).toBeVisible()

    await chooseOption(page, 'Tricolor')
    await expect(colorInputs(page)).toHaveCount(3)
    for (const label of COLOR_LABELS) {
      await expect(page.getByLabel(label, { exact: true })).toBeVisible()
    }

    await chooseOption(page, 'Liso')
    await expect(colorInputs(page)).toHaveCount(1)
    await expect(mainColor).toHaveValue('#123456')
  })

  test('AC4: the preview exposes data-template, data-pattern and data-colors and they follow every change', async ({
    page,
  }) => {
    await openCreator(page)
    await expect(preview(page)).toHaveCount(1)

    const initialTemplate = await preview(page).getAttribute('data-template')
    const initialPattern = await preview(page).getAttribute('data-pattern')
    const initialColors = await previewColors(page)
    expect(initialTemplate).toBeTruthy()
    expect(initialPattern).toBeTruthy()
    expect(initialColors).toHaveLength(1)
    expect(initialColors[0]).toMatch(HEX_COLOR)

    await chooseOption(page, 'Gato')
    await expect(preview(page)).not.toHaveAttribute('data-template', initialTemplate ?? '')
    const catTemplate = await preview(page).getAttribute('data-template')
    await chooseOption(page, 'Conejo')
    await expect(preview(page)).not.toHaveAttribute('data-template', catTemplate ?? '')

    await chooseOption(page, 'Tricolor')
    await expect(preview(page)).not.toHaveAttribute('data-pattern', initialPattern ?? '')
    await expect.poll(async () => (await previewColors(page)).length).toBe(3)
    for (const color of await previewColors(page)) {
      expect(color).toMatch(HEX_COLOR)
    }

    await page.getByLabel(COLOR_LABELS[0], { exact: true }).fill('#a1b2c3')
    await expect.poll(async () => (await previewColors(page))[0]).toBe('#a1b2c3')

    await page.getByLabel(COLOR_LABELS[2], { exact: true }).fill('#0f0e0d')
    await expect.poll(async () => (await previewColors(page))[2]).toBe('#0f0e0d')
  })

  test('AC5: names of 1 to 20 letters (with accents and ñ), numbers and spaces are accepted', async ({
    page,
  }) => {
    await openCreator(page)

    await expectNameAccepted(page, 'L')
    await expectNameAccepted(page, 'Toby')
    await expectNameAccepted(page, 'Ñoño Pérez 2')
    await expectNameAccepted(page, 'Árbol ÉÍÓÚ ü 123')
    await expectNameAccepted(page, 'a'.repeat(20))
  })

  test('AC5: empty, longer than 20 or symbol names show "Usa de 1 a 20 letras o números" and aria-invalid="true"', async ({
    page,
  }) => {
    await openCreator(page)

    await typeName(page, 'Luna')
    await expectNameRejected(page, '')
    await expectNameAccepted(page, 'Luna')
    await expectNameRejected(page, 'a'.repeat(21))
    await expectNameAccepted(page, 'Luna')
    await expectNameRejected(page, 'Luna!')
    await expectNameAccepted(page, 'Luna')
    await expectNameRejected(page, 'Toby_<3')
  })

  test.describe('on a phone', () => {
    test.use({ viewport: MOBILE_VIEWPORT, hasTouch: true, isMobile: true })

    test('AC7: at 390x844 the panel fits the screen and the preview and every control are reachable by scrolling inside it', async ({
      page,
    }) => {
      await openCreator(page)
      await chooseOption(page, 'Tricolor')
      await expect(colorInputs(page)).toHaveCount(3)

      expect(await isInsideViewport(page, panel(page))).toBe(true)

      const controls: Locator[] = [
        preview(page),
        nameField(page),
        ...COLOR_LABELS.map((label) => page.getByLabel(label, { exact: true })),
        closeButton(page),
      ]
      const optionControls = await Promise.all(
        [...TEMPLATES, ...PATTERNS].map((option) => visibleOptionControl(page, option)),
      )

      for (const control of [...controls, ...optionControls]) {
        const target = control.first()
        await target.scrollIntoViewIfNeeded()
        await expect(target).toBeVisible()
        expect(await isInsideViewport(page, target)).toBe(true)
        expect(await isInsideViewport(page, panel(page))).toBe(true)
      }

      const pageSize = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }))
      expect(pageSize.scrollWidth).toBeLessThanOrEqual(pageSize.innerWidth)
    })
  })
})
