import type { Page } from '@playwright/test';

export class TasksPO {
  constructor(private readonly page: Page) {}

  async gotoTasks(account: string) {
    // AJUSTA si tu ruta es distinta:
    await this.page.goto(`/home/${account}/tasks`);
  }

  async openCreateTaskDialog() {
    await this.page.getByRole('button', { name: /create task/i }).click();
  }

  async fillTask(params: {
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    dueDate: string; // YYYY-MM-DD
    status?: 'to_do';
    projectName?: string; // (seleccionar por texto visible)
  }) {
    // title
    await this.page.locator('input[name="title"]').fill(params.title);

    // description 
    await this.page.locator('input[name="description"]').fill(params.description);

    // priority
    // Intento por placeholder primero:
    await this.page.getByText(/select priority/i).click();
    await this.page.getByRole('option', { name: new RegExp(params.priority, 'i') }).click();

    // due_date
    await this.page.locator('input[type="date"]').fill(params.dueDate);

    // status 
    await this.page.getByText(/select status/i).click();
    await this.page.getByRole('option', { name: /todo/i }).click();

    // project (si existe)
    if (params.projectName) {
      await this.page.getByText(/select project/i).click();
      await this.page.getByRole('option', { name: new RegExp(params.projectName, 'i') }).click();
    }
  }

  async submitTask() {
    await this.page.getByRole('button', { name: /agregar tarea/i }).click();
  }

  async expectTaskVisible(title: string) {
    await this.page.getByText(title, { exact: true }).waitFor();
  }
}
