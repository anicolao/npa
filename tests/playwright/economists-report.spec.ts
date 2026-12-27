import { expect, test } from "./fixtures";
import { waitForAgentHooks } from "./helpers";

test("shows the economists report and keeps the player's cash with no API keys", async ({
  appPage,
}) => {
  await waitForAgentHooks(appPage);
  const totals = () =>
    appPage.evaluate(() => {
      const player = (window as any).NeptunesPride.universe.player;
      return [
        player.cash,
        player.total_economy,
        player.total_industry,
        player.total_science,
      ];
    });
  const before = await totals();

  // Reports are only shown on screen if the NPA menu or window is open.
  await appPage.evaluate(() =>
    (window as any).NeptunesPride.npui.trigger("show_npa_menu"),
  );
  await appPage.keyboard.press("Control+4");

  await expect(appPage.getByText("Communal Economy").first()).toBeVisible({
    timeout: 15000,
  });
  expect(await totals()).toEqual(before);
});
