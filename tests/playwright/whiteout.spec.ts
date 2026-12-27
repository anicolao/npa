import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { waitForAgentHooks } from "./helpers";

// The colour and outline of the player's own star sprite.
const ownSprite = (appPage: Page) =>
  appPage.evaluate(async () => {
    const np = (window as any).NeptunesPride;
    const player = np.universe.player;
    const src = np.npui.map.starSrc;
    await src.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    const x = player.shape * 64;
    const y = (player.color + 1) * 64;
    context.drawImage(src, x, y, 64, 64, 0, 0, 64, 64);
    const data = context.getImageData(0, 0, 64, 64).data;
    let color = "";
    let outline = "";
    for (let i = 0; i < data.length; i += 4) {
      const opaque = data[i + 3] === 255;
      outline += opaque ? "#" : ".";
      if (opaque && !color) {
        color = `#${[...data.slice(i, i + 3)]
          .map((c) => c.toString(16).padStart(2, "0"))
          .join("")}`;
      }
    }
    return { color, outline };
  });

for (const shape of [0, 1]) {
  test(`whiteout restores the player's colour and keeps shape ${shape}`, async ({
    appPage,
  }) => {
    // Give the player this shape as the game loads, swapping with whoever has
    // it, because every colour and shape is taken in this 64-player game.
    await appPage.addInitScript((shape) => {
      let gameData: any;
      Object.defineProperty(window, "realGameData", {
        get: () => gameData,
        set: (data) => {
          const galaxy = data?.scanning_data ?? data;
          if (galaxy) {
            const player = galaxy.players[galaxy.playerUid];
            const other: any = Object.values(galaxy.players).find(
              (p: any) => p.color === player.color && p.shape === shape,
            );
            if (other) {
              other.shape = player.shape;
              player.shape = shape;
            }
          }
          gameData = data;
        },
      });
    }, shape);
    await appPage.reload();
    await waitForAgentHooks(appPage);
    // Let the agent load its settings and do its own recolouring first.
    await appPage.waitForTimeout(1500);

    const player = await appPage.evaluate(() => {
      const { shape, colorStyle } = (window as any).NeptunesPride.universe
        .player;
      return { shape, color: colorStyle.toLowerCase() };
    });
    expect(player.shape).toBe(shape);
    const { outline } = await ownSprite(appPage);

    await appPage.keyboard.press("w");
    await expect
      .poll(() => ownSprite(appPage))
      .toEqual({ color: "#ffffff", outline });

    await appPage.keyboard.press("w");
    await expect
      .poll(() => ownSprite(appPage))
      .toEqual({ color: player.color, outline });
  });
}
