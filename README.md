# Stille

A color by number game for the family's iPhones and iPads. 34 pictures with up to 200 colors, and your own photos with up to 200.

## Put it online with GitHub Pages (free)

Do this once, on a computer.

1. Create a free account at github.com and sign in.
2. Choose **New repository**. Name it `stille`, choose **Public**, and create it.
3. Unzip `stille.zip`. In the new repository choose **uploading an existing file**, then drag in everything that is inside the `stille` folder, including the `shared` folder. Choose **Commit changes**.
4. Open **Settings**, then **Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick the branch `main` and the folder `/ (root)`, and save.
5. Wait a few minutes. The game is at `https://YOUR-USERNAME.github.io/stille/`.

The repository and the site are public. Nobody is told about them, but anyone with the address can open them.

## Install it on each iPhone and iPad

1. Open the address in Safari.
2. Tap **Share**, then **Add to Home Screen**.
3. Open Stille from its icon once while online. After that it also works offline.

Always play from the icon. Safari can clear a site's saved data after a week without visits, and the icon has its own storage. Progress stays on each device. Deleting the icon deletes that device's progress and pictures.

## Add pictures

**On one device:** tap **Add photo**, choose a photo, set the number of colors (10 to 200) and the detail, then **Save and color**. Photos stay on the device.

With 100 or more colors many shades look nearly alike, so go by the numbers. **Extra fine** makes the most and smallest areas.

**On another device:** open the picture, tap the three dots, then **Send to another device**. Use AirDrop. On the other device tap **Add photo** and choose the file.

**On every device:** follow `shared/README.txt`. Everything in that folder is public.

**Drawn pictures:** each one is a `pic(...)` block in `art.js`, `art2.js`, `art3.js` or `art4.js`. Add new blocks at the end of `art4.js`. Do not reorder or edit the shapes of a picture somebody has started, because saved progress points at them by position. You can also ask Claude to draw more and replace the file.

## Update the game

Upload the changed files to the repository with the same names. Each device picks them up the next time or two it opens online.

The font is Zen Maru Gothic, under the SIL Open Font License (`font-license.txt`).
