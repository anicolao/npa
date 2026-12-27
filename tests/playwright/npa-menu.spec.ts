import { expect, test } from "./fixtures";
import { waitForAgentHooks } from "./helpers";

for (const icon of ["icon-eye", "icon-menu"]) {
  test(`closes the NPA menu with its ${icon} button`, async ({ appPage }) => {
    await waitForAgentHooks(appPage);
    const isShowing = () =>
      appPage.evaluate(
        () => (window as any).NeptunesPride.npui.npaMenu.isShowing,
      );

    await appPage.evaluate(() =>
      (window as any).NeptunesPride.npui.trigger("show_npa_menu"),
    );
    expect(await isShowing()).toBe(true);

    // Click by position, as a player does, so anything covering it is hit.
    const box = await appPage
      .locator(".side_menu", { hasText: "Hotkey" })
      .locator(`.${icon}`)
      .first()
      .boundingBox();
    if (!box) throw new Error(`${icon} isn't on screen`);
    await appPage.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    expect(await isShowing()).toBe(false);
  });
}
