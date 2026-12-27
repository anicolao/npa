import { expect, test } from "./fixtures";
import { waitForAgentHooks } from "./helpers";

test("opens Tech by Empire and Past Games with separate hotkeys", async ({
  appPage,
}) => {
  await waitForAgentHooks(appPage);

  // Reports are only shown on screen if the NPA menu or window is open.
  await appPage.evaluate(() =>
    (window as any).NeptunesPride.npui.trigger("show_npa_menu"),
  );
  await appPage.keyboard.press("Control+g");
  await expect(appPage.getByText("All Empires").first()).toBeVisible({
    timeout: 15000,
  });

  await appPage.keyboard.press("Control+Shift+g");
  await expect(appPage.getByText("Past Games:").first()).toBeVisible({
    timeout: 15000,
  });
});
