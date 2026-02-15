import { test, expect } from '@playwright/test';
import { AuthPO } from '../authentication/auth.po';
import { ProjectsPO } from './projects.po';
import { E2E } from '../utils/env';

test.describe('Projects', () => {
  test('Crear un proyecto aparece en la tabla', async ({ page }) => {
    const auth = new AuthPO(page);
    const projects = new ProjectsPO(page);

    // login
    await auth.gotoSignIn();
    await auth.signIn(E2E.email(), E2E.password());

    // ir a projects
    await projects.gotoProjects(E2E.account());

    // crear proyecto
    const name = `Proyecto E2E ${Date.now()}`;
    await projects.openCreateProjectDialog();
    await projects.createProject({ name, description: 'Proyecto creado por Playwright' });

    // validar
    await projects.expectProjectVisible(name);
    await expect(page.getByText(name, { exact: true })).toBeVisible();
  });
});
