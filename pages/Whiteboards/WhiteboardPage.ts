import { BasePage } from '../BasePage';

export class WhiteboardPage extends BasePage {
  // Go to the Whiteboards module and click New whiteboard
  async openNewWhiteboard() {
    await this.page.getByRole('link', { name: 'Whiteboards', exact: true }).click();
    await this.page.getByRole('button', { name: 'New whiteboard' }).click();
  }

  // Type the title and click Create
  async create(title: string) {
    const popup = this.page.getByRole('dialog');
    await popup.getByRole('textbox').fill(title);
    await popup.getByRole('button', { name: 'Create', exact: true }).click();
  }

  // Draw a rectangle by dragging the mouse
  async drawRectangle() {
    // Choose the Rectangle tool
    await this.page.getByTitle(/^Rectangle/).click();

    // Find where the drawing area is on the screen
    const canvas = this.page.locator('canvas').filter({ hasText: 'Drawing canvas' });
    const area = await canvas.boundingBox();
    if (!area) throw new Error('The drawing area was not found');

    // Press the mouse, drag it and release
    await this.page.mouse.move(area.x + 300, area.y + 150);                // start: top-left corner
    await this.page.mouse.down();
    await this.page.mouse.move(area.x + 550, area.y + 300, { steps: 10 }); // end: bottom-right corner
    await this.page.mouse.up();
  }

  // Click "Whiteboards" at the top of the board to go back to the list
  async backToList() {
    await this.page.getByRole('main').getByRole('link', { name: 'Whiteboards' }).click();
  }

  // The Undo button (it is enabled once something is drawn)
  undoButton() {
    return this.page.getByRole('button', { name: 'Undo' });
  }
}
