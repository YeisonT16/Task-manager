import { test, expect } from '@playwright/test';
import { AuthPO } from '../authentication/auth.po';
import { TasksPO } from './tasks.po';
import { ProjectsPO } from '../projects/projects.po';
import { E2E } from '../utils/env';

test.describe('Tasks', () => {
  test('Crear una tarea aparece en la tabla', async ({ page }) => {
    const auth = new AuthPO(page);
    const tasks = new TasksPO(page);
    const projects = new ProjectsPO(page);

    // login
    await auth.gotoSignIn();
    await auth.signIn(E2E.email(), E2E.password());

    // Para que el select de proyectos no esté vacío,
    // creamos primero un proyecto
    await projects.gotoProjects(E2E.account());
    const projectName = `Proyecto Task E2E ${Date.now()}`;
    await projects.openCreateProjectDialog();
    await projects.createProject({ name: projectName, description: 'Usado para tarea E2E' });
    await projects.expectProjectVisible(projectName);

    // ir a tasks
    await tasks.gotoTasks(E2E.account());

    // crear tarea
    const title = `Tarea E2E ${Date.now()}`;

    await tasks.openCreateTaskDialog();
    await tasks.fillTask({
      title,
      description: 'Tarea creada por Playwright',
      priority: 'medium',
      dueDate: '2030-01-01',
      status: 'to_do',
      projectName,
    });
    await tasks.submitTask();

    // validar
    await tasks.expectTaskVisible(title);
    await expect(page.getByText(title, { exact: true })).toBeVisible();
  });
});
